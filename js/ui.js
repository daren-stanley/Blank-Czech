/* Vzpomínky – title screen, menu (B), save code, settings, boot. */
"use strict";
function screenKey(k) {
  if (!$("gloss").classList.contains("hidden")) { hideGloss(); return true; }
  if (!$("battle").classList.contains("hidden")) return battleKey(k);
  if (!$("talk").classList.contains("hidden")) return talkKey(k);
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
function twice(b, fn) {
  if (b.dataset.arm) { fn(); return; }
  b.dataset.arm = 1; const h = b.innerHTML; b.innerHTML = "Tap again to confirm<small>this wipes your save</small>";
  setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.innerHTML = h; } }, 3000);
}
function startGame(fresh) {
  if (fresh) { W.player = null; const keep = S.settings; S = freshSave(); S.settings = keep; importLegacy(); save(); }
  $("title").classList.add("hidden");
  sfx("menu");
  loadMap(MAPS[S.map] || MAPS.village); hud(); W.paused = false;
  if (!S.flags.tip) { S.flags.tip = true; setTimeout(() => toast("Walk up to someone and press A"), 600); }
  save();
}

/* ---------- menu ---------- */
let menuPage = "main";
function openMenu() {
  if (W.paused || !$("title").classList.contains("hidden")) return;
  W.paused = true; sfx("menu"); menuPage = "main"; drawMenu(); $("menu").classList.remove("hidden");
}
function closeMenu() { $("menu").classList.add("hidden"); W.paused = false; save(); hud(); layout(); }
function drawMenu() {
  const m = $("menu"), back = `<button class="box mBtn" data-go="main">‹ Zpět<small>Back</small></button>`;
  if (menuPage === "main") {
    m.innerHTML = `<div class="mTitle">Menu</div>
      <button class="box mBtn primary" data-go="close">Pokračovat<small>Back to the game</small></button>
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
      <div class="stat"><span>🧪 Lektvary · potions</span><b>${S.items.lektvar}</b></div>
      ${S.items.houby ? `<div class="stat"><span>🍄 Houby · mushrooms</span><b>${S.items.houby}</b></div>` : ""}
      <div class="stat"><span>🔥 Streak</span><b>${streakNow()} days</b></div>
      ${Object.entries(TOPICS).map(([k, t]) => { const s = S.skill[k]; return s && s.t ? `<div class="stat"><span>⚔ ${t.cz} · ${t.en}</span><b>${Math.round(100 * s.r / s.t)}% <small>of ${s.t}</small></b></div>` : ""; }).join("")}
      <div class="stat"><span>Czech you can read</span><b>${known} / ${keys.length}</b></div>
      <div class="stat"><span>Villagers met</span><b>${met} / ${Object.keys(NPCS).length}</b></div>
      <div class="stat"><span>Time played</span><b>${(S.minutes / 60).toFixed(1)} h</b></div>
      <div class="msg">Phrases you hear and use switch from English to Czech once you know them.</div>${back}`;
  } else if (menuPage === "settings") {
    const seg = (key, vals) => `<div class="row">${vals.map(([l, v]) => `<button class="box mBtn ${S.settings[key] === v ? "sel" : ""}" data-set="${key}" data-v='${JSON.stringify(v)}'>${l}</button>`).join("")}</div>`;
    m.innerHTML = `<div class="mTitle">Nastavení</div>
      <div class="lbl">Sound effects</div>${seg("sfx", [["🔊 On", true], ["🔇 Off", false]])}
      <div class="lbl">Voice speed</div>${seg("speed", [["🐢 Slow", 0.6], ["Normal", 0.85], ["Fast", 1.05]])}
      <div class="lbl">Language fog (unknown phrases in English)</div>${seg("fog", [["On", true], ["Always Czech", false]])}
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
  try { for (const id of ["village", "forest"]) MAPS[id] = await (await fetch(`maps/${id}.json`)).json(); }
  catch (e) { $("title").innerHTML = `<div class="warn">Couldn't load the map. Check your connection and reopen the game.</div>`; return; }
  if (document.fonts && document.fonts.load) { try { await Promise.race([document.fonts.load("700 20px Pixelify"), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} }
  showTitle();
  requestAnimationFrame(loop);
})();
