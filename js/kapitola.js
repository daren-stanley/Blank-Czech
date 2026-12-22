/* Vzpomínky – v2.5 Po Vánocích (after Christmas): two family quests with babička, the forester's warning,
   and the first boss, the Queen of the Wisps. The boss scenes are sealed in story/scenes2.dat. */
"use strict";

/* ---------- who speaks in the sealed scenes besides the village people ---------- */
const SPK = { kralovna: { name: tl("Královna bludiček", "Queen of the Wisps"), role: t("queen of the wisps · says ty", "královna bludiček"), mon: "kralovna" } };
const SCENE_SRC = { queen_pre: tl("Královna bludiček", "Queen of the Wisps"), queen_win: tl("Královna bludiček", "Queen of the Wisps") };

/* babička's role line changes once she has said ty */
Object.defineProperty(NPCS.babicka, "role", { enumerable: true, configurable: true,
  get() { return S && S.flags.ste_done ? t("family · she says ty", "rodina") : t("say vy until she says ty", "stará paní"); } });

const addTo = (flag, n) => { S.items[flag] = (S.items[flag] || 0) + n; };

/* ---------- Rodina: family words with babička ---------- */
function stepsRodina() {
  return [
    { s: "[Dobré ráno, Darene|Good morning, Daren|dobré=good (neuter) · ráno=morning (neuter) · Darene=Daren (vocative)]! [Klára {p?volal~volala} dnes ráno|Klára phoned this morning|{p?volal~volala}=phoned (volat, past, {p?he~she}) · dnes ráno=this morning]." },
    { s: "[Chce vědět, jak se máš|{p?He~She} wants to know how you are|chce={p?he~she} wants (chtít · {p?on~ona}) · vědět=to know · jak se máš=how you are (ty)]. [Je trochu nervózní|{p?He~She}'s a little nervous|je={p?he~she} is · trochu=a little · nervózní=nervous]." },
    { s: "[Pojď sem, Darene|Come here, Daren|pojď=come! (to ty)]. [Našla jsem staré fotky|I found some old photos|našla jsem=I found (najít, past, woman speaking) · staré=old (plural) · fotky=photos]." },
    { ask: "[Kdo je tohle malé děvče|Who is this little girl|kdo=who · je=is · tohle=this · malé=small (neuter) · děvče=girl (neuter)]?", o: [
      { t: "To je Anička, moje dcera.", ok: true },
      { t: "To je Anička, můj dcera.", react: "[Můj dcera|My (masculine) daughter]? [Dcera je holka|A daughter is a girl|holka=girl]…", rule: `${C("dcera")} ends in -a, so it's feminine: ${C("moje dcera")}. ${C("můj")} is for masculine words: ${C("můj táta")}.` },
      { t: "To je Anička, moje babička.", react: "[Babička|Grandma]? [Babička jsem já|I'm the grandma|jsem=am (být · já)]!", rule: `${C("babička")} = grandma. ${C("dcera")} = daughter: ${C("To je Anička, moje dcera.")}` }] },
    { s: "[Správně|Right|správně=correctly]! [Jsou jí čtyři roky|She's four years old|jsou=are · jí=to her (dative) · čtyři roky=four years (after 2, 3, 4: plural)]." },
    { ask: "[A {p?tenhle pán~tahle paní} vedle ní|And this {p?man~lady} beside her|a=and · {p?tenhle=this (masculine) · pán=man~tahle=this (feminine) · paní=lady} · vedle ní=beside her (vedle + genitive: ona → ní)]. [Kdo je to|Who is that]?", o: [
      { t: "To je Klára, {p?můj manžel~moje manželka}.", ok: true },
      { t: "To je Klára, {p?moje manžel~můj manželka}.", react: "[{p?Moje manžel~Můj manželka}|My {p?(feminine) husband~(masculine) wife}]? [Hm|Hm]…", rule: `{p?${C("manžel")} (husband) is masculine → ${C("můj manžel")}~${C("manželka")} (wife) ends in -a: feminine → ${C("moje manželka")}}.` },
      { t: "To je Klára, {p?moje manželka~můj manžel}.", react: "[{p?Manželka~Manžel}|{p?Wife~Husband}]? [Podívej se ještě jednou|Look again|podívej se=look! (ty) · ještě jednou=once more]!", rule: `${C("manžel")} = husband (masculine: ${C("můj manžel")}). ${C("manželka")} = wife (feminine: ${C("moje manželka")}).` }] },
    { s: "[Klára přijede brzy|Klára will arrive soon|přijede=will arrive (přijet · ona) · brzy=soon]." },
    { ask: "[Představ si, že jsem v kuchyni|Imagine that I'm in the kitchen|představ si=imagine! (ty) · že=that · jsem=I am · v kuchyni=in the kitchen]. [Jak mě zavoláš|How will you call me|jak=how · mě=me · zavoláš=you'll call (zavolat · ty)]?", o: [
      { t: "Babičko!", ok: true },
      { t: "Babička!", react: "[Hm|Hm]… [Neslyším tě|I can't hear you|neslyším=I can't hear (slyšet · já) · tě=you (ty, as the object)].", rule: `Calling someone takes the vocative: ${C("babička")} → ${C("babičko")} (-a → -o).` },
      { t: "Babičku!", react: "[Hm|Hm]… [Neslyším tě|I can't hear you].", rule: `${C("babičku")} is the object form (-a → -u). Calling her: ${C("babičko")} (-a → -o).` }] },
    { ask: "[Zítra upečeme cukroví a Klára přiveze dárky|Tomorrow we'll bake biscuits and Klára will bring presents|zítra=tomorrow · upečeme=we'll bake (upéct · my) · cukroví=biscuits · přiveze={p?he'll bring (přivézt · on)~she'll bring (přivézt · ona)} · dárky=presents (accusative plural)]!", o: [
      { t: "Promiň, nerozumím. Můžeš mluvit pomaleji?", ok: true },
      { t: "Promiňte, nerozumím. Můžete mluvit pomaleji?", react: "[Vy|You (formal)]? [Já jsem přece tvoje babička|I'm your grandma, after all|tvoje=your (ty) · přece=after all]!", rule: `Family gets <b>ty</b>: ${C("Promiň… Můžeš…")} The ${C("-te")} forms (${C("promiňte, můžete")}) are vy, for strangers.` },
      { t: "Ano, rozumím. Mluv rychleji!", react: "[Rychleji|Faster]? [Ha ha|Ha ha]!", rule: `${C("nerozumím")} = I don't understand; ${C("rozumím")} says the opposite. ${C("pomaleji")} = more slowly.` }] },
    { s: "[Výborně|Excellent]! [Jsi {šikovný~šikovná}|You're clever|jsi=you are (být · ty) · {šikovný~šikovná}=clever ({masculine~feminine})]." },
    { do: "rodDone" }
  ];
}

/* ---------- Tatínek: a bedtime run-through, babička playing Anička ---------- */
function stepsTatinek() {
  return [
    { s: "[Anička ti říká {tatínku~maminko}|Anička calls you {daddy~mummy}|ti=to you (dative) · říká=says (říkat · ona) · {tatínku=daddy (vocative of tatínek)~maminko=mummy (vocative of maminka)}]. [Zkusíme to|Let's try it|zkusíme=we'll try (zkusit · my) · to=it]." },
    { s: "[Já budu Anička a ty budeš {tatínek~maminka}|I'll be Anička and you'll be the {daddy~mummy}|budu=I'll be · budeš=you'll be (být, future)]. [Jsem malá a mám hlad|I'm little and I'm hungry|malá=small (feminine) · mám hlad=I have hunger]!" },
    { ask: "[{Tatínku~Maminko}, mám hlad|{Daddy~Mummy}, I'm hungry|{tatínku=daddy~maminko=mummy} (vocative) · mám hlad=I'm hungry (I have hunger)]!", o: [
      { t: "Máš hlad? Pojď sem!", ok: true },
      { t: "Máte hlad? Pojďte sem!", react: "[Máte|You have (formal)]? [Já jsem malá holka|I'm a little girl|malá=small (feminine) · holka=girl]!", rule: `To a child: <b>ty</b>. ${C("Máš hlad? Pojď sem!")} (${C("máte … pojďte")} is vy.)` },
      { t: "Mám hlad? Pojď sem!", react: "[Ty máš hlad|You're hungry]? [Já mám hlad|I'm the hungry one]!", rule: `${C("mám")} = I have. Asking her: ${C("máš")} = you have. ${C("Máš hlad?")} = Are you hungry?` }] },
    { ask: "[{Tatínku~Maminko}, koukej|{Daddy~Mummy}, look|koukej=look! (to ty)]! [Postavila jsem věž|I built a tower|postavila jsem=I built (postavit, past, girl speaking) · věž=tower (feminine)]!", o: [
      { t: "Šikulka!", ok: true },
      { t: "Šikula!", react: "[Já nejsem kluk|I'm not a boy|nejsem=I'm not · kluk=boy]!", rule: `${C("šikulka")} (-a, feminine) = clever girl. ${C("šikula")} is a clever boy. The ending shows who you mean.` },
      { t: "Dobrou noc!", react: "[Ještě ne|Not yet]! [Ještě nechci spát|I don't want to sleep yet|nechci=I don't want · spát=to sleep]!", rule: `${C("Dobrou noc")} is for bedtime. Praise for a girl who built a tower: ${C("Šikulka!")}` }] },
    { s: "[Večer řekni|In the evening, say|večer=in the evening · řekni=say! (to ty)]: [Pojď spinkat|Come to bed|pojď=come! · spinkat=to sleep (baby talk)]. [Dobře|Good]." },
    { ask: "[Dobrou noc, {tatínku~maminko}|Good night, {daddy~mummy}|dobrou noc=good night (accusative: dobrá noc → dobrou noc) · {tatínku=daddy~maminko=mummy} (vocative)]!", o: [
      { t: "Dobrou noc, Aničko!", ok: true },
      { t: "Dobrou noc, Anička!", react: "[Anička|Anička]? [Volej mě pořádně|Call me properly|volej=call! (ty) · mě=me · pořádně=properly]!", rule: `Calling someone takes the vocative: ${C("Anička")} → ${C("Aničko")}.` },
      { t: "Dobrou noc, Aničku!", react: "[Aničku|Anička (object form)]? [Volej mě pořádně|Call me properly]!", rule: `${C("Aničku")} is the object form. Calling her: ${C("Aničko")}.` }] },
    { ask: "[Mám tě ráda, {tatínku~maminko}|I love you, {daddy~mummy}|mám tě ráda=I love you (a girl or woman says ráda)]!", o: [
      { t: "Mám tě {rád~ráda}, Aničko.", ok: true },
      { t: "Mám tě {ráda~rád}, Aničko.", react: "[{Ráda~Rád}|(a {girl~boy} says that)]? [Ty jsi přece {tatínek~maminka}|You're the {daddy~mummy}, after all]!", rule: `A man says ${C("rád")}, a woman or a girl says ${C("ráda")}: ${C("Mám tě {rád~ráda}.")}` },
      { t: "Máš mě ráda, Aničko.", react: "[Já mám tebe ráda|I love you (said by a girl)|tebe=you (ty, as the object)]!", rule: `${C("Mám tě {rád~ráda}")} = I love you. ${C("Máš mě ráda")} = you love me.` }] },
    { s: "[Hotovo|Done|hotovo=finished]! [Jsi {výborný tatínek~výborná maminka}|You're an excellent {daddy~mummy}|jsi=you are · {výborný=excellent (masculine) · tatínek=daddy~výborná=excellent (feminine) · maminka=mummy}]." },
    { do: "tatDone" }
  ];
}
NPCS.babicka.quest = () => {
  if (!S.flags.ste_done) return null;
  if (!S.flags.rod_done) return stepsRodina();
  if (!S.flags.tat_done) return stepsTatinek();
  return null;
};
NPCS.babicka.againFn = () => S.flags.bossDone
  ? [["[Klára je skoro tady|Klára is almost here|je=is · skoro=almost · tady=here]!"], ["[Cesta je volná|The road is free|cesta=road · volná=free (feminine)]. [Jsem na tebe hrdá|I'm proud of you|jsem=I am · na tebe=of you · hrdá=proud (feminine, she's a woman)]."]]
  : S.flags.tat_done
    ? [["[Myslivec tě hledal|The forester was looking for you|hledal=looked for (hledat, past, he) · tě=you]. [Je u lesa|He's by the forest|je=he is · u lesa=by the forest (u + genitive)]."], ["[Klára přijede brzy|Klára will arrive soon]!"]]
    : [["[Dej si cukroví|Have some biscuits]!"], ["[Sedni si, Darene|Sit down, Daren]."]];

/* ---------- the forester and the bog ---------- */
const mysQuestBefore = NPCS.myslivec.quest;
NPCS.myslivec.quest = () => {
  if (!S.flags.ste_done || !S.flags.forestOpen || S.flags.bossDone) return mysQuestBefore();
  if (S.crystals < CH1) return stepsQueenNotYet();
  return S.flags.bossOpen ? stepsQueenAgain() : stepsQueenStart();
};
const mysAgainBefore = NPCS.myslivec.againFn;
NPCS.myslivec.againFn = () => S.flags.bossDone
  ? [["[Trní uschlo|The thorns withered|trní=thorns · uschlo=withered (uschnout, past, neuter)]!"], ["[Cesta do městečka je volná|The road to the market town is free|cesta=road · volná=free (feminine)]."]]
  : mysAgainBefore();

function stepsQueenNotYet() {
  return [
    { s: "[Dobrý den, Darene|Hello, Daren]. [Cesta do městečka je zavřená|The road to the market town is closed|cesta=road (feminine) · do městečka=to the little town · je zavřená=is closed (feminine, matches cesta)]." },
    { s: "[Nejdřív potřebujete vzpomínky|First you need your memories|nejdřív=first · potřebujete=you need (vy) · vzpomínky=memories (accusative plural)]. [Najděte všechny krystaly|Find all the crystals|najděte=find! (to vy) · všechny=all · krystaly=crystals]!" }
  ];
}
function stepsQueenStart() {
  return [
    { s: "[Dobrý den, Darene|Hello, Daren]. [Slyšel jsem o Štědrém dnu|I heard about Christmas Eve|slyšel jsem=I heard (slyšet, past, man speaking) · o Štědrém dnu=about Christmas Eve (o + locative)]." },
    { s: "[Cesta do městečka je zavřená|The road to the market town is closed|cesta=road · do městečka=to the little town · je zavřená=is closed (feminine)]. [Trní roste přes noc|Thorns grow overnight|trní=thorns · roste=grows (růst · ono) · přes noc=overnight (accusative)]." },
    { s: "[Je to práce Královny bludiček|It's the work of the Queen of the Wisps|je to=it is · práce=work (feminine) · královny=of the queen (genitive) · bludiček=of the wisps (genitive plural)]." },
    { ask: "[Půjdete tam|Will you go there|půjdete=you'll go (jít · vy, future) · tam=there]?", o: [
      { t: "Ano, půjdu.", ok: true },
      { t: "Ano, půjdete.", react: "[Já|Me]? [Já tam nejdu|I'm not going there|nejdu=I'm not going]!", rule: `-u = I (${C("půjdu")}), -ete = you, vy (${C("půjdete")}).` },
      { t: "Ano, půjdeš.", react: "[Já|Me]? [Ne|No], [vy|you]!", rule: `${C("půjdeš")} = you'll go (ty). About yourself: ${C("půjdu")}.` }] },
    { s: "[Královna sedí v bažině, u starého pařezu|The Queen sits in the bog, by an old stump|sedí=sits (sedět · ona) · v bažině=in the bog (locative) · u starého pařezu=by the old stump (u + genitive)]." },
    { s: "[Buďte {opatrný~opatrná}|Be careful|buďte=be! (to vy) · {opatrný~opatrná}=careful ({masculine~feminine})]. [Bludičky lžou|Wisps lie|lžou=they lie (lhát · oni)]!" },
    { do: "queenOpen" }
  ];
}
function stepsQueenAgain() {
  return [
    { s: "[Královna sedí v bažině|The Queen sits in the bog|sedí=sits (sedět · ona) · v bažině=in the bog]. [Buďte {opatrný~opatrná}|Be careful]!" }
  ];
}

/* ---------- actions ---------- */
ACT.rodDone = () => {
  S.flags.rod_done = true; S.xp += 25; S.kc += 25; addTo("napoveda", 1); save(); hud(); sfx("xp");
  setTimeout(() => toast(`👪 ${tl("Rodina", "Family")} ✓ · ⭐ +25 · 💰 +${money(25)} · 💡 +1`, 3600), 250);
};
ACT.tatDone = () => {
  S.flags.tat_done = true; S.xp += 30; S.kc += 30; addTo("lektvar", 1); addTo("napoveda", 1); bumpStreak(); save(); hud(); sfx("xp");
  setTimeout(() => toast(`🧸 ${X(tl("{Tatínek~Maminka}", "{Daddy~Mummy}"))} ✓ · ⭐ +30 · 💰 +${money(30)} · 🧪 +1 · 💡 +1`, 3800), 250);
};
ACT.queenOpen = () => {
  S.flags.bossOpen = true; save();
  setTimeout(() => toast(t("🔥 The Queen waits in the bog, west of the forest road", "🔥 Královna čeká v bažině, západně od lesní cesty"), 4200), 250);
};
ACT.queenWin = () => {
  S.flags.bossDone = true; S.xp += 40; addTo("lektvar", 2); addTo("napoveda", 2); bumpStreak(); save();
  loadMap(MAPS.forest); hud(); sfx("xp"); // the Queen is gone and the thorns on the south road have withered
  setTimeout(() => toast(tl("🔥 Královna", "🔥 The Queen") + " ✓ · ⭐ +40 · 🧪 +2 · 💡 +2", 4200), 300);
};

/* ---------- the boss ---------- */
async function bossFight(mo) {
  if (sceneRunning || W.paused) return;
  mo.moving = false;
  await runScene("queen_pre");
  W.paused = true;
  startBattle("kralovna", res => {
    if (res === "win") return runScene("queen_win");
    if (res === "lose") return wakeAtInn();
    W.paused = false; W.grace = 2; hud(); save(); // you ran away; she waits
  });
}
/* a road that leads to a part of the story that is not built yet */
function roadSoon(ex) {
  W.paused = true;
  showCard({ t: tl("Do polí", "To the fields"), sub: tl("Druhá část přijde brzy · Part 2 is coming", "Part 2 is coming · Druhá část přijde brzy"), ms: 3200 }).then(() => {
    const p = W.player; Object.assign(p, { y: ex.y - 2, py: (ex.y - 2) * T, dir: "up", moving: false }); S.y = p.y; S.dir = "up";
    save(); W.paused = false; W.grace = 1;
  });
}

/* ---------- quests page and word journal ---------- */
function afterXmasHtml(row) {
  const F = S.flags, road = F.bossDone ? t("The thorns have withered. The road south is open.", "Trní uschlo. Cesta na jih je volná.")
    : S.crystals < CH1 ? t("Recover all six memories first, then talk to the forester by the village road.", "Nejdřív získej všech šest vzpomínek, pak promluv s myslivcem u cesty.")
    : F.bossOpen ? t("Find the Queen of the Wisps in the bog, west of the forest road.", "Najdi Královnu bludiček v bažině, západně od lesní cesty.") : t("Talk to the forester by the village road.", "Promluv s myslivcem u cesty.");
  const list = [
    { ico: "👪", cz: tl("rodina", "family"), en: t("family", "rodina"), what: t("Talk to babička in the house", "Promluv s babičkou v domě"), flag: "rod_done" },
    { ico: "🧸", cz: tl("{tatínek~maminka}", "{daddy~mummy}"), en: t("{daddy~mummy}", "{tatínek~maminka}"), what: F.rod_done ? t("Practise a bedtime with babička", "Procvič si s babičkou dobrou noc") : t("Finish “rodina” first", "Nejdřív dokonči „family“"), flag: "tat_done" },
    { ico: "🔥", cz: tl("cesta do městečka", "the road to the market town"), en: t("the road to the market town", "cesta do městečka"), what: road, flag: "bossDone" }
  ];
  return `<div class="stat"><span>🎄 ${tl("Štědrý den", "Christmas Eve")}</span><b>${t("done", "hotovo")} ✓</b></div><div class="lbl">${t("Po Vánocích · after Christmas", "After Christmas · po Vánocích")}</div>${list.map(row).join("")}<div class="msg">${F.bossDone ? t("Chapter 1 is done. The road south through the forest leads to the market town.", "Kapitola 1 je hotová. Cesta lesem na jih vede do městečka.") : t("Veselé Vánoce! Klára is on {p?his~her} way.", "Merry Christmas! Klára je na cestě.")}</div>`;
}
function kapDict() {
  addDict([stepsRodina, stepsTatinek, NPCS.babicka.againFn].map(String).join("\n"), NPCS.babicka.name);
  addDict([stepsQueenNotYet, stepsQueenStart, stepsQueenAgain, NPCS.myslivec.againFn].map(String).join("\n"), NPCS.myslivec.name);
}
