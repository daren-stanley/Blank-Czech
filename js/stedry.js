/* Vzpomínky – v2.4 Štědrý den (Christmas Eve).
   Four errands (carp, salad things, biscuits, the tree), then the evening in the house.
   The errands are plain code here; the opening and the evening scene are sealed in story/scenes1.dat. */
"use strict";

/* ---------- progress ---------- */
const STE_TASKS = [
  { flag: "ste_kapr", ico: "🐟", cz: tl("kapr", "carp"), en: t("carp", "kapr"), what: t("Buy a live carp from the man on the green", "Kup živého kapra od pána na návsi") },
  { flag: "ste_salat", ico: "🥔", cz: tl("bramborový salát", "potato salad"), en: t("potato salad", "bramborový salát"), what: t("Ask the shop for mayonnaise, carrots and eggs", "V obchodě si řekni o majonézu, mrkev a vejce") },
  { flag: "ste_cukr", ico: "🍪", cz: tl("cukroví", "Christmas biscuits"), en: t("Christmas biscuits", "cukroví"), what: t("Fetch three tins from paní Horáková", "Vyzvedni tři plechovky u paní Horákové") },
  { flag: "ste_strom", ico: "🎄", cz: tl("stromek", "the tree"), en: t("the tree", "stromek"), what: t("Help Pepík carry it", "Pomoz ho nést (chlapec na návsi)") }
];
const steDoneN = () => STE_TASKS.filter(t => S.flags[t.flag]).length;
function steTask(flag, label, ico) {
  if (S.flags[flag]) return;
  S.flags[flag] = true; S.xp += 15; save(); hud(); sfx("xp");
  setTimeout(() => toast(`${ico} ${steDoneN()}/4 · ${label} · +15 ⭐`, 2800), 250);
}
function pay(n) { const p = Math.min(n, S.kc); S.kc -= p; save(); hud(); sfx("coin"); return p; }

/* ---------- people ---------- */
NPCS.kaprar = {
  name: "prodavač kaprů", role: "carp seller · say vy",
  look: { hair: "#6a4a2a", skin: "#ecbf98", shirt: "#4a6a4a", pants: "#3a3a4a", apron: true, hat: true, hatCol: "#b8403a", beard: true, beardCol: "#8a8a8a", boots: "#3a2a20" },
  first: [{ s: "[Veselé Vánoce|Merry Christmas|veselé=merry · Vánoce=Christmas (plural)]!" }],
  again: [["[Veselé Vánoce|Merry Christmas]!"], ["[Kapr je dobrý|The carp is good|kapr=carp · je=is · dobrý=good (masculine)]!"]]
};
NPCS.babicka = {
  name: "paní Nováková", role: "say vy until she says ty",
  look: { hair: "#e4e4e4", skin: "#eec4a0", shirt: "#8a4a6a", pants: "#4a3a4a", dress: "#8a4a6a", apron: true, scarf: true, boots: "#3a2a20" },
  first: [{ s: "[Dobrý večer, Darene|Good evening, Daren|Darene=Daren (vocative)]!" }, { s: "[Dej si cukroví|Have some biscuits|dej si=have! (dát si · ty) · cukroví=biscuits]!" }],
  again: [["[Dej si cukroví|Have some biscuits|dej si=have! (ty) · cukroví=biscuits]!"], ["[Veselé Vánoce, Darene|Merry Christmas, Daren]!"], ["[Sedni si, Darene|Sit down, Daren|sedni si=sit down! (ty)]."]]
};
NPCS.horakova.againFn = () => S.flags.ste_done
  ? [["[Veselé Vánoce, Darene|Merry Christmas, Daren|veselé=merry · Vánoce=Christmas (plural)]!"], ["[Děkuju za pomoc|Thank you for the help|děkuju=thank you · za pomoc=for the help (accusative)]!"]]
  : NPCS.horakova.again;

/* ---------- dialogue pieces ---------- */
const payAsk = () => ({ ask: "[Dobře|Good]. [Zaplatíte|Will you pay|zaplatíte=you'll pay (zaplatit · vy)]?", o: [
  { t: "Tady máte.", ok: true },
  { t: "Tady máš.", react: "[Vy mi tykáte|You're saying ty to me|tykat=to say ty to someone]?", rule: `A seller gets vy: ${C("Tady máte")} – here you are.` },
  { t: "Tady mám.", react: "[Co máte|What have you got]?", rule: `Handing something over: ${C("Tady máte")} – literally 'here you have'. ${C("mám")} is 'I have'.` }] });
const priceListen = n => {
  const line = priceLine(n), bad = [n + 10, n % 10 * 10 + (n / 10 | 0)].filter(x => x !== n && x < 100);
  return { listen: line, o: [{ t: money(n), ok: true }, ...bad.map(m => ({ t: money(m), react: line, rule: `${C(numWord(n))} = ${n}. (${m} ${t("is", "je")} ${C(numWord(m))}.)` }))] };
};
const list = items => items.map((x, i) => (i ? (i === items.length - 1 ? tl(" a ", " and ") : ", ") : "") + x).join("");

/* Paní Horáková: the start, the reminder, the finish */
function stepsCukr() {
  return [
    { ask: "[Chutná vám cukroví|Do you like Christmas biscuits|chutná=tastes good (chutnat · ono) · vám=to you (vy, dative) · cukroví=Christmas biscuits (neuter)]?", o: [
      { t: "Ano, je výborné.", ok: true },
      { t: "Ano, je výborný.", react: "[Výborný|Excellent (masculine)]? [Cukroví není on|Cukroví isn't a he|není=isn't · on=he]!", rule: `${C("cukroví")} is neuter, so the adjective ends in -é: ${C("výborné")}.` },
      { t: "Ano, je výborná.", react: "[Výborná|Excellent (feminine)]? [Cukroví není ona|Cukroví isn't a she|ona=she]!", rule: `-á is feminine. ${C("cukroví")} is neuter: ${C("výborné")}.` }] },
    { s: "[Upekla jsem ho včera|I baked it yesterday|upekla jsem=I baked (upéct, past, woman speaking) · ho=it · včera=yesterday]. [Potřebujeme tři plechovky cukroví|We need three tins of biscuits|potřebujeme=we need (potřebovat · my) · tři plechovky=three tins (after 2–4: plural) · cukroví=biscuits]." },
    { ask: "[Kolik plechovek vezmete|How many tins will you take|kolik=how many · plechovek=tins (genitive plural, after kolik) · vezmete=you'll take (vzít · vy)]?", o: [
      { t: "Vezmu tři plechovky.", ok: true },
      { t: "Vezmu tři plechovek.", react: "[Tři plechovek|Three tins (wrong)]? [Hm|Hm]…", rule: `After 2, 3, 4 the noun is a plain plural: ${C("tři plechovky")}. ${C("plechovek")} comes after 5 and up, or after ${C("kolik")}.` },
      { t: "Vezmu tři plechovku.", react: "[Plechovku|One tin (accusative)]? [Já chci tři|I want three|chci=I want · tři=three]!", rule: `${C("tři")} (three) needs a plural: ${C("plechovky")}. ${C("plechovku")} is one.` }] }
  ];
}
function stepsIntro() {
  return [
    { s: "[Dobrý den, Darene|Hello, Daren|Darene=Daren (vocative)]! [Dobře, že jste tady|It's good that you're here|dobře=good, well · že=that · jste=you are (být · vy) · tady=here]." },
    { s: "[Dnes je Štědrý den|Today is Christmas Eve|dnes=today · je=is · Štědrý den=Christmas Eve (literally: Generous Day)]! [Moje kamarádka, paní Nováková, přijede dnes večer|My friend, Mrs Nováková, arrives this evening|moje=my · kamarádka=friend (woman) · přijede=will arrive (přijet · ona) · dnes večer=this evening]." },
    { s: "[Chci připravit celý její dům|I want to get her whole house ready|chci=I want (chtít · já) · připravit=to prepare · celý=whole · její=her · dům=house]." },
    { ask: "[Pomůžete mi|Will you help me|pomůžete=you will help (pomoci · vy) · mi=me]?", o: [
      { t: "Ano, pomůžu.", ok: true },
      { t: "Ano, pomůžete.", react: "[Já|Me]? [Ptám se vás|I'm asking you|ptám se=I ask · vás=you (vy, as the object)]!", rule: `${C("pomůžu")} = I'll help (-u = I). ${C("pomůžete")} = you'll help (vy).` },
      { t: "Ano, pomůžeš.", react: "[Mně tykáte|You say ty to me|tykat=to say ty to someone]?", rule: `${C("pomůžeš")} = you'll help (ty): that's about someone else. About yourself: ${C("pomůžu")}.` }] },
    { s: "[Děkuju|Thank you]! [Potřebujeme čtyři věci|We need four things|potřebujeme=we need (potřebovat · my) · čtyři=four · věci=things (feminine plural)]: [kapra, bramborový salát, cukroví a stromek|a carp, potato salad, Christmas biscuits and a tree|kapra=carp (accusative of kapr, a living thing) · bramborový salát=potato salad · cukroví=biscuits · stromek=little tree]." },
    { s: "[Kapra prodává pán na návsi|The man on the green sells carp|prodává=sells (prodávat · on) · pán=man · na návsi=on the village green (na + locative: náves → návsi)]. [Věci na salát koupíte v obchodě|You'll buy the things for the salad in the shop|věci=things · na salát=for the salad · koupíte=you'll buy (koupit · vy) · v obchodě=in the shop (locative: obchod → obchodě)]. [Pepík má stromek|Pepík has the tree|má=has (mít · on)]." },
    { s: "[Cukroví vezmete tady|You'll take the biscuits from here|vezmete=you'll take (vzít · vy) · tady=here]." },
    ...stepsCukr(),
    { do: "steStart" },
    { s: "[Výborně|Excellent]! [Tady je padesát korun a klíč od domu|Here's fifty crowns and the key to the house|tady je=here is · padesát korun=fifty crowns (after 5 and up: genitive plural) · klíč=key · od domu=to the house (od + genitive: dům → domu)]. [Veselé Vánoce|Merry Christmas]!" }
  ];
}
function stepsRemind() {
  const need = [];
  if (!S.flags.ste_kapr) need.push("[kapra|a carp|kapra=carp (accusative of kapr, a living thing)]");
  if (!S.flags.ste_salat) need.push("[bramborový salát|potato salad|bramborový salát=potato salad (masculine, so the accusative looks the same)]");
  if (!S.flags.ste_strom) need.push("[stromek|a tree|stromek=little tree]");
  return [
    { s: "[Ještě potřebujeme|We still need|ještě=still · potřebujeme=we need (potřebovat · my)] " + list(need) + "." },
    { s: "[Kapra prodává pán na návsi|The man on the green sells carp]. [Věci na salát koupíte v obchodě|You'll buy the things for the salad in the shop]. [Stromek má Pepík|Pepík has the tree|stromek=tree · má=has]." }
  ];
}
function stepsFinal() {
  return [
    { s: "[Máme kapra, salát, cukroví i stromek|We have the carp, the salad, the biscuits and the tree|máme=we have (mít · my) · kapra=carp (accusative) · salát=salad · cukroví=biscuits · i=and also · stromek=tree]! [Výborně, Darene|Excellent, Daren]!" },
    { s: "[Slyšíte|Do you hear|slyšíte=you hear (slyšet · vy)]? [Autobus|A bus]! [Pojďte rychle do domu|Come quickly into the house|pojďte=come! (to vy) · rychle=quickly · do domu=into the house (do + genitive: dům → domu)]!" },
    { do: "steEvening" }
  ];
}
NPCS.horakova.quest = () => {
  if (!S.flags.talked_horakova || S.flags.ste_done || S.flags.ste_ready) return null;
  if (!S.flags.ste_start) return S.crystals >= 2 ? stepsIntro() : null;
  return steDoneN() >= 4 ? stepsFinal() : stepsRemind();
};

/* Pepík: the tree */
NPCS.pepik.quest = () => {
  if (!S.flags.ste_start || S.flags.ste_strom || !S.flags.talked_pepik) return null;
  return [
    { s: "[Ahoj, Darene|Hi, Daren|Darene=Daren (vocative)]! [Dnes je Štědrý den|Today is Christmas Eve|dnes=today · je=is · Štědrý den=Christmas Eve]!" },
    { s: "[Mám stromek|I've got a tree|mám=I have (mít · já) · stromek=little tree (masculine)]. [Je velký a těžký|It's big and heavy|je=it is · velký=big · těžký=heavy (both masculine, matching stromek)]." },
    { ask: "[Pomůžeš mi nést stromek|Will you help me carry the tree|pomůžeš=you'll help (pomoci · ty) · mi=me · nést=to carry · stromek=tree]?", o: [
      { t: "Ano, pomůžu.", ok: true },
      { t: "Ano, pomůžeš.", react: "[Já|Me]? [Ptám se tebe|I'm asking you|ptám se=I ask · tebe=you (ty, as the object)]!", rule: `${C("pomůžu")} = I'll help (-u = I). ${C("pomůžeš")} = you'll help (-eš = ty).` },
      { t: "Ano, pomůže.", react: "[Kdo|Who]? [Pepík|Pepík]?", rule: `${C("pomůže")} = he / she will help. About yourself: ${C("pomůžu")}.` }] },
    { ask: "[Já nesu spodek|I'm carrying the bottom|nesu=I carry (nést · já) · spodek=bottom]. [A kdo nese vršek|And who carries the top|kdo=who · nese=carries (nést · on) · vršek=top]?", o: [
      { t: "Já nesu vršek.", ok: true },
      { t: "Já neseš vršek.", react: "[Neseš|You carry]? [Já|Me]?", rule: `${C("nesu")} = I carry (-u = I). ${C("neseš")} = you carry (-š = ty).` },
      { t: "Já nese vršek.", react: "[Nese|He carries]? [Kdo|Who]?", rule: `${C("nese")} = he / she carries. About yourself: ${C("nesu")}.` }] },
    { ask: "[Rychle, Darene|Quick, Daren|rychle=quickly]! [Stromek je těžký|The tree is heavy|stromek=tree · je=is · těžký=heavy]!", o: [
      { t: "Počkej, Pepíku!", ok: true },
      { t: "Počkej, Pepík!", react: "[Pepík|Pepík (nominative)]? [Já jsem tady|I'm here|já=I · jsem=am · tady=here]!", rule: `Calling someone: ${C("Pepík")} → ${C("Pepíku")} (-ík + u, the vocative).` },
      { t: "Počkejte, Pepíku!", react: "[Počkejte|Wait (formal)]? [Já jsem dítě|I'm a child|dítě=child]!", rule: `A child gets <b>ty</b>: ${C("počkej")}. ${C("počkejte")} is vy.` }] },
    { s: "[Děkuju|Thanks]! [Postavíme ho k paní Novákové|We'll stand it up at Mrs Nováková's|postavíme=we'll stand (postavit · my) · ho=it · k=to, at (+ dative) · paní Novákové=Mrs Nováková (dative: -á → -é)]." },
    { do: "steStrom" }
  ];
};

/* Carp seller */
NPCS.kaprar.quest = () => {
  if (S.flags.ste_kapr) return null;
  return [
    { s: "[Dobrý den|Hello]! [Veselé Vánoce|Merry Christmas|veselé=merry · Vánoce=Christmas (plural)]!" },
    { ask: "[Co si přejete|What would you like|co=what · si přejete=you wish (přát si · vy)]?", o: [
      { t: "Chci živého kapra, prosím.", ok: true },
      { t: "Chci živý kapr, prosím.", react: "[Živý kapr|A live carp (nominative)]? [Co s ním|What about it|co=what · s ním=with it]?", rule: `A living thing you want takes -ého and a: ${C("chci živého kapra")}. The plain ${C("živý kapr")} is for ${C("to je živý kapr")}.` },
      { t: "Chci živou kapra, prosím.", react: "[Živou|Live (feminine)]? [Kapr není ona|A carp isn't a she|kapr=carp · není=isn't · ona=she]!", rule: `${C("kapr")} is masculine, so the adjective is too: ${C("živého kapra")}. -ou is for feminine words.` }] },
    priceListen(28),
    payAsk(),
    { s: "[Děkuju|Thank you]! [Tady je váš kapr|Here's your carp|tady je=here is · váš=your (formal) · kapr=carp]. [Veselé Vánoce|Merry Christmas]!" },
    { do: "steKapr" }
  ];
};

/* The shop: things for the potato salad */
function stepsSalat() {
  const ask = (q, hint, right, bad) => ({ ask: q + `  📝 ${hint}`, o: [{ t: right, ok: true }, ...bad] });
  return [
    { s: "[Dobrý den|Hello]! [Veselé Vánoce|Merry Christmas|veselé=merry · Vánoce=Christmas (plural)]! [Co potřebujete na salát|What do you need for the salad|co=what · potřebujete=you need (potřebovat · vy) · na salát=for the salad]?" },
    ask("[Co nejdřív|What first|co=what · nejdřív=first]?", "mayonnaise · majonéza", "Potřebuju majonézu.", [
      { t: "Potřebuju majonéza.", react: "[Majonéza|Mayonnaise (the plain form)]? [Co s ní|What about it|co=what · s ní=with it]?", rule: `A thing you need takes the accusative. Feminine -a → -u: ${C("majonéza")} → ${C("majonézu")}.` },
      { t: "Potřebuju majonézy.", react: "[Majonézy|Mayonnaises]? [Kolik|How many]?", rule: `${C("majonézy")} is the plural or genitive form. One jar, the accusative: ${C("majonézu")}.` }]),
    ask("[A dál|And then|a dál=and then]?", "carrot · mrkev", "Potřebuju mrkev.", [
      { t: "Potřebuju mrkvu.", react: "[Mrkvu|Carrot (with -u)]? [Mrkev|Carrot]!", rule: `${C("mrkev")} ends in a consonant and is feminine; its accusative doesn't change: ${C("potřebuju mrkev")}.` },
      { t: "Potřebuju mrkve.", react: "[Mrkve|Carrot's (genitive)]? [Hm|Hm]…", rule: `${C("mrkve")} is the genitive. What you need takes the accusative: ${C("mrkev")} (same as the plain form).` }]),
    ask("[A kolik vajec|And how many eggs|kolik=how many · vajec=eggs (genitive plural, after kolik)]?", "six eggs · šest vajec", "Potřebuju šest vajec.", [
      { t: "Potřebuju šest vejce.", react: "[Šest vejce|Six egg]? [Hm|Hm]…", rule: `After 5 and up the noun goes into the genitive plural: ${C("vejce")} → ${C("vajec")}.` },
      { t: "Potřebuju dvě vejce.", react: "[Dvě|Two]? [Já vidím šest na seznamu|I see six on the list|vidím=I see · šest=six · na seznamu=on the list]!", rule: `${C("dvě")} = two, ${C("šest")} = six. After ${C("dvě")} (2–4): ${C("vejce")}, after ${C("šest")}: ${C("vajec")}.` }]),
    priceListen(19),
    payAsk(),
    { s: "[Děkuju|Thank you]! [Veselé Vánoce|Merry Christmas]!" },
    { do: "steSalat" }
  ];
}
const shopQuestBefore = NPCS.prodavacka.quest;
NPCS.prodavacka.quest = () => (S.flags.ste_start && !S.flags.ste_salat && S.flags.shopOpen) ? stepsSalat() : shopQuestBefore();

/* ---------- actions ---------- */
ACT.steStart = () => {
  S.flags.ste_start = true; S.flags.houseOpen = true; S.kc += 50; S.flags.ste_cukr = true; S.xp += 15; save(); hud(); sfx("coin");
  setTimeout(() => toast(`💰 +${money(50)} · 🔑 ` + t("key", "klíč") + " · 🍪 1/4 · +15 ⭐", 3200), 250);
  D.after = () => { loadMap(MAPS.village); hud(); sfx("open"); setTimeout(() => toast(t("Snow! The carp man is on the green", "Sníh! Prodavač kaprů je na návsi"), 3000), 400); };
};
ACT.steKapr = () => { pay(28); steTask("ste_kapr", tl("kapr", "carp"), "🐟"); };
ACT.steSalat = () => { pay(19); steTask("ste_salat", tl("salát", "salad"), "🥔"); };
ACT.steStrom = () => steTask("ste_strom", tl("stromek", "tree"), "🎄");
ACT.steEvening = () => { S.flags.ste_ready = true; save(); D.after = () => runScene("evening", 0); };
ACT.steFinish = () => {
  S.flags.ste_done = true; S.xp += 60; S.kc += 40; S.items.lektvar = (S.items.lektvar || 0) + 2; bumpStreak(); save(); hud(); sfx("xp");
  setTimeout(() => toast(`🎄 ${tl("Štědrý den", "Christmas Eve")} ✓ · ⭐ +60 · 💰 +${money(40)} · 🧪 +2`, 4200), 300);
};
ACT.openingDone = () => { S.flags.tip = true; save(); setTimeout(() => toast(t("Walk up to someone and press A", "Přijdi k někomu a zmáčkni A"), 3500), 600); };
const enterHome = () => goMap("dum", 4, 7, "up");

/* ---------- title cards and the scene runner ---------- */
function showCard(c) {
  return new Promise(res => {
    const el = $("card");
    el.innerHTML = `<div class="cardBand"><div class="cardT">${esc(X(c.t))}</div><div class="cardS">${esc(X(c.sub || ""))}</div></div>`;
    const vr = $("viewWrap").getBoundingClientRect(); el.firstChild.style.top = (vr.top + vr.height / 2) + "px"; // over the map, not instead of it
    el.classList.remove("hidden"); el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
    if (c.t) speak(c.t.replace(/[✓]/g, "").trim());
    let done = false;
    const end = () => { if (done) return; done = true; el.classList.add("hidden"); el.classList.remove("show"); res(); };
    el.onclick = () => { if (Date.now() - t0 > 700) end(); };
    const t0 = Date.now(); setTimeout(end, c.ms || 2600);
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function hopTo(h) {
  W.fade = 1.6; await wait(300);
  S.x = h.x; S.y = h.y; S.dir = h.dir; loadMap(MAPS[h.map]); hud(); save(); W.paused = true; W.fade = 1.6; await wait(250);
}
const SCENE_BASE = { name: "", role: "", sticky: true, narrator: true, portrait: () => {} };
function setWho(id) {
  const d = D; if (!d) return;
  d.speaker = id;
  if (id === "narrator") d.who = { ...SCENE_BASE };
  else { const def = NPCS[id] || SPK[id]; d.who = { name: def.name, role: def.role, sticky: true, portrait: x => x.drawImage(def.mon ? monsterSprite(def.mon, false, 0) : charSprite(id, def.look, "down", false), 0, 0) }; }
  $("talk").classList.toggle("narr", id === "narrator");
  $("tName").textContent = d.who.name; $("tRole").textContent = d.who.role;
  drawPortrait(d.who.portrait); faceSpeaker(id);
}
function placeAct(a) {
  for (const p of a.place || []) { const n = W.npcs.find(q => q.id === p.id); if (n) { n.x = p.x; n.y = p.y; n.px = p.x * T; n.py = p.y * T; n.dir = p.dir; n.home = { x: p.x, y: p.y }; n.moving = false; } }
  if (a.hide) W.npcs = W.npcs.filter(n => !a.hide.includes(n.id));
  if (a.player) { const p = W.player; p.x = a.player.x; p.y = a.player.y; p.px = p.x * T; p.py = p.y * T; p.dir = a.player.dir; p.moving = false; S.x = p.x; S.y = p.y; S.dir = p.dir; }
}
async function runAct(a) {
  if (a.card) await showCard(a.card);
  if (a.hop) await hopTo(a.hop);
  else if (a.fade) { W.fade = 1.6; await wait(350); }
  placeAct(a);
  if (a.steps) await new Promise(r => startTalk({ ...SCENE_BASE }, a.steps, r));
  if (a.do) ACT[a.do]();
}
let sceneRunning = false;
async function runScene(name, from = 0) {
  if (sceneRunning) return; sceneRunning = true; W.paused = true; layout();
  try {
    const sc = (await loadSealed(sealedName("scenes1")))[name] || (await loadSealed(sealedName("scenes2")))[name];
    if (!sc._dict) { sc._dict = true; addDict(JSON.stringify(sc), SCENE_SRC[name] || tl("Štědrý den", "Christmas Eve")); }
    for (let k = 0; k < from; k++) placeAct(sc[k]); // a resumed scene: put people back where earlier acts left them
    for (let i = from; i < sc.length; i++) { S.scene = { name, i }; save(); await runAct(sc[i]); }
    S.scene = null; save();
  } catch (e) {
    console.error(e); S.scene = null; save();
    toast(t("The story needs a connection the first time. Reopen the game online.", "Příběh poprvé potřebuje internet. Otevři hru online."), 4000);
    if (name === "opening") S.flags.tip = true;
  }
  sceneRunning = false; W.paused = false; layout(); hud();
}

/* ---------- menu page and dictionary ---------- */
function questsHtml(back) {
  const row = q => `<div class="box bagRow"><span class="sIco">${q.ico}</span><span class="sTxt"><b>${X(q.cz)}</b> <small>· ${X(q.en)}</small><small class="sWhat">${X(q.what)}</small></span><span class="bagN">${S.flags[q.flag] ? "✓" : "–"}</span></div>`;
  let body;
  if (S.flags.ste_done) body = X(afterXmasHtml(row));
  else if (S.flags.ste_start) body = `<div class="stat"><span>🎄 ${t("Štědrý den · Christmas Eve", "Christmas Eve · Štědrý den")}</span><b>${steDoneN()}/4</b></div>${STE_TASKS.map(row).join("")}<div class="msg">${X(steDoneN() >= 4 ? t("All done. Go back to paní Horáková.", "Hotovo. Vrať se k paní Horákové.") : t("Paní Horáková is waiting by the green. Talk to anyone for a hint.", "Paní Horáková čeká u návsi."))}</div>`;
  else body = `<div class="msg">${X(S.crystals >= 2 ? t("Paní Horáková has something to ask you. Talk to her again.", "Paní Horáková tě chce o něco poprosit. Promluv s ní znovu.") : t("Find more memoria crystals and talk to people. Tasks will find you.", "Hledej krystaly vzpomínek a mluv s lidmi. Úkoly si tě najdou."))}</div>`;
  return `<div class="mTitle">${t("Úkoly · quests", "Quests · úkoly")}</div>${body}${back}`;
}
function steDict() {
  addDict([stepsIntro, stepsCukr, stepsRemind, stepsFinal, stepsSalat, NPCS.pepik.quest, NPCS.kaprar.quest].map(String).join("\n"), tl("Štědrý den", "Christmas Eve"));
}
