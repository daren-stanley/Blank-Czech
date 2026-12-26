/* Vzpomínky – dialogue: full-screen talk, language fog, tap-a-word glosses, reply choices. */
"use strict";
const CHUNK = /\[([^\][|]+)\|([^\]|]*)(?:\|([^\]]*))?\]/g;
function parseLine(line) {
  const out = []; let last = 0, m; CHUNK.lastIndex = 0;
  while ((m = CHUNK.exec(line))) {
    if (m.index > last) out.push({ t: plainText(line.slice(last, m.index)) });
    out.push(chunk(m[1], m[2], m[3]));
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ t: plainText(line.slice(last)) });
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
let D = null, sceneHist = null; // sceneHist: what was said in the earlier acts of a running scene
/* signs, doors and finds: a small picture in the text box */
function drawPortrait(fn) {
  const c = $("portrait"), x = c.getContext("2d");
  c.classList.toggle("hidden", !fn); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 32, 32); fn && fn(x);
}
/* people: the two of you, face to face above the box. on: who has the word ("L" them, "R" you, "LR" both) */
function faces(mood = "ok", on = "L") {
  const id = D && D.speaker, el = $("duo"), show = !!id && ANI.has(id) && !$("talk").classList.contains("narr");
  el.classList.toggle("hidden", !show); if (!show) return;
  const alone = id === "hero", paint = (c, who, side) => { const x = c.getContext("2d"), dim = !alone && !on.includes(side); x.clearRect(0, 0, 96, 104); if (who) x.drawImage(ANI.face(who, dim ? "ok" : mood).cv, 0, 0); c.className = dim ? "off" : ""; if (!dim) { void c.offsetWidth; c.className = "hop"; } };
  paint($("duoL"), alone ? null : id, "L"); paint($("duoR"), "hero", "R");
}
/* who: {name, role, portrait(ctx)}; steps: list; onEnd(completed) */
function startTalk(who, steps, onEnd) {
  D = { who, speaker: who.id || null, steps: steps.slice(), i: 0, onEnd, newWords: [], heard: new Set(), charm: false, hist: sceneHist || [], live: null };
  D.at = D.hist.length;
  charmBtn();
  $("tName").textContent = who.name || "";
  $("tRole").textContent = who.role || "";
  drawPortrait(who.portrait);
  $("talk").classList.remove("hidden", "narr");
  $("game").classList.add("talking"); layout();
  sfx("open");
  showStep();
}
function hear(line) {
  if (D.heard.has(line)) return; D.heard.add(line);
  parseLine(line).forEach(s => {
    if (!s.cz) return; gain(s.cz, 0.34);
    if (D.speaker && NPCS[D.speaker]) { const k = normKey(s.cz); if (!S.said[k]) S.said[k] = D.speaker; } // for the journal: who taught you this
  });
}
function setLine(line, you) {
  $("tLine").innerHTML = (you ? `<div class="you">${tl("Ty", "You")}: ${esc(you)}</div>` : "") + lineHtml(line) + (D.charm ? transHtml(line) : "");
  D.line = line;
}
function opts(list) {
  $("tOpts").innerHTML = list.map((o, i) => `<button class="opt ${o.go ? "go" : ""}" data-i="${i}">${esc(o.label)}</button>`).join("");
  D.opts = list;
  $("tBack").classList.toggle("hidden", D.at < 1); $("tRow").classList.toggle("q", list.length > 1);
  placeTalk();
}
/* ---------- back: every line shown is kept as it looked, so you can read it again ---------- */
function remember(mood, on, listen) {
  D.hist.push({ html: $("tLine").innerHTML, line: D.line, note: $("tNote").innerHTML, who: D.cur || null, mood, on, listen }); D.at = D.hist.length - 1; D.live = null;
}
function look(i) {
  const h = D.hist[i]; if (!h) return;
  if (!D.live) D.live = D.opts; // the replies wait, in the same order
  D.at = i; hideGloss();
  if (h.who && h.who !== D.cur) { setWho(h.who); D.cur = h.who; }
  D.line = h.line; $("tNote").innerHTML = h.note; $("tNote").className = "";
  $("tLine").innerHTML = h.html + (D.charm && !h.listen && !h.html.includes('class="trans"') ? transHtml(h.line) : "");
  faces(h.mood, h.on);
  if (i === D.hist.length - 1) { const o = D.live; D.live = null; return opts(o); }
  opts([{ label: NEXT, go: true, fn: () => { sfx("blip"); look(D.at + 1); } }]);
}
$("tBack").addEventListener("click", () => { if (!D || D.at < 1) return; sfx("blip"); look(D.at - 1); speak(talkSay(D.line)); });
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
  placeTalk();
});
/* what to read aloud: a narrator's English is never spoken, only the Czech chunks in it */
const talkSay = line => { const said = parseLine(line).filter(p => p.cz); return D && D.who && D.who.narrator || !said.length ? said.map(p => p.cz).join(". ") : czOf(line); };
$("tSay").addEventListener("click", () => D && speak(talkSay(D.line)));
$("tSlow").addEventListener("click", () => D && speak(talkSay(D.line), { rate: 0.6 }));

function showStep(you) {
  const st = adaptStep(D.steps[D.i]); if (st) D.steps[D.i] = st;
  $("tNote").textContent = ""; $("tNote").className = "";
  if (!st) return endTalk(true);
  if (st.do) { ACT[st.do](); D.i++; return showStep(you); }
  if (st.w && typeof setWho === "function" && D.cur !== st.w) { setWho(st.w); D.cur = st.w; } // scenes: the speaker can change line by line
  faces(you ? "happy" : "ok", you ? "LR" : "L");
  if (st.s) {
    setLine(st.s, you); hear(st.s);
    speak(talkSay(st.s), { queue: !!you }); remember(you ? "happy" : "ok", you ? "LR" : "L");
    const last = D.i === D.steps.length - 1;
    opts([{ label: last ? DONE : NEXT, go: true, fn: () => { sfx("blip"); D.i++; showStep(); } }]);
  } else if (st.listen) { // hear it, then pick what you heard; shown as text if the phone has no Czech voice
    $("tLine").innerHTML = `<div class="you">${csVoice ? tl("🔊 Poslouchej…", "🔊 Listen…") : esc(czOf(st.listen))}</div>${t("How much is it?", "Kolik to stojí?")} ${csVoice ? t("Listen, then pick.", "Poslechni si to a vyber.") : ""}`;
    D.line = st.listen;
    speak(czOf(st.listen), { queue: !!you }); remember(you ? "happy" : "ok", you ? "LR" : "L", true);
    opts(shuffle(st.o).map(o => ({ label: o.t, fn: () => choose(st, o) })));
  } else if (st.ask) {
    setLine(st.ask, you); hear(st.ask);
    speak(talkSay(st.ask), { queue: !!you }); remember(you ? "happy" : "ok", you ? "LR" : "L");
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
    $("tNote").innerHTML = o.rule; faces("hm", "L"); remember("hm", "L");
    opts([{ label: tl("Zkusit znovu ↺", "Try again ↺"), go: true, fn: () => { sfx("blip"); showStep(); } }]);
  }
}
function endTalk(done) {
  $("talk").classList.add("hidden"); $("duo").classList.add("hidden"); $("game").classList.remove("talking"); W.cover = 0; hideGloss();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const d = D; D = null; layout(); save();
  if (d.newWords.length) setTimeout(() => toast(t("✨ Now in Czech: ", "✨ Už umíš anglicky: ") + d.newWords.slice(0, 3).join(", ") + (d.newWords.length > 3 ? "…" : ""), 3200), 300);
  d.onEnd && d.onEnd(done);
  if (d.after && done) d.after();
}
function talkKey(k) {
  if (!D) return false;
  if (k === "A") { const go = D.opts && D.opts.length === 1 && D.opts[0].go; if (go) D.opts[0].fn(); return true; }
  if (k === "B") { if (!D.who.sticky) endTalk(false); return true; }
  return false;
}

/* ---------- the text box sits over the lower part of the picture ----------
   Phone: the village fills the screen and the replies lie over it (core.js, layout).
   Wide: it lies along the bottom of the picture. W.cover tells the camera how much is hidden. */
const talkingNow = () => !!D || (typeof sceneRunning !== "undefined" && sceneRunning);
function placeTalk() {
  const el = $("talk"); if (!D || el.classList.contains("hidden")) return;
  const v = $("viewWrap").getBoundingClientRect(), H = innerHeight, wide = $("game").classList.contains("wide");
  el.style.top = "auto";
  const need = el.scrollHeight;
  const top = wide ? Math.max(H - need, H * 0.28) : Math.max(Math.min(H * 0.5, H - need), H * 0.22);
  el.style.top = Math.round(top) + "px";
  // the faces stand on the box; the camera keeps the map's own scene above their heads
  const duo = $("duo"), up = !duo.classList.contains("hidden"), h = up ? Math.min((wide ? Math.min(innerWidth, 860) * .26 : innerWidth * .46) * 104 / 96, H * .25, top - H * .04) : 0;
  if (up) { duo.style.top = Math.round(top - h + 3) + "px"; duo.style.height = Math.round(h) + "px"; }
  W.cover = Math.max(0, Math.min(view.height - 100, (v.bottom - top + h * .8) / v.height * view.height));
}
/* the speaker turns to you; you turn to the speaker */
function faceSpeaker(id) {
  const n = W.npcs.find(q => q.id === id), p = W.player; if (!n || !p) return;
  const dx = p.x - n.x, dy = p.y - n.y; if (!dx && !dy) return;
  const side = Math.abs(dx) > Math.abs(dy);
  n.dir = side ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
  p.dir = side ? (dx > 0 ? "left" : "right") : (dy > 0 ? "up" : "down");
}
/* tapping the picture or the box itself also moves on, when there is nothing to choose */
document.addEventListener("click", e => {
  if (!D || !D.opts || D.opts.length !== 1 || !D.opts[0].go) return;
  if (e.target.closest(".ck, button, #gloss")) return;
  if (e.target.closest("#tBox, #viewWrap") && $("card").classList.contains("hidden")) D.opts[0].fn();
});
