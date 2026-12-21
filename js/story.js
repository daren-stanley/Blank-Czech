/* Vzpomínky – memoria crystals: lesson, check question, then a memory fragment from the sealed story.
   Story files (story/chN.dat) are XOR + base64; they are only decoded when a memory is unlocked. */
"use strict";
const STORY_KEY = "vzpominky-klic-2026";
const storyCache = {};
/* one sealed file: base64, then XOR with the key */
async function loadSealed(file) {
  if (storyCache[file]) return storyCache[file];
  const res = await fetch(`story/${file}.dat`);
  if (!res.ok) throw new Error("story file " + file + " " + res.status);
  const txt = (await res.text()).replace(/\s+/g, "");
  const bin = atob(txt), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i) ^ STORY_KEY.charCodeAt(i % STORY_KEY.length);
  return (storyCache[file] = JSON.parse(new TextDecoder().decode(out)));
}
async function loadChapter(n) {
  const ch = await loadSealed(sealedName(`ch${n}`));
  if (!ch._dict) { ch._dict = true; ch.fragments.forEach(f => f.lines.forEach(l => addDict(l, tl("Vzpomínky", "Memories")))); }
  return ch;
}
/* keep the sealed files in the offline cache without decoding them */
const sealedName = f => f + (EN ? "en" : "");
function warmStory() { for (const f of ["diary", ...["ch1", "scenes1", "scenes2"].map(sealedName)]) fetch(`story/${f}.dat`).catch(() => {}); }

/* ---------- crystal sprite (map, icons) ---------- */
function crystalSprite(f) {
  const key = "crys" + f; if (charCache[key]) return charCache[key];
  const [c, x] = mk(16, 16), o = COL.ol;
  P(x, "rgba(0,0,0,.22)", 4, 14, 8, 2);
  P(x, o, 7, 1, 2, 1); P(x, o, 5, 2, 6, 1); P(x, o, 4, 3, 1, 8); P(x, o, 11, 3, 1, 8); P(x, o, 5, 11, 1, 2); P(x, o, 10, 11, 1, 2); P(x, o, 6, 13, 4, 1);
  P(x, "#7fd8ff", 5, 3, 6, 8); P(x, "#7fd8ff", 6, 11, 4, 2); P(x, "#b8ecff", 5, 3, 2, 7); P(x, "#4aa0e0", 9, 4, 2, 8); P(x, "#e8fbff", 7, 2, 2, 1);
  P(x, "#ffffff", 6, 4 + f, 1, 2);
  if (f) { P(x, "#fff6c0", 2, 2); P(x, "#fff6c0", 13, 6); P(x, "#fff6c0", 12, 12); } else { P(x, "#fff6c0", 13, 1); P(x, "#fff6c0", 2, 9); }
  return (charCache[key] = c);
}
function crystalIcon(canvas) {
  const x = canvas.getContext("2d"); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 16, 16); x.drawImage(crystalSprite(1), 0, 0);
}

/* ---------- using a crystal ---------- */
let L = null;
function useCrystal(after) {
  if (S.crystals >= LESSONS.length) { toast(t("No more memories in this chapter yet", "V téhle kapitole už další vzpomínky nejsou")); return; }
  if (!S.items.krystal) { toast(t("You need a memoria crystal 💎", "Potřebuješ krystal vzpomínek 💎")); return; }
  openLesson(S.crystals, false, after);
}
/* idx: lesson number; replay: from the Vzpomínky page, nothing is used up */
function openLesson(idx, replay, after) {
  W.paused = true; hideGloss();
  L = { idx, replay, after, card: 0, def: LESSONS[idx] };
  $("lesson").className = "screen"; sfx("crystal");
  drawLesson();
}
function closeLesson() {
  const l = L; L = null;
  $("lesson").classList.add("hidden"); hideGloss();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  if (!$("menu").classList.contains("hidden")) drawMenu(); else { W.paused = false; hud(); }
  save();
  l && l.after && l.after();
}
function exHtml(ex) {
  return `<div class="exs">${ex.map(([c, e]) => `<button class="ex" data-say="${esc(c)}"><b>${esc(c)}</b><small>${esc(e)}</small><i>🔊</i></button>`).join("")}</div>`;
}
function tableHtml(t) {
  const head = ["", "ends in", "name", "who it is"].includes(t[0][0]);
  return `<table class="lt">${t.map((r, i) => `<tr>${r.map(c => head && i === 0 ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`;
}
function drawLesson() {
  const d = L.def, n = d.cards.length, el = $("lesson");
  const head = `<div class="lHead"><canvas id="lIcon" width="16" height="16"></canvas><div><div class="lNum">${tl("Krystal", "Crystal")} ${L.idx + 1} · ${tl("lekce", "lesson")}</div><div class="lTitle">${esc(X(d.cz))}</div><div class="lEn">${esc(d.en)}</div></div></div>
    <div class="dots">${Array.from({ length: n + 1 }, (_, i) => `<i class="${i === L.card ? "on" : i < L.card ? "done" : ""}"></i>`).join("")}</div>`;
  if (L.card < n) {
    const c = d.cards[L.card];
    el.innerHTML = head + `<div class="box lCard"><h3>${c.h}</h3><p>${X(c.p)}</p>${c.t ? tableHtml(c.t) : ""}${c.ex ? exHtml(c.ex) : ""}</div>
      <div class="lNav"><button class="opt" id="lBack">${L.card ? BACK : t("✕ Later", "✕ Později")}</button><button class="opt go" id="lNext">${NEXT}</button></div>`;
    $("lBack").onclick = () => { sfx("blip"); if (L.card) { L.card--; drawLesson(); } else closeLesson(); };
    $("lNext").onclick = () => { sfx("blip"); L.card++; drawLesson(); };
  } else {
    const q = d.check;
    el.innerHTML = head + `<div class="box lCard"><h3>${t("Zkouška · quick check", "Quick check · zkouška")}</h3><p class="lQ">${esc(q.q)}</p><div id="lNote"></div></div>
      <div class="lOpts">${shuffle(q.o).map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      <div class="lNav"><button class="opt" id="lBack">${BACK}</button></div>`;
    $("lBack").onclick = () => { sfx("blip"); L.card--; drawLesson(); };
    el.querySelectorAll(".lOpts .opt").forEach(b => b.onclick = () => {
      const o = b.dataset.o; speak(o);
      if (o === q.a) {
        sfx("ok"); b.classList.add("right");
        el.querySelectorAll(".lOpts .opt").forEach(x => x.disabled = true);
        $("lNote").className = "good"; $("lNote").innerHTML = `✓ ${q.rule}`;
        el.querySelector(".lNav").innerHTML = `<button class="opt go" id="lMem">💎 ${L.replay ? tl("Hotovo ✓", "Done ✓") : tl("Vzpomínka ▶", "Memory ▶")}</button>`;
        $("lMem").onclick = () => { sfx("blip"); L.replay ? closeLesson() : finishLesson(); };
      } else {
        sfx("bad"); b.classList.add("wrong"); b.disabled = true;
        $("lNote").className = ""; $("lNote").innerHTML = `✗ ${q.rule}`;
      }
    });
  }
  crystalIcon($("lIcon")); el.scrollTop = 0;
}
function finishLesson() {
  // the crystal is only used up once the lesson is done
  S.items.krystal--; S.crystals = L.idx + 1; S.xp += 15; bumpStreak(); save(); hud();
  showMemory(L.idx, true);
}

/* ---------- memory fragments ---------- */
async function showMemory(idx, fresh) {
  if (!L) L = { idx, replay: true };
  const el = $("lesson");
  el.className = "screen mem";
  el.innerHTML = `<div class="memWait">…</div>`;
  let ch;
  try { ch = await loadChapter(1); } catch (e) { el.innerHTML = `<div class="warn">${t("The memory is cloudy – it needs a connection the first time. Try again from Menu → Vzpomínky.", "Vzpomínka je v mlze – poprvé potřebuje internet. Zkus to znovu: Menu → Memories.")}</div><button class="opt go" id="mEnd">OK</button>`; $("mEnd").onclick = closeLesson; return; }
  const f = ch.fragments[idx]; let shown = 1;
  function draw() {
    el.innerHTML = `<div class="memHead"><div class="lNum">${tl("Vzpomínka", "Memory")} ${idx + 1}</div><div class="lTitle">${esc(X(EN ? f.en : f.title))}</div><div class="lEn">${esc(X(EN ? f.title : f.en))}</div></div>
      <div class="memLines">${f.lines.slice(0, shown).map((l, i) => `<p class="${i === shown - 1 ? "new" : ""}">${lineHtml(l)}</p>`).join("")}</div>
      <div class="lNav"><button class="opt go" id="mNext">${shown < f.lines.length ? "▼" : (fresh ? DONE + "  ⭐ +15" : DONE)}</button></div>`;
    $("mNext").onclick = () => {
      sfx("blip");
      if (shown < f.lines.length) { shown++; draw(); const s = parseLine(f.lines[shown - 1]).filter(p => p.cz).map(p => p.cz).join(". "); if (s) speak(s); }
      else closeLesson();
    };
    el.scrollTop = el.scrollHeight;
  }
  f.lines.forEach(l => parseLine(l).forEach(p => p.cz && gainQuiet(p.cz, 0.34)));
  draw();
}
function gainQuiet(cz, n) { const k = normKey(cz); S.mastery[k] = Math.min(5, Math.round(((S.mastery[k] || 0) + n) * 100) / 100); }
$("lesson").addEventListener("click", e => {
  const c = e.target.closest(".ck"); if (c) return showGloss(c);
  const ex = e.target.closest(".ex"); if (ex) speak(ex.dataset.say);
});
function lessonKey(k) {
  if (!L && $("lesson").classList.contains("hidden")) return false;
  const go = $("lesson").querySelector(".lNav .opt.go");
  if (k === "A" && go) go.click();
  if (k === "B") { const b = $("lBack"); if (b) b.click(); else if (go && !$("lesson").classList.contains("mem")) go.click(); }
  return true;
}

/* ---------- word journal (Deník): every phrase in the game, by who says it ---------- */
const DICT = {};
function addDict(text, src) {
  CHUNK.lastIndex = 0; let m;
  while ((m = CHUNK.exec(text))) {
    if (m[0].includes("${")) continue;
    if (m[1].includes("? ") && m[1].includes("=>")) continue;
    const c = chunk(m[1], m[2], m[3]), k = normKey(c.cz);
    if (!DICT[k]) DICT[k] = Object.assign(c, { src: X(src) });
  }
}
function buildDict() {
  for (const k in DICT) delete DICT[k];
  const fn = (k, v) => typeof v === "function" ? String(v) : v;
  for (const def of Object.values(NPCS)) addDict(JSON.stringify(def, fn), def.name);
  addDict(String(giveSword), NPCS.karel.name);
  addDict(String(wakeAtInn), NPCS.hostinsky.name);
  addDict(String(shopSteps) + String(buyItem), NPCS.prodavacka.name);
  for (const m of Object.values(MAPS)) addDict(JSON.stringify([m.signs, m.items, m.buildings.map(b => b.door_say)]), placeName(m));
  dishDict(); steDict(); kapDict();
  addDict(String(thingAt) + String(pickMushroom) + String(pickUp), tl("Kolem · around you", "Around you · kolem"));
}
