/* Vzpomínky – title screen, menu (B), save code, settings, boot. */
"use strict";
function screenKey(k) {
  if (!$("gloss").classList.contains("hidden")) { hideGloss(); return true; }
  if (!$("notes").classList.contains("hidden")) { closeNotes(); return true; }
  if (!$("battle").classList.contains("hidden")) return battleKey(k);
  if (!$("lesson").classList.contains("hidden")) return lessonKey(k);
  if (listekKey(k)) return true;
  if (!$("talk").classList.contains("hidden")) return talkKey(k);
  if (shopKey(k)) return true;
  if (!$("menu").classList.contains("hidden")) { if (menuPage === "journal" && k === "A") turnPage(1); if (k === "B") closeMenu(); return true; }
  if (!$("title").classList.contains("hidden")) { if (k === "A") $("title").querySelector(".primary")?.click(); return true; }
  return false;
}
const voiceWarn = () => ("speechSynthesis" in window) && !csVoice
  ? EN ? `<div class="warn">🔇 Chybí anglický hlas. Android: <b>Nastavení → Usnadnění → Převod textu na řeč → Google → Instalovat hlasová data → English (UK)</b>, pak hru znovu otevři.</div>`
  : `<div class="warn">🔇 No Czech voice found. On Android: <b>Settings → Accessibility → Text-to-speech → Google → Install voice data → Czech</b>, then reopen the game.</div>` : "";

/* ---------- title ---------- */
function drawTitleArt() {
  const c = $("titleArt"); if (!c) return;
  const x = c.getContext("2d"), hero = ANI.body("hero", "down", 0).cv; x.imageSmoothingEnabled = false;
  x.drawImage(titleScene(), 0, 0); x.drawImage(A16.blobShadow(9, 3), 104, 103); x.drawImage(hero, 101, 69);
}
/* the village at sunset */
let titlePic = null;
function titleScene() {
  if (titlePic) return titlePic;
  const { Buf, R, RAMP, tone, vn, linden, pine, building, bush, sign } = A16, w = 224, h = 120, b = new Buf(w, h), sky = R("#2a2a6a #4a3a86 #844a94 #c4607e #f08a62 #ffbe6a #ffe6a0");
  b.rect(0, 0, w, 84, (i, y) => tone(sky, y / 72, i, y, .7)); for (let i = 0; i < 26; i++) b.set(hash(i, 1) * w, hash(i, 2) * 26, [255, 246, 220]);
  b.ball(66, 66, 13, 13, R("#ffd870 #ffe9a0 #fff8d0"));
  for (let i = 0; i < w; i++) { const a = 62 + vn(i, 0, 50, 2) * 18 | 0, e = 72 + vn(i, 5, 34, 7) * 10 | 0; for (let y = a; y < 90; y++) b.set(i, y, tone(R("#5a3a7a #7a4a86 #a8608a"), .7 - (y - a) / 30, i, y, .5)); for (let y = e; y < 90; y++) b.set(i, y, tone(R("#1f4a4a #2c6450 #478454"), .8 - (y - e) / 26, i, y, .5)); }
  b.rect(0, 84, w, 36, (i, y) => tone(RAMP.grass, .5 + (vn(i, y, 22, 1) - .5) * .5 + (y ? 0 : .3), i, y, .5));
  for (let i = 0; i < w; i++) for (let y = 85; y < h; y++) { const k = (y - 85) / 35, m = 112 + Math.sin(k * 3) * 8, d = Math.abs(i - m) - 7 - k * 16 + (vn(i, y, 5, 4) - .5) * 5; if (d < 0) b.set(i, y, tone(RAMP.dirt, .62 + (vn(i, y, 12, 4) - .5) * .4 - (d > -2 ? .3 : 0), i, y, .5)); }
  const hs = building({ kind: "house", roof: "red", wall: "white", x: 0, y: 0, w: 4, h: 4, door: [2, 3] }, { lit: true });
  b.draw(pine(0, false), 2, 40); b.draw(pine(1, false), 24, 46); b.draw(hs.b, 118, 98 - hs.b.h); b.draw(linden(false), -14, 24); b.draw(bush(false, 1), 60, 84); b.draw(bush(false, 2), 206, 88); b.draw(pine(1, false), 200, 42); b.draw(sign(false), 142, 88);
  return (titlePic = b.cv);
}
/* a button with the learned language first and the player's own underneath */
const bi = (cs, en) => EN ? `${en}<small>${cs}</small>` : `${cs}<small>${en}</small>`;
function showTitle() {
  const el = $("title"), has = hasSave() && S.x != null;
  el.className = "screen";
  el.innerHTML = `<canvas id="titleArt" width="224" height="120"></canvas><h1>${tl("Vzpomínky", "Memories")}</h1><div class="sub">${t("Memories · a Czech adventure", "Vzpomínky · dobrodružství v angličtině")}</div>
    ${voiceWarn()}
    <button class="box mBtn primary" id="tPlay">${has ? bi("Pokračovat", "Continue") : bi("Nová hra", "New game")}</button>
    ${has ? `<button class="box mBtn" id="tNew">${bi("Nová hra", "New game")}</button>` : ""}
    <button class="box mBtn" id="tLang">${t("🇬🇧 Chci se učit anglicky<small>For Czech speakers</small>", "🇨🇿 Learn Czech<small>pro anglicky mluvící</small>")}</button>
    <div class="msg">${t("Tip: walk with the d-pad, press <b>A</b> to talk, <b>B</b> for the menu.", "Tip: choď křížovým ovladačem, <b>A</b> je mluvit, <b>B</b> otevře menu.")}</div>
    <div class="ver">${VERSION}</div>`;
  drawTitleArt();
  $("tPlay").onclick = () => !has && !S.flags.tip ? showNames(() => startGame(false)) : startGame(false);
  $("tLang").onclick = () => setLang(EN ? "cs" : "en"); // each language keeps its own save
  if (has) $("tNew").onclick = e => twice(e.currentTarget, () => showNames(() => startGame(true)));
}
/* the very first screen: which language do you want to learn? */
function showLang() {
  const el = $("title");
  el.innerHTML = `<h1>Vzpomínky</h1><div class="sub">Memories</div>
    <button class="box mBtn" data-lang="cs">🇨🇿 I want to learn Czech<small>I speak English</small></button>
    <button class="box mBtn" data-lang="en">🇬🇧 Chci se učit anglicky<small>Mluvím česky</small></button>
    <div class="ver">${VERSION}</div>`;
  el.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { const l = b.dataset.lang; LANG_SET = true; setLang(l); if (l === LANG) firstScreen(); });
}
function firstScreen() { showTitle(); if (!S.settings.font) showFontPicker(); }

/* ---------- names: the hero and two people you will meet (it does not say who they are) ---------- */
function namesHtml(go) {
  const N = S.names, seg = (k, a, b) => `<button class="box ${N[k] === "m" ? "sel" : ""}" data-g="${k}" data-v="m">${a}</button><button class="box ${N[k] === "f" ? "sel" : ""}" data-g="${k}" data-v="f">${b}</button>`;
  const inp = (k, v) => `<input id="n_${k}" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(v)}">`;
  return `<div class="mTitle">${t("Names in the story", "Jména v příběhu")}</div>
    <div class="msg">${t("Keep these or type your own. Czech endings are worked out for you.", "Nech je, nebo napiš vlastní.")}</div>
    <div class="lbl">${t("You", "Ty")}</div><div class="nRow">${inp("h", N.h)}${seg("hg", t("he", "on"), t("she", "ona"))}</div>
    ${EN ? "" : `<div class="lbl">When people call you (the vocative)</div><div class="nRow">${inp("hv", N.hv || vocative(N.h, N.hg))}</div>`}
    <div class="lbl">${t("A grown-up in the story", "Někdo dospělý v příběhu")}</div><div class="nRow">${inp("p", N.p)}${seg("pg", t("he", "on"), t("she", "ona"))}</div>
    <div class="lbl">${t("A little girl in the story", "Malá holčička v příběhu")}</div><div class="nRow">${inp("c", N.c)}</div>
    ${go}`;
}
function wireNames(root, done) {
  const N = { ...S.names, hv: S.names.hv || vocative(S.names.h, S.names.hg) }; let own = !!S.names.hv;
  const auto = () => { if (!own && $("n_hv")) $("n_hv").value = vocative(cleanName($("n_h").value) || DEFAULT_NAMES.h, N.hg); };
  $("n_h").oninput = auto; if ($("n_hv")) $("n_hv").oninput = () => own = !!$("n_hv").value.trim();
  root.querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
    N[b.dataset.g] = b.dataset.v; sfx("blip");
    root.querySelectorAll(`[data-g=${b.dataset.g}]`).forEach(q => q.classList.toggle("sel", q === b));
    // an untouched default name follows the choice
    if (b.dataset.g === "pg") { const [f, m] = EN ? ["Claire", "Peter"] : ["Klára", "Petr"], i = $("n_p"); if (i.value === f || i.value === m) i.value = N.pg === "m" ? m : f; }
    if (b.dataset.g === "hg") { const [f, m] = ["Eva", "Adam"], i = $("n_h"); if (EN && (i.value === f || i.value === m)) i.value = N.hg === "m" ? m : f; auto(); }
  });
  $("nGo").onclick = () => {
    setNames({ h: $("n_h").value, hg: N.hg, hv: own ? $("n_hv").value : "", p: $("n_p").value, pg: N.pg, c: $("n_c").value });
    for (const k in storyCache) { delete storyCache[k]; }
    buildDict(); sfx("ok"); done();
  };
}
function showNames(done) {
  const el = $("title"); el.className = "screen form";
  el.innerHTML = namesHtml(`<button class="box mBtn primary" id="nGo">${bi("Začít", "Start")}</button>`);
  wireNames(el, done);
}
/* pick a font: shown once on the title screen, then in Nastavení */
const fontCards = () => `<div class="fonts">` + FONTS.map(f => `<button class="box fontBtn ${S.settings.font === f.id ? "sel" : ""}" data-font="${f.id}" style="font-family:${f.fam}">
  <small><span style="all:unset">${f.name}</span><span style="all:unset">${S.settings.font === f.id ? "✓ " : ""}${f.what}</span></small>
  <b>s z 5 2 8 S Z B</b><span>Příště zase růže za 258 Kč</span></button>`).join("") + "</div>";
function setFont(id) { S.settings.font = id; save(); sfx("ok"); layout(); }
function showFontPicker() {
  const el = $("title");
  el.innerHTML = `<div class="mTitle">${t("Which is easiest to read?", "Které písmo se ti nejlíp čte?")}</div><div class="msg">${t("Tap one. You can change it later in Menu → Nastavení.", "Vyber jedno. Změnit ho můžeš v Menu → Settings.")}</div>${fontCards()}`;
  el.querySelectorAll(".fontBtn").forEach(b => b.onclick = () => { setFont(b.dataset.font); showTitle(); });
}
function twice(b, fn) {
  if (b.dataset.arm) { fn(); return; }
  b.dataset.arm = 1; const h = b.innerHTML; b.innerHTML = t("Tap again to confirm<small>this wipes your save</small>", "Klepni znovu<small>smaže to uloženou hru</small>");
  setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.innerHTML = h; } }, 3000);
}
function startGame(fresh) {
  if (fresh) { W.player = null; const keep = S.settings, names = S.names; S = freshSave(); S.settings = keep; setNames(names); importLegacy(); save(); }
  $("title").classList.add("hidden");
  sfx("menu");
  if (!S.flags.tip && !S.scene) { S.scene = { name: "opening", i: 0 }; S.map = "village"; S.x = 13; S.y = 12; S.dir = "down"; } // a new game wakes under the linden
  loadMap(MAPS[S.map] || MAPS.village); hud(); W.paused = false;
  save();
  if (S.scene) runScene(S.scene.name, S.scene.i);
  else if (!S.flags.tip) { S.flags.tip = true; setTimeout(() => toast(t("Walk up to someone and press A", "Přijdi k někomu a zmáčkni A")), 600); save(); }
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
  const m = $("menu"), back = `<button class="box mBtn" data-go="main">‹ ${bi("Zpět", "Back")}</button>`;
  const title = (cs, en) => `<div class="mTitle">${tl(cs, en)} <small style="font-weight:400;font-size:.6em;color:var(--muted)">${t(en, cs)}</small></div>`;
  const btn = (go, cs, en, more = "") => `<button class="box mBtn" data-go="${go}">${tl(cs, en)}<small>${t(en, cs)}${more}</small></button>`;
  const stat = (l, v) => `<div class="stat"><span>${l}</span><b>${v}</b></div>`;
  if (m.classList.contains("jr")) m.className = "screen";
  if (menuPage === "main") {
    m.innerHTML = `<div class="mTitle">Menu</div>
      <button class="box mBtn primary" data-go="close">${tl("Pokračovat", "Continue")}<small>${t("Back to the game", "Zpět do hry")}</small></button>
      ${btn("bag", "Batoh", "Bag", " · " + bagCount())}
      ${btn("quests", "Úkoly", "Quests", S.flags.ste_start && !S.flags.ste_done ? " · " + steDoneN() + "/4" : "")}
      ${btn("mem", "Vzpomínky", "Memories", ` · 💎 ${S.crystals}/${LESSONS.length}`)}
      ${btn("journal", "Deník", "Journal")}
      ${btn("hero", "Postava", "Hero")}
      ${btn("settings", "Nastavení", "Settings")}
      ${btn("code", "Kód uložení", "Save code")}
      ${EN ? "" : `<button class="box mBtn" data-go="old">Czech Championship<small>The old course</small></button>`}
      <div class="msg">${t("Your game saves itself as you play.", "Hra se ukládá sama.")}</div>`;
  } else if (menuPage === "hero") {
    const keys = Object.keys(S.mastery), known = keys.filter(k => S.mastery[k] >= 1).length;
    const met = Object.keys(NPCS).filter(k => S.flags["talked_" + k]).length;
    m.innerHTML = `<div class="mTitle">${tl("Postava", "Hero")} · ${esc(heroName())}</div>
      ${stat("⭐ XP", S.xp)}${stat(t("Úroveň · level", "Level · úroveň"), `${S.lvl} <small>(${S.bxp}/${lvlNeed(S.lvl)})</small>`)}
      ${stat("❤ " + t("Health", "Zdraví"), `${Math.max(0, S.hp)} / ${S.maxHp}`)}${stat("💰 " + tl("Koruna", "Pounds"), money(S.kc))}
      ${stat("💎 " + t("Memories recovered", "Získané vzpomínky"), `${S.crystals} / ${LESSONS.length}`)}${stat("🔥 " + t("Streak", "Dny v řadě"), streakNow() + t(" days", ""))}
      ${Object.entries(TOPICS).map(([k, tp]) => { const s = S.skill[k]; return s && s.t ? stat(`⚔ ${tp.cz} · ${tp.en}`, `${Math.round(100 * s.r / s.t)}% <small>${t("of", "z")} ${s.t}</small>`) : ""; }).join("")}
      ${stat(t("Czech you can read", "Fráze, které umíš"), `${known} / ${keys.length}`)}${stat(t("Villagers met", "Potkaní vesničané"), `${met} / ${Object.keys(NPCS).length}`)}
      ${S.visits ? stat("🍽 " + t("Meals at U Lípy", "Jídla v hospodě"), `${S.visits} <small>(${S.perfect || 0} ${t("perfect", "bez chyby")})</small>`) : ""}
      ${stat(t("Time played", "Odehraný čas"), (S.minutes / 60).toFixed(1) + " h")}
      <div class="msg">${t("Phrases you hear and use switch from English to Czech once you know them.", "Fráze, které slyšíš a používáš, se přepnou z češtiny do angličtiny, jakmile je umíš.")}</div>${back}`;
  } else if (menuPage === "bag") {
    const row = (ico, cs, en, n, use, what) => `<div class="box bagRow"><span class="sIco">${ico}</span><span class="sTxt"><b>${tl(cs, en)}</b> <small>· ${t(en, cs)}</small><small class="sWhat">${what}</small></span>
      <span class="bagN">×${n}</span>${use && n ? `<button class="tool" data-use="${use}">${tl("Použít", "Use")}<small>${t("use", "použít")}</small></button>` : ""}</div>`;
    m.innerHTML = `${title("Batoh", "Bag")}${stat("💰 " + tl("Koruna", "Pounds"), money(S.kc))}
      ${row("🧪", "lektvar", "potion", S.items.lektvar, "lektvar", t(`Heals ${POTION_HEAL} ❤ · you have ${Math.max(0, S.hp)}/${S.maxHp}`, `Vyléčí ${POTION_HEAL} ❤ · máš ${Math.max(0, S.hp)}/${S.maxHp}`))}
      ${row("💡", "nápověda", "hint scroll", S.items.napoveda, null, t("Tap 💡 in a battle to take away wrong answers", "V boji klepni na 💡 a ubyde špatných odpovědí"))}
      ${row("🔮", "kouzlo", "charm", S.items.kouzlo, null, t("Tap 🔮 in a conversation to see all the English", "V rozhovoru klepni na 🔮 a uvidíš celou češtinu"))}
      ${row("💎", "krystal", "crystal", S.items.krystal, S.crystals < LESSONS.length ? "krystal" : null, t("A grammar lesson and a lost memory", "Lekce angličtiny a ztracená vzpomínka"))}
      ${S.items.houby ? row("🍄", "houby", "mushrooms", S.items.houby, null, t("For the innkeeper", "Pro hostinského")) : ""}
      <div class="msg">${S.flags.shopOpen ? t("The shop on the green sells all of these.", "To všechno prodává obchod na návsi.") : t("The shop on the green is still closed.", "Obchod na návsi je zatím zavřený.")}</div>${back}`;
  } else if (menuPage === "quests") {
    m.innerHTML = questsHtml(back);
  } else if (menuPage === "mem") {
    m.innerHTML = `${title("Vzpomínky", "Memories")}<div class="msg">${t("Each memoria crystal teaches a rule and brings back a memory. Replay any of them here. Tap ☆ on a lesson page to keep it in your notebook: you can open that in battles.", "Každý krystal naučí jedno pravidlo a vrátí jednu vzpomínku. Tady si je můžeš přehrát. Klepni na ☆ na stránce lekce a uloží se do sešitu, který si můžeš otevřít i v boji.")}</div>
      <button class="box mBtn" id="mNotes">📓 ${tl("Sešit", "Notebook")}<small>${t("your starred pages", "stránky s hvězdičkou")} · ★ ${favList().length}</small></button>
      ${LESSONS.map((l, i) => i < S.crystals ? `<div class="box memRow"><span class="memN">💎 ${i + 1}</span><span class="sTxt"><b>${esc(l.cz)}</b><small>${esc(l.en)}</small></span>
          <button class="tool" data-les="${i}">📖<small>${tl("lekce", "lesson")}</small></button><button class="tool" data-mem="${i}">💭<small>${tl("paměť", "memory")}</small></button></div>`
        : i === S.crystals ? `<div class="box memRow next"><span class="memN">💎 ${i + 1}</span><span class="sTxt"><b>${esc(l.cz)}</b><small>${S.items.krystal ? t("Ready – you have a crystal", "Připraveno – máš krystal") : t("Needs a memoria crystal", "Chybí krystal vzpomínek")}</small></span>
          ${S.items.krystal ? `<button class="tool go" data-use="krystal">${tl("Použít", "Use")}<small>${t("use", "použít")}</small></button>` : ""}</div>`
        : `<div class="box memRow locked"><span class="memN">${i + 1}</span><span class="sTxt"><b>???</b><small>${t("a memory still lost", "ještě ztracená vzpomínka")}</small></span></div>`).join("")}${back}`;
    $("mNotes").onclick = () => openNotes();
  } else if (menuPage === "journal") {
    openJournal(m);
  } else if (menuPage === "names") {
    m.innerHTML = namesHtml(`<button class="box mBtn primary" id="nGo">${bi("Uložit", "Save")}</button>`) + `<button class="box mBtn" data-go="settings">‹ ${bi("Zpět", "Back")}</button>`;
    wireNames(m, () => { save(); hud(); menuPage = "settings"; drawMenu(); toast("✓"); });
  } else if (menuPage === "settings") {
    const seg = (key, vals) => `<div class="row">${vals.map(([l, v]) => `<button class="box mBtn ${S.settings[key] === v ? "sel" : ""}" data-set="${key}" data-v='${JSON.stringify(v)}'>${l}</button>`).join("")}</div>`;
    m.innerHTML = `${title("Nastavení", "Settings")}
      <button class="box mBtn" data-go="names">${tl("Jména", "Names")}<small>${esc(S.names.h)}, ${esc(S.names.p)}, ${esc(S.names.c)}</small></button>
      <button class="box mBtn" id="sLang">${t("🇬🇧 Chci se učit anglicky<small>Own save · yours stays</small>", "🇨🇿 Learn Czech<small>zvlášť uložená hra</small>")}</button>
      <div class="lbl">${t("Sound effects", "Zvuky")}</div>${seg("sfx", [["🔊 " + t("On", "Zap."), true], ["🔇 " + t("Off", "Vyp."), false]])}
      <div class="lbl">${t("Voice speed", "Rychlost hlasu")}</div>${seg("speed", [["🐢 " + t("Slow", "Pomalu"), 0.6], [t("Normal", "Normálně"), 0.85], [t("Fast", "Rychle"), 1.05]])}
      <div class="lbl">${t("Language fog (unknown phrases in English)", "Jazyková mlha (neznámé fráze česky)")}</div>${seg("fog", [[t("On", "Zap."), true], [t("Always Czech", "Vždy anglicky"), false]])}
      <div class="lbl">${t("Font", "Písmo")}</div>${fontCards()}
      <div class="lbl">${t("Text size", "Velikost textu")}</div>${seg("text", [["S", 0.9], ["M", 1], ["L", 1.15], ["XL", 1.3]])}
      ${voiceWarn()}<button class="box mBtn" id="vTest">${t("Test the Czech voice<small>Dobrý den!</small>", "Vyzkoušet anglický hlas<small>Hello!</small>")}</button>${back}`;
    $("vTest").onclick = () => speak(tl("Dobrý den! Jak se máte?", "Hello! How are you?"));
    $("sLang").onclick = () => { save(); setLang(EN ? "cs" : "en"); };
  } else if (menuPage === "code") {
    m.innerHTML = `${title("Kód uložení", "Save code")}
      <div class="msg">${t("Copy this code somewhere safe. Paste it back here to restore your game on any device.", "Zkopíruj si kód na bezpečné místo. Když ho sem vložíš, obnoví hru na jakémkoli zařízení.")}</div>
      <textarea id="cOut" readonly>${saveCode()}</textarea>
      <button class="box mBtn" id="cCopy">${t("Copy code<small>to the clipboard</small>", "Kopírovat kód<small>do schránky</small>")}</button>
      <div class="lbl" style="margin-top:14px">${t("Restore from a code", "Obnovit z kódu")}</div>
      <textarea id="cIn" placeholder="${t("Paste a VZP1: code here", "Sem vlož kód VZP1:")}"></textarea>
      <button class="box mBtn" id="cLoad">${t("Load this code<small>replaces the current save</small>", "Načíst kód<small>přepíše uloženou hru</small>")}</button>
      <div class="msg" id="cMsg"></div>${back}`;
    const copied = () => $("cMsg").textContent = t("Copied ✓", "Zkopírováno ✓");
    $("cCopy").onclick = () => { const o = $("cOut"); o.select(); (navigator.clipboard ? navigator.clipboard.writeText(o.value) : Promise.reject()).then(copied, () => { document.execCommand("copy"); copied(); }); };
    $("cLoad").onclick = () => {
      try { loadCode($("cIn").value); $("cMsg").textContent = t("Loaded ✓", "Načteno ✓"); sfx("ok"); buildDict(); loadMap(MAPS[S.map] || MAPS.village); hud(); }
      catch (e) { $("cMsg").textContent = t("That code didn't work: ", "Kód nefunguje: ") + e.message; sfx("bad"); }
    };
  }
}
$("menu").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.use === "lektvar") {
    if (S.hp >= S.maxHp) { toast(t("❤ already full", "❤ už máš plno")); return; }
    S.items.lektvar--; S.hp = Math.min(S.maxHp, S.hp + POTION_HEAL); save(); hud(); sfx("heal"); toast(`🧪 +${POTION_HEAL} ❤`); drawMenu(); return;
  }
  if (b.dataset.use === "krystal") return useCrystal();
  if (b.dataset.les) return openLesson(+b.dataset.les, true);
  if (b.dataset.mem) { L = { idx: +b.dataset.mem, replay: true }; W.paused = true; $("lesson").classList.remove("hidden"); return showMemory(+b.dataset.mem, false); }
  if (b.dataset.font) { setFont(b.dataset.font); drawMenu(); return; }
  if (b.dataset.say) { speak(b.dataset.say); return; }
  if (b.dataset.go) {
    sfx("blip"); if (b.dataset.go === "journal") J.page = 0;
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
  loadSave(); layout();
  document.documentElement.lang = LANG; document.title = tl("Vzpomínky", "Memories");
  $("btnA").querySelector("small").textContent = tl("mluvit", "talk"); $("bFleeT").textContent = tl("Utéct", "Run");
  try { for (const id of ["village", "forest", "hospoda", "dum", "mesto", "kavarna", "pole"]) MAPS[id] = await (await fetch(`maps/${id}.json`)).json(); }
  catch (e) { $("title").innerHTML = `<div class="warn">${t("Couldn't load the map. Check your connection and reopen the game.", "Mapa se nenačetla. Zkontroluj připojení a otevři hru znovu.")}</div>`; return; }
  if (document.fonts && document.fonts.load) { try { await Promise.race([document.fonts.load(`700 20px ${fontNow().fam}`, "Příště"), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} }
  buildDict(); warmStory();
  if (!LANG_SET && !hasSave()) showLang(); else firstScreen();
  requestAnimationFrame(loop);
})();
