/* Vzpomínky – dialogue: full-screen talk, language fog, tap-a-word glosses, reply choices. */
"use strict";
const CHUNK = /\[([^\][|]+)\|([^\]|]*)(?:\|([^\]]*))?\]/g;
function parseLine(line) {
  const out = []; let last = 0, m; CHUNK.lastIndex = 0;
  while ((m = CHUNK.exec(line))) {
    if (m.index > last) out.push({ t: line.slice(last, m.index) });
    out.push({ cz: m[1], en: m[2], gl: m[3] || "" });
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ t: line.slice(last) });
  return out;
}
const czOf = line => parseLine(line).map(s => s.t != null ? s.t : s.cz).join("");
const mastery = cz => S.mastery[normKey(cz)] || 0;
const knows = cz => !S.settings.fog || mastery(cz) >= 1;
function gain(cz, n) {
  const k = normKey(cz), before = S.mastery[k] || 0, after = Math.max(0, Math.min(5, before + n));
  S.mastery[k] = Math.round(after * 100) / 100;
  if (before < 1 && after >= 1 && S.settings.fog) D && D.newWords.push(cz);
}
function lineHtml(line) {
  return parseLine(line).map(s => {
    if (s.t != null) return esc(s.t);
    const k = knows(s.cz);
    return `<span class="ck ${k ? "cz" : "fog"}" data-cz="${esc(s.cz)}" data-en="${esc(s.en)}" data-gl="${esc(s.gl)}">${esc(k ? s.cz : s.en)}</span>`;
  }).join("");
}

/* ---------- gloss pop-up ---------- */
function showGloss(el) {
  const g = $("gloss"), cz = el.dataset.cz, en = el.dataset.en, gl = el.dataset.gl;
  const words = gl ? gl.split(" · ").map(p => { const i = p.indexOf("="); return i < 0 ? `<span>${esc(p)}</span>` : `<span><b>${esc(p.slice(0, i))}</b>${esc(p.slice(i + 1))}</span>`; }).join("") : "";
  g.innerHTML = `<div class="gcz">${esc(cz)}</div><div class="gen">${esc(en)}</div>${words ? `<div class="gw">${words}</div>` : ""}`;
  g.classList.remove("hidden");
  speak(cz);
}
function hideGloss() { $("gloss").classList.add("hidden"); }
document.addEventListener("pointerdown", e => {
  if ($("gloss").classList.contains("hidden")) return;
  if (!e.target.closest(".ck")) hideGloss();
}, true);

/* ---------- conversation engine ---------- */
let D = null;
function drawPortrait(fn) {
  const c = $("portrait"), x = c.getContext("2d");
  x.imageSmoothingEnabled = false; x.clearRect(0, 0, 16, 16); fn(x);
}
/* who: {name, role, portrait(ctx)}; steps: list; onEnd(completed) */
function startTalk(who, steps, onEnd) {
  D = { who, steps, i: 0, onEnd, newWords: [], heard: new Set(), charm: false };
  charmBtn();
  $("tName").textContent = who.name || "";
  $("tRole").textContent = who.role || "";
  drawPortrait(who.portrait || (() => {}));
  $("talk").classList.remove("hidden", "narr");
  sfx("open");
  showStep();
}
function hear(line) {
  if (D.heard.has(line)) return; D.heard.add(line);
  parseLine(line).forEach(s => s.cz && gain(s.cz, 0.34));
}
function setLine(line, you) {
  $("tLine").innerHTML = (you ? `<div class="you">Ty: ${esc(you)}</div>` : "") + lineHtml(line) + (D.charm ? transHtml(line) : "");
  D.line = line;
}
function opts(list) {
  $("tOpts").innerHTML = list.map((o, i) => `<button class="opt ${o.go ? "go" : ""}" data-i="${i}">${esc(o.label)}</button>`).join("");
  D.opts = list;
}
$("tOpts").addEventListener("click", e => {
  const b = e.target.closest(".opt"); if (!b || !D) return;
  D.opts[+b.dataset.i].fn();
});
$("tLine").addEventListener("click", e => { const c = e.target.closest(".ck"); if (c) showGloss(c); });
/* translation charm: the whole line in English for the rest of this conversation */
const transHtml = line => `<div class="trans">🔮 ${esc(parseLine(line).map(s => s.t != null ? s.t : s.en).join(""))}</div>`;
function charmBtn() {
  const b = $("tCharm"), n = S.items.kouzlo || 0;
  b.classList.toggle("hidden", !n && !(D && D.charm));
  b.classList.toggle("on", !!(D && D.charm));
  b.querySelector("span").textContent = D && D.charm ? "✓" : n;
}
$("tCharm").addEventListener("click", () => {
  if (!D || D.charm || !S.items.kouzlo) return;
  S.items.kouzlo--; D.charm = true; save(); sfx("crystal"); charmBtn();
  if (D.line && !$("tLine").querySelector(".trans")) $("tLine").insertAdjacentHTML("beforeend", transHtml(D.line));
});
/* what to read aloud: a narrator's English is never spoken, only the Czech chunks in it */
const talkSay = line => D && D.who && D.who.narrator ? parseLine(line).filter(p => p.cz).map(p => p.cz).join(". ") : czOf(line);
$("tSay").addEventListener("click", () => D && speak(talkSay(D.line)));
$("tSlow").addEventListener("click", () => D && speak(talkSay(D.line), { rate: 0.6 }));

function showStep(you) {
  const st = D.steps[D.i];
  $("tNote").textContent = ""; $("tNote").className = "";
  if (!st) return endTalk(true);
  if (st.do) { ACT[st.do](); D.i++; return showStep(you); }
  if (st.w && typeof setWho === "function" && D.cur !== st.w) { setWho(st.w); D.cur = st.w; } // scenes: the speaker can change line by line
  if (st.s) {
    setLine(st.s, you); hear(st.s);
    speak(talkSay(st.s), { queue: !!you });
    const last = D.i === D.steps.length - 1;
    opts([{ label: last ? "Konec ✓" : "Dál ▶", go: true, fn: () => { sfx("blip"); D.i++; showStep(); } }]);
  } else if (st.listen) { // hear it, then pick what you heard; shown as text if the phone has no Czech voice
    $("tLine").innerHTML = `<div class="you">${csVoice ? "🔊 Poslouchej…" : esc(czOf(st.listen))}</div>How much is it? ${csVoice ? "Listen, then pick." : ""}`;
    D.line = st.listen;
    speak(czOf(st.listen), { queue: !!you });
    opts(shuffle(st.o).map(o => ({ label: o.t, fn: () => choose(st, o) })));
  } else if (st.ask) {
    setLine(st.ask, you); hear(st.ask);
    speak(talkSay(st.ask), { queue: !!you });
    opts(shuffle(st.o).map(o => ({ label: o.t, fn: () => choose(st, o) })));
  }
}
function choose(st, o) {
  if (o.ok) {
    sfx("ok");
    if (!st.listen) { speak(o.t); gain(o.t, 1); }
    parseLine(st.ask || st.listen).forEach(s => s.cz && gain(s.cz, 0.5));
    if (o.then) D.steps = D.steps.slice(0, D.i + 1).concat(o.then);
    D.i++; showStep(o.t);
  } else {
    sfx("bad"); if (!st.listen) speak(o.t);
    if (D.who.onWrong) D.who.onWrong();
    setLine(o.react, o.t); hear(o.react); speak(talkSay(o.react), { queue: true });
    $("tNote").innerHTML = o.rule;
    opts([{ label: "Zkusit znovu ↺", go: true, fn: () => { sfx("blip"); showStep(); } }]);
  }
}
function endTalk(done) {
  $("talk").classList.add("hidden"); hideGloss();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const d = D; D = null; save();
  if (d.newWords.length) setTimeout(() => toast("✨ Now in Czech: " + d.newWords.slice(0, 3).join(", ") + (d.newWords.length > 3 ? "…" : ""), 3200), 300);
  d.onEnd && d.onEnd(done);
  if (d.after && done) d.after();
}
function talkKey(k) {
  if (!D) return false;
  if (k === "A") { const go = D.opts && D.opts.length === 1 && D.opts[0].go; if (go) D.opts[0].fn(); return true; }
  if (k === "B") { if (!D.who.sticky) endTalk(false); return true; }
  return false;
}
