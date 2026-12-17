/* Vzpomínky – title screen, menu (B), save code, settings, boot. */
"use strict";
function screenKey(k) {
  if (!$("gloss").classList.contains("hidden")) { hideGloss(); return true; }
  if (!$("battle").classList.contains("hidden")) return battleKey(k);
  if (!$("lesson").classList.contains("hidden")) return lessonKey(k);
  if (listekKey(k)) return true;
  if (!$("talk").classList.contains("hidden")) return talkKey(k);
  if (shopKey(k)) return true;
  if (!$("menu").classList.contains("hidden")) { if (k === "B") closeMenu(); return true; }
  if (!$("title").classList.contains("hidden")) { if (k === "A") $("title").querySelector(".primary")?.click(); return true; }
  return false;
}
const voiceWarn = () => ("speechSynthesis" in window) && !csVoice
  ? `<div class="warn">🔇 No Czech voice found. On Android: <b>Settings → Accessibility → Text-to-speech → Google → Install voice data → Czech</b>, then reopen the game.</div>` : "";

/* ---------- title ---------- */
function drawTitleArt() {
  const c = $("titleArt"); if (!c) return;
  const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
  x.fillStyle = COL.grass; x.fillRect(0, 12, 48, 12);
  x.fillStyle = "#24304e"; x.fillRect(0, 0, 48, 12);
  for (let i = 0; i < 48; i += 2) { x.fillStyle = hash(i, 1) < .5 ? COL.grassD : COL.grassL; x.fillRect(i, 13 + (hash(i, 2) * 10 | 0), 1, 1); }
  x.drawImage(SPR.t, 0, 0, 16, 24, 0, -2, 16, 24); x.drawImage(SPR.T, 0, 0, 16, 24, 32, -2, 16, 24);
  x.drawImage(charSprite("hero", HERO, "down", false), 16, 6);
}
function showTitle() {
  const t = $("title"), has = hasSave() && S.x != null;
  t.innerHTML = `<canvas id="titleArt" width="48" height="24"></canvas><h1>Vzpomínky</h1><div class="sub">Memories · a Czech adventure</div>
    ${voiceWarn()}
    <button class="box mBtn primary" id="tPlay">${has ? "Pokračovat" : "Nová hra"}<small>${has ? "Continue" : "New game"}</small></button>
    ${has ? `<button class="box mBtn" id="tNew">Nová hra<small>New game</small></button>` : ""}
    <div class="msg">Tip: walk with the d-pad, press <b>A</b> to talk, <b>B</b> for the menu.</div>
    <div class="ver">${VERSION}</div>`;
  t.classList.remove("hidden");
  drawTitleArt();
  $("tPlay").onclick = () => startGame(false);
  if (has) $("tNew").onclick = e => twice(e.currentTarget, () => startGame(true));
}
/* pick a font: shown once on the title screen, then in Nastavení */
const fontCards = () => FONTS.map(f => `<button class="box fontBtn ${S.settings.font === f.id ? "sel" : ""}" data-font="${f.id}" style="font-family:${f.fam}">
  <small><span style="all:unset">${f.name}</span><span style="all:unset">${S.settings.font === f.id ? "✓ " : ""}${f.what}</span></small>
  <b>s z 5 2 8 · S Z B 3 6</b><span>Příště zase růže za 258 Kč</span></button>`).join("");
function setFont(id) { S.settings.font = id; save(); sfx("ok"); layout(); }
function showFontPicker() {
  const t = $("title");
  t.innerHTML = `<div class="mTitle">Which is easiest to read?</div><div class="msg">Tap one. You can change it later in Menu → Nastavení.</div>${fontCards()}`;
  t.querySelectorAll(".fontBtn").forEach(b => b.onclick = () => { setFont(b.dataset.font); showTitle(); });
}
function twice(b, fn) {
  if (b.dataset.arm) { fn(); return; }
  b.dataset.arm = 1; const h = b.innerHTML; b.innerHTML = "Tap again to confirm<small>this wipes your save</small>";
  setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.innerHTML = h; } }, 3000);
}
function startGame(fresh) {
  if (fresh) { W.player = null; const keep = S.settings; S = freshSave(); S.settings = keep; importLegacy(); save(); }
  $("title").classList.add("hidden");
  sfx("menu");
  if (!S.flags.tip && !S.scene) { S.scene = { name: "opening", i: 0 }; S.map = "village"; S.x = 13; S.y = 12; S.dir = "down"; } // a new game wakes under the linden
  loadMap(MAPS[S.map] || MAPS.village); hud(); W.paused = false;
  save();
  if (S.scene) runScene(S.scene.name, S.scene.i);
  else if (!S.flags.tip) { S.flags.tip = true; setTimeout(() => toast("Walk up to someone and press A"), 600); save(); }
}

/* ---------- menu ---------- */
let menuPage = "main";
function openMenu() {
  if (W.paused || !$("title").classList.contains("hidden")) return;
  W.paused = true; sfx("menu"); menuPage = "main"; drawMenu(); $("menu").classList.remove("hidden");
}
const bagCount = () => ["lektvar", "napoveda", "kouzlo", "krystal", "houby"].reduce((a, k) => a + (S.items[k] || 0), 0);
function closeMenu() { $("menu").classList.add("hidden"); W.paused = false; save(); hud(); layout(); }
function drawMenu() {
  const m = $("menu"), back = `<button class="box mBtn" data-go="main">‹ Zpět<small>Back</small></button>`;
  if (menuPage === "main") {
    m.innerHTML = `<div class="mTitle">Menu</div>
      <button class="box mBtn primary" data-go="close">Pokračovat<small>Back to the game</small></button>
      <button class="box mBtn" data-go="bag">Batoh<small>Bag · ${bagCount()} things</small></button>
      <button class="box mBtn" data-go="quests">Úkoly<small>Quests${S.flags.ste_start && !S.flags.ste_done ? " · " + steDoneN() + "/4" : ""}</small></button>
      <button class="box mBtn" data-go="mem">Vzpomínky<small>Crystals & memories · ${S.crystals}/${LESSONS.length}</small></button>
      <button class="box mBtn" data-go="journal">Deník<small>Word journal</small></button>
      <button class="box mBtn" data-go="hero">Postava<small>Daren's progress</small></button>
      <button class="box mBtn" data-go="settings">Nastavení<small>Settings</small></button>
      <button class="box mBtn" data-go="code">Kód uložení<small>Save code backup</small></button>
      <button class="box mBtn" data-go="old">Czech Championship<small>The old course</small></button>
      <div class="msg">Your game saves itself as you play.</div>`;
  } else if (menuPage === "hero") {
    const keys = Object.keys(S.mastery), known = keys.filter(k => S.mastery[k] >= 1).length;
    const met = Object.keys(NPCS).filter(k => S.flags["talked_" + k]).length;
    m.innerHTML = `<div class="mTitle">Postava · Daren</div>
      <div class="stat"><span>⭐ XP</span><b>${S.xp}</b></div>
      <div class="stat"><span>Úroveň · level</span><b>${S.lvl} <small>(${S.bxp}/${lvlNeed(S.lvl)})</small></b></div>
      <div class="stat"><span>❤ Health</span><b>${Math.max(0, S.hp)} / ${S.maxHp}</b></div>
      <div class="stat"><span>💰 Koruna</span><b>${S.kc} Kč</b></div>
      <div class="stat"><span>💎 Memories recovered</span><b>${S.crystals} / ${LESSONS.length}</b></div>
      <div class="stat"><span>🔥 Streak</span><b>${streakNow()} days</b></div>
      ${Object.entries(TOPICS).map(([k, t]) => { const s = S.skill[k]; return s && s.t ? `<div class="stat"><span>⚔ ${t.cz} · ${t.en}</span><b>${Math.round(100 * s.r / s.t)}% <small>of ${s.t}</small></b></div>` : ""; }).join("")}
      <div class="stat"><span>Czech you can read</span><b>${known} / ${keys.length}</b></div>
      <div class="stat"><span>Villagers met</span><b>${met} / ${Object.keys(NPCS).length}</b></div>
      ${S.visits ? `<div class="stat"><span>🍽 Meals at U Lípy</span><b>${S.visits} <small>(${S.perfect || 0} perfect)</small></b></div>` : ""}
      <div class="stat"><span>Time played</span><b>${(S.minutes / 60).toFixed(1)} h</b></div>
      <div class="msg">Phrases you hear and use switch from English to Czech once you know them.</div>${back}`;
  } else if (menuPage === "bag") {
    const row = (ico, cz, en, n, use, what) => `<div class="box bagRow"><span class="sIco">${ico}</span><span class="sTxt"><b>${cz}</b> <small>· ${en}</small><small class="sWhat">${what}</small></span>
      <span class="bagN">×${n}</span>${use && n ? `<button class="tool" data-use="${use}">Použít<small>use</small></button>` : ""}</div>`;
    m.innerHTML = `<div class="mTitle">Batoh · bag</div><div class="stat"><span>💰 Koruna</span><b>${S.kc} Kč</b></div>
      ${row("🧪", "lektvar", "health potion", S.items.lektvar, "lektvar", `Heals ${POTION_HEAL} ❤ · you have ${Math.max(0, S.hp)}/${S.maxHp}`)}
      ${row("💡", "nápověda", "hint scroll", S.items.napoveda, null, "Tap 💡 in a battle to take away wrong answers")}
      ${row("🔮", "kouzlo", "translation charm", S.items.kouzlo, null, "Tap 🔮 in a conversation to see all the English")}
      ${row("💎", "krystal", "memoria crystal", S.items.krystal, S.crystals < LESSONS.length ? "krystal" : null, "A grammar lesson and a lost memory")}
      ${S.items.houby ? row("🍄", "houby", "mushrooms", S.items.houby, null, "For the innkeeper") : ""}
      <div class="msg">${S.flags.shopOpen ? "The shop on the green sells all of these." : "The shop on the green is still closed."}</div>${back}`;
  } else if (menuPage === "quests") {
    m.innerHTML = questsHtml(back);
  } else if (menuPage === "mem") {
    m.innerHTML = `<div class="mTitle">Vzpomínky</div><div class="msg">Each memoria crystal teaches a rule and brings back a memory. Replay any of them here.</div>
      ${LESSONS.map((l, i) => i < S.crystals ? `<div class="box memRow"><span class="memN">💎 ${i + 1}</span><span class="sTxt"><b>${esc(l.cz)}</b><small>${esc(l.en)}</small></span>
          <button class="tool" data-les="${i}">📖<small>lekce</small></button><button class="tool" data-mem="${i}">💭<small>paměť</small></button></div>`
        : i === S.crystals ? `<div class="box memRow next"><span class="memN">💎 ${i + 1}</span><span class="sTxt"><b>${esc(l.cz)}</b><small>${S.items.krystal ? "Ready – you have a crystal" : "Needs a memoria crystal"}</small></span>
          ${S.items.krystal ? `<button class="tool go" data-use="krystal">Použít<small>use</small></button>` : ""}</div>`
        : `<div class="box memRow locked"><span class="memN">${i + 1}</span><span class="sTxt"><b>???</b><small>a memory still lost</small></span></div>`).join("")}${back}`;
  } else if (menuPage === "journal") {
    const met = Object.keys(S.mastery).filter(k => DICT[k] && S.mastery[k] > 0), known = met.filter(k => S.mastery[k] >= 1).length;
    const groups = {};
    for (const k of met) (groups[DICT[k].src] = groups[DICT[k].src] || []).push(k);
    const pips = v => "●".repeat(Math.min(5, Math.floor(v))) + "○".repeat(5 - Math.min(5, Math.floor(v)));
    m.innerHTML = `<div class="mTitle">Deník · word journal</div>
      <div class="msg">${met.length} phrases met · <b>${known}</b> in Czech. Tap one to hear it. ●●●●● is mastered.</div>
      ${met.length ? Object.entries(groups).map(([g, ks]) => `<div class="lbl jHead">${esc(g)} · ${ks.length}</div>` + ks.sort((a, b) => S.mastery[b] - S.mastery[a]).map(k => { const d = DICT[k]; return `
        <button class="jw" data-say="${esc(d.cz)}"><span><b>${esc(d.cz)}</b><small>${esc(d.en)}</small></span><i class="${S.mastery[k] >= 1 ? "k" : ""}">${pips(S.mastery[k])}</i></button>`; }).join("")).join("")
        : `<div class="msg">Talk to people and the phrases you hear will collect here.</div>`}${back}`;
  } else if (menuPage === "settings") {
    const seg = (key, vals) => `<div class="row">${vals.map(([l, v]) => `<button class="box mBtn ${S.settings[key] === v ? "sel" : ""}" data-set="${key}" data-v='${JSON.stringify(v)}'>${l}</button>`).join("")}</div>`;
    m.innerHTML = `<div class="mTitle">Nastavení</div>
      <div class="lbl">Sound effects</div>${seg("sfx", [["🔊 On", true], ["🔇 Off", false]])}
      <div class="lbl">Voice speed</div>${seg("speed", [["🐢 Slow", 0.6], ["Normal", 0.85], ["Fast", 1.05]])}
      <div class="lbl">Language fog (unknown phrases in English)</div>${seg("fog", [["On", true], ["Always Czech", false]])}
      <div class="lbl">Font</div>${fontCards()}
      <div class="lbl">Text size</div>${seg("text", [["S", 0.9], ["M", 1], ["L", 1.15], ["XL", 1.3]])}
      ${voiceWarn()}<button class="box mBtn" id="vTest">Test the Czech voice<small>Dobrý den!</small></button>${back}`;
    $("vTest").onclick = () => speak("Dobrý den! Jak se máte?");
  } else if (menuPage === "code") {
    m.innerHTML = `<div class="mTitle">Kód uložení</div>
      <div class="msg">Copy this code somewhere safe. Paste it back here to restore your game on any device.</div>
      <textarea id="cOut" readonly>${saveCode()}</textarea>
      <button class="box mBtn" id="cCopy">Copy code<small>to the clipboard</small></button>
      <div class="lbl" style="margin-top:14px">Restore from a code</div>
      <textarea id="cIn" placeholder="Paste a VZP1: code here"></textarea>
      <button class="box mBtn" id="cLoad">Load this code<small>replaces the current save</small></button>
      <div class="msg" id="cMsg"></div>${back}`;
    $("cCopy").onclick = () => { const t = $("cOut"); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => $("cMsg").textContent = "Copied ✓", () => { document.execCommand("copy"); $("cMsg").textContent = "Copied ✓"; }); };
    $("cLoad").onclick = () => {
      try { loadCode($("cIn").value); $("cMsg").textContent = "Loaded ✓"; sfx("ok"); loadMap(MAPS[S.map] || MAPS.village); hud(); }
      catch (e) { $("cMsg").textContent = "That code didn't work: " + e.message; sfx("bad"); }
    };
  }
}
$("menu").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.use === "lektvar") {
    if (S.hp >= S.maxHp) { toast("❤ already full"); return; }
    S.items.lektvar--; S.hp = Math.min(S.maxHp, S.hp + POTION_HEAL); save(); hud(); sfx("heal"); toast(`🧪 +${POTION_HEAL} ❤`); drawMenu(); return;
  }
  if (b.dataset.use === "krystal") return useCrystal();
  if (b.dataset.les) return openLesson(+b.dataset.les, true);
  if (b.dataset.mem) { L = { idx: +b.dataset.mem, replay: true }; W.paused = true; $("lesson").classList.remove("hidden"); return showMemory(+b.dataset.mem, false); }
  if (b.dataset.font) { setFont(b.dataset.font); drawMenu(); return; }
  if (b.dataset.say) { speak(b.dataset.say); return; }
  if (b.dataset.go) {
    sfx("blip");
    if (b.dataset.go === "close") return closeMenu();
    if (b.dataset.go === "old") { save(); location.href = "legacy/championship.html"; return; }
    menuPage = b.dataset.go; drawMenu(); $("menu").scrollTop = 0;
  } else if (b.dataset.set) {
    S.settings[b.dataset.set] = JSON.parse(b.dataset.v); save(); sfx("blip"); layout(); drawMenu();
  }
});

/* ---------- boot ---------- */
input.onA = () => interact();
input.onB = () => openMenu();
(async function boot() {
  loadSave(); layout(); makeSprites();
  try { for (const id of ["village", "forest", "hospoda", "dum"]) MAPS[id] = await (await fetch(`maps/${id}.json`)).json(); }
  catch (e) { $("title").innerHTML = `<div class="warn">Couldn't load the map. Check your connection and reopen the game.</div>`; return; }
  if (document.fonts && document.fonts.load) { try { await Promise.race([document.fonts.load(`700 20px ${fontNow().fam}`, "Příště"), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} }
  buildDict(); warmStory();
  showTitle();
  if (!S.settings.font) showFontPicker();
  requestAnimationFrame(loop);
})();
