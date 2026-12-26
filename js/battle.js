/* Vzpomínky – grammar battles. A right answer hits the monster; a wrong one lets it hit Daren. */
"use strict";
const MON = {
  skritek: { name: "Skřítek", en: "house goblin", topic: "byt", hp: 3, atk: 6, kc: [4, 8], xp: 8,
    intro: ["Skřítek ti zastoupil cestu!", "A goblin blocks your way!"], win: ["Skřítek utekl do lesa.", "The goblin ran off into the forest."] },
  bludicka: { name: "Bludička", en: "will-o'-the-wisp", topic: "rod", hp: 4, atk: 7, kc: [6, 10], xp: 12,
    intro: ["Bludička tě láká do bažiny…", "A wisp lures you towards the bog…"], win: ["Bludička zhasla.", "The wisp went out."] },
  hejkal: { name: "Hejkal", en: "forest howler", topic: "sloveso", hp: 5, atk: 9, kc: [9, 14], xp: 18,
    intro: ["Hejkal hlasitě houká!", "The howler hoots loudly!"], win: ["Hejkal zmizel v lese.", "The howler vanished into the forest."] },
  kralovna: { name: "Královna bludiček", en: "Queen of the Wisps", topic: "bossmix", hp: 12, atk: 8, rage: 3, kc: [60, 60], xp: 80, boss: true, where: "bog",
    intro: ["Královna bludiček zvedá lucernu!", "The Queen of the Wisps raises her lantern!"], win: ["Světla zhasla. Cesta je volná.", "The lights went out. The road is clear."],
    enrage: ["Královna zuří!", "The Queen is furious: she hits harder now!"] },
  panak: { name: "Slaměný panák", en: "straw dummy", topic: "mix", hp: 3, atk: 0, practice: true, where: "yard",
    intro: ["Bojuj s panákem!", "Fight the dummy! (practice – it can't hurt you)"], win: ["Panák spadl!", "The dummy fell over!"] }
};
const POTION_HEAL = 15;
const lvlNeed = l => 30 * l;
let B = null;

function startBattle(kind, onEnd) {
  const def = MON[kind];
  B = { kind, def, hp: def.hp, atk: def.atk, combo: 0, onEnd, q: null, recent: [], built: [], done: false, shake: 0, flash: 0, hurt: 0, missed: [] };
  W.paused = true; hideGloss();
  $("bName").textContent = def.name; $("bHero").textContent = heroName();
  $("bTopic").textContent = def.topic === "mix" ? t("practice · all topics", "trénink · všechna témata") : def.topic.startsWith("bossmix") ? t("všechna témata · everything so far", "všechna témata") : `${TOPICS[def.topic].cz} · ${TOPICS[def.topic].en}`;
  $("bPotion").classList.toggle("hidden", !!def.practice);
  $("bHint").classList.toggle("hidden", !!def.practice);
  $("battle").classList.remove("hidden");
  sfx("open"); bBars();
  $("bQ").innerHTML = `<div class="bCz">${esc(def.intro[0])}</div><div class="bEn">${esc(def.intro[1])}</div>`;
  $("bNote").innerHTML = ""; $("bNote").className = "";
  speak(def.intro[0]);
  bGo(tl("Do boje! ▶", "Fight! ▶"), nextQ);
  requestAnimationFrame(bDraw);
}
function bBars() {
  const d = B.def;
  $("bMonHp").style.width = Math.max(0, 100 * B.hp / d.hp) + "%";
  $("bHeroHp").style.width = Math.max(0, 100 * S.hp / S.maxHp) + "%";
  $("bHeroHp").classList.toggle("low", S.hp <= S.maxHp * 0.3);
  $("bHpTxt").textContent = d.practice ? t("practice", "trénink") : `${Math.max(0, S.hp)} / ${S.maxHp}`;
  $("bCombo").textContent = B.combo ? "★".repeat(B.combo) : "";
  if (d.bell) $("bTopic").textContent = `🔔 ${Math.min(d.hp, d.hp - B.hp)} / ${d.hp}`; // each right answer is a stroke of the bell
  $("bPotion").querySelector("span").textContent = S.items.lektvar;
  $("bPotion").disabled = !S.items.lektvar || B.done;
  $("bHint").querySelector("span").textContent = S.items.napoveda || 0;
  $("bHint").disabled = !S.items.napoveda || B.done || !B.q || B.answered || B.hinted;
}
function bGo(label, fn) {
  $("bOpts").className = "one";
  $("bOpts").innerHTML = `<button class="opt go">${esc(label)}</button>`;
  $("bOpts").firstChild.onclick = () => { sfx("blip"); fn(); };
}

function nextQ() {
  if (!B) return;
  const q = B.q = makeQuestion(B.def.topic, B.recent);
  B.answered = false; B.built = []; B.hinted = false; B.gone = [];
  $("bNote").innerHTML = ""; $("bNote").className = "";
  if (q.kind === "mc") {
    $("bQ").innerHTML = `<div class="bCz">${esc(q.cz).replace("___", '<span class="blank">___</span>')}</div><div class="bEn">${esc(q.en)}</div>`;
    $("bOpts").className = q.o.length === 3 ? "three" : "";
    $("bOpts").innerHTML = q.o.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("");
    $("bOpts").querySelectorAll(".opt").forEach(b => b.onclick = () => answer(q.o[+b.dataset.i] === q.a, b));
  } else drawBuild();
  bBars();
}
function drawBuild() {
  const q = B.q;
  $("bQ").innerHTML = `<div class="bEn">${t("Build it in Czech:", "Slož to anglicky:")}</div><div class="bCz small">${esc(q.en)}</div>
    <div class="bBuilt">${B.built.length ? B.built.map((k, j) => `<button class="tile on" data-j="${j}">${esc(q.tiles[k])}</button>`).join("") : `<span class="bEn">${t("tap the words in order", "klepej na slova v pořadí")}</span>`}</div>`;
  $("bOpts").className = "tiles";
  $("bOpts").innerHTML = q.tiles.map((w, k) => B.gone.includes(k) ? "" : `<button class="tile" data-k="${k}" ${B.built.includes(k) ? "disabled" : ""}>${esc(w)}</button>`).join("")
    + `<button class="opt go check" ${B.built.length ? "" : "disabled"}>${tl("Hotovo ✓", "Done ✓")}</button>`;
  $("bOpts").querySelectorAll(".tile").forEach(b => b.onclick = () => { if (B.answered) return; sfx("blip"); B.built.push(+b.dataset.k); drawBuild(); });
  $("bQ").querySelectorAll(".tile").forEach(b => b.onclick = () => { if (B.answered) return; B.built.splice(+b.dataset.j, 1); drawBuild(); });
  $("bOpts").querySelector(".check").onclick = () => {
    const s = cap(B.built.map(k => q.tiles[k]).join(" ")) + ".";
    answer(q.ok.some(o => normKey(o) === normKey(s)));
  };
}

function answer(ok, btn) {
  if (B.answered || B.done) return;
  B.answered = true;
  const q = B.q, d = B.def, sk = S.skill[q.topic] = S.skill[q.topic] || { r: 0, t: 0 };
  sk.t++;
  $("bOpts").querySelectorAll("button").forEach(b => { b.disabled = true; if (q.kind === "mc" && b.textContent === q.a) b.classList.add("right"); });
  if (ok) {
    sk.r++; B.combo++;
    const crit = B.combo >= 3; const dmg = crit ? 2 : 1;
    if (crit) B.combo = 0;
    B.hp -= dmg; B.shake = 0.35;
    if (d.rage && !B.raged && B.hp > 0 && B.hp <= d.hp / 2) { B.raged = true; B.atk += d.rage; B.rageMsg = d.enrage; } // a boss hits harder at half health
    sfx(crit ? "crit" : "hit");
    $("bNote").className = "good";
    $("bNote").innerHTML = `${crit ? `<b>${tl("Kritický zásah!", "Critical hit!")} ×2</b> · ` : "✓ "}${cz(esc(q.full))}`;
    if (B.rageMsg) { $("bNote").innerHTML += `<br><b>${B.rageMsg[0]}</b> <span class="bEn">${B.rageMsg[1]}</span>`; B.rageMsg = null; sfx("bad"); }
    speak(q.full);
  } else {
    if (btn) btn.classList.add("wrong");
    B.combo = 0; B.missed.push(q.rule);
    if (!d.practice) { S.hp -= B.atk; S.review[q.topic] = (S.review[q.topic] || 0) + 1; B.hurt = 0.4; }
    sfx("bad");
    $("bNote").className = "";
    $("bNote").innerHTML = `✗ ${d.practice ? "" : `<b>−${B.atk} ❤</b> · `}${tl("Správně", "Right answer")}: ${cz(esc(q.full))}<br>${q.rule}`;
    speak(q.full);
  }
  if (ok && d.bell && B.hp > 0) sfx("crystal");
  bBars(); save();
  if (B.hp <= 0) return bGo(NEXT, win);
  if (S.hp <= 0) return bGo(NEXT, lose);
  bGo(NEXT, nextQ);
}

function drinkPotion() {
  if (!B || B.done || !S.items.lektvar || S.hp >= S.maxHp) { if (B && S.hp >= S.maxHp) toast(t("❤ already full", "❤ už máš plno")); return; }
  S.items.lektvar--; S.hp = Math.min(S.maxHp, S.hp + POTION_HEAL);
  sfx("heal"); toast(`🧪 +${POTION_HEAL} ❤`);
  $("bNote").className = "good"; $("bNote").innerHTML = `🧪 ${tl("Lektvar", "Potion")}! +${POTION_HEAL} ❤ <span class="bEn">${t("(that used your turn)", "(stálo tě to tah)")}</span>`;
  bBars(); save();
  bGo(NEXT, nextQ);
}

function win() {
  const d = B.def; B.done = true; B.hp = 0;
  let html = `<div class="bCz">${tl("Vítězství!", "Victory!")}</div><div class="bEn">${esc(d.win[1])}</div><div class="bCz small">${esc(d.win[0])}</div>`;
  speak(d.win[0]);
  const lines = [];
  if (!d.practice) {
    const kc = d.kc[0] + (Math.random() * (d.kc[1] - d.kc[0] + 1) | 0);
    S.kc += kc; S.xp += d.xp; S.bxp += d.xp;
    lines.push(`💰 +${money(kc)}`, `⭐ +${d.xp} XP`);
    if (Math.random() < 0.3) { S.items.lektvar++; lines.push(tl("🧪 +1 lektvar", "🧪 +1 potion")); }
    while (S.bxp >= lvlNeed(S.lvl)) {
      S.bxp -= lvlNeed(S.lvl); S.lvl++; S.maxHp += 5; S.hp = S.maxHp;
      lines.push(`<b>${tl("Úroveň", "Level")} ${S.lvl}!</b> ${t("Level up", "Nová úroveň")}: ❤ max ${S.maxHp}`);
    }
  } else { S.xp += 3; lines.push("⭐ +3 XP"); }
  bumpStreak(); save();
  sfx("xp");
  html += `<div class="bLoot">${lines.map(l => `<div>${l}</div>`).join("")}</div>`;
  $("bQ").innerHTML = html; $("bNote").innerHTML = ""; $("bNote").className = "";
  bBars(); bGo(NEXT, () => endBattle("win"));
}
function lose() {
  B.done = true;
  const lost = Math.floor(S.kc * 0.25); S.kc -= lost;
  speak(X(tl("{Omdlel~Omdlela} jsi.", "You fainted.")));
  const tips = [...new Set(B.missed)].slice(-2).map(r => `<div class="bRule">${r}</div>`).join("");
  $("bQ").innerHTML = `<div class="bCz">${X(tl("{Omdlel~Omdlela} jsi…", "You fainted…"))}</div><div class="bEn">${X(t("You fainted.", "{Omdlel~Omdlela} jsi."))}${lost ? t(` You lost ${money(lost)}.`, X(` {Přišel~Přišla} jsi o ${money(lost)}.`)) : ""} ${t("Remember", "Pamatuj si")}:</div>${tips}`;
  $("bNote").innerHTML = ""; $("bNote").className = "";
  save(); bBars();
  bGo(NEXT, () => endBattle("lose"));
}
function flee() {
  if (!B || B.done) return;
  sfx("bump"); endBattle("flee");
}
function endBattle(res) {
  if (!B) return;
  const b = B; B = null;
  $("battle").classList.add("hidden");
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  hud(); save();
  b.onEnd && b.onEnd(res);
}
function battleKey(k) {
  if (!B) return false;
  if (k === "A") { const g = $("bOpts").querySelector(".opt.go:not(.check)"); if (g) g.click(); }
  return true;
}
/* hint scroll: takes two wrong options away (one if there are only three); in a build question, the spare word */
function useHint() {
  if (!B || B.done || !B.q || B.answered || B.hinted || !S.items.napoveda) return;
  const q = B.q; S.items.napoveda--; B.hinted = true; save(); sfx("crystal");
  if (q.kind === "mc") {
    const wrong = shuffle(q.o.filter(o => o !== q.a)).slice(0, q.o.length > 3 ? 2 : 1);
    $("bOpts").querySelectorAll(".opt").forEach(b => { if (wrong.includes(b.textContent)) { b.disabled = true; b.classList.add("gone"); } });
  } else {
    const need = q.ok[0].replace(/[.?!]$/, "").split(" "), left = [...q.tiles.keys()];
    for (const w of need) { const i = left.findIndex(k => normKey(q.tiles[k]) === normKey(w)); if (i >= 0) left.splice(i, 1); }
    B.gone = left; B.built = B.built.filter(k => !left.includes(k)); drawBuild();
  }
  $("bNote").className = "good"; $("bNote").innerHTML = "💡 " + t("Nápověda! <span class='bEn'>(your turn isn't used)</span>", "Hint! <span class='bEn'>(tah ti zůstává)</span>");
  bBars();
}
$("bHint").onclick = useHint;
$("bPotion").onclick = drinkPotion;
$("bNotes").onclick = () => { if (B) openNotes(B.q && B.q.topic || B.def.topic); };
$("bFlee").onclick = flee;
$("bSay").onclick = () => { if (!B || !B.q) return; if (B.answered) speak(B.q.full); else if (B.q.kind === "mc") speak(B.q.cz.replace("___", "…")); };

/* the scene: you, the monster, the place. A hit makes you lunge and the monster shake; a wrong answer pushes you back */
function bDraw(t) {
  if (!B) return;
  const x = $("bArt").getContext("2d"), dt = Math.min(.05, (t - (B.last || t)) / 1000); B.last = t;
  let mx = 0, hx = 0;
  if (B.shake > 0) { B.shake -= dt; mx = Math.sin(B.shake * 60) * 3; hx = Math.sin(Math.max(0, B.shake) / .35 * Math.PI) * 26; }
  if (B.hurt > 0) { mx = -Math.sin(Math.max(0, B.hurt) / .4 * Math.PI) * 14; hx = Math.sin(B.hurt * 50) * 3 - 4; }
  MONART.scene(x, { where: B.def.where || "forest", kind: B.kind, f: (t / 450 | 0) % 2, t: t / 1000, mx, hx, step: B.shake > 0 ? 1 : 0, blink: B.shake > 0 && (t / 60 | 0) % 2, hide: B.done && B.hp <= 0 });
  if (B.hurt > 0) { B.hurt -= dt; x.fillStyle = `rgba(215,20,26,${Math.max(0, B.hurt)})`; x.fillRect(0, 0, 240, 184); }
  requestAnimationFrame(bDraw);
}
