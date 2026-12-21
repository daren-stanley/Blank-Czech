/* Vzpomínky – village people. Fully fictional.
   Line markup: [Czech|English|word=meaning · word=meaning]  – each bracket is one fog chunk.
   Steps: {s: line} says a line; {ask: line, o: [...]} asks for a reply.
   A reply: {t: Czech text, ok: true} or {t, react: NPC's confused line, rule: one-line rule (HTML)}. */
"use strict";
const C = s => `<span class="cz">${s}</span>`;
const NPCS = {
  horakova: {
    name: "paní Horáková", role: "older neighbour · say vy",
    look: { hair: "#c8c8c8", skin: "#eec4a0", shirt: "#4a6a8a", pants: "#3a5a4a", dress: "#3a5a4a", scarf: true, hatCol: "#b8403a", boots: "#3a2a20" },
    first: [
      { ask: "[Dobrý den|Hello|dobrý=good · den=day]!", o: [
        { t: "Dobrý den!", ok: true },
        { t: "Ahoj!", react: "[Ahoj|Hi]? [My se známe|Do we know each other|my=we · se=each other · známe=know (znát · my)]?", rule: `She's older and a stranger → <b>vy</b>: ${C("Dobrý den")}. ${C("Ahoj")} is for friends and children.` },
        { t: "Na shledanou!", react: "[Už jdete|Leaving already|už=already · jdete=you go (jít · vy)]?", rule: `${C("Na shledanou")} is goodbye. Hello to a stranger: ${C("Dobrý den")}.` }] },
      { ask: "[Jak se máte|How are you|jak=how · se=yourself · máte=you have (mít · vy)]?", o: [
        { t: "Mám se dobře, děkuju. A vy?", ok: true },
        { t: "Mám se dobře. A ty?", react: "[A ty|And you (informal)]? [Hm|Hm]…", rule: `${C("ty")} is too familiar for an older stranger. Ask back with ${C("A vy?")}` },
        { t: "Jak se máš?", react: "[Ptám se vás|I'm asking you|ptám se=I ask · vás=you (vy, as the object)]!", rule: `She asked about <i>you</i>. Answer first: ${C("Mám se dobře")} – literally "I have myself well".` }] },
      { ask: "[Taky dobře|Also well|taky=also · dobře=well]. [Vy jste tady {nový~nová}|Are you new here|vy=you (formal) · jste=are (být · vy) · tady=here · {nový~nová}=new ({masculine~feminine})]?", o: [
        { t: "Ano, jsem {nový~nová}.", ok: true },
        { t: "Ano, jste {nový~nová}.", react: "[Já|Me]? [Ne, ne|No, no]. [Vy|You]!", rule: `${C("jsem")} = I am, ${C("jste")} = you are (vy). About yourself → ${C("jsem")}.` },
        { t: "Ano, je {nový~nová}.", react: "[Kdo|Who]?", rule: `${C("je")} = he / she is. About yourself → ${C("jsem")}.` }] },
      { ask: "[Jak se jmenujete|What's your name|jak=how · se=yourself · jmenujete=you are called (jmenovat se · vy)]?", o: [
        { t: "Jmenuju se Daren.", ok: true },
        { t: "Jmenujete se Daren.", react: "[Já|Me]? [Já jsem Horáková|I'm Mrs Horáková]!", rule: `${C("jmenuju")} = I'm called (-u = I). ${C("jmenujete")} = you're called (-te = vy).` },
        { t: "Jmenuješ se Daren.", react: "[Já|Me]? [Ne|No]…", rule: `${C("jmenuješ")} = you're called (-š = ty). About yourself: ${C("Jmenuju se…")}` }] },
      { s: "[Těší mě|Nice to meet you|těší=it pleases · mě=me], [Darene|Daren|Darene=Daren, when you speak to {him~her} (the vocative)]. [Já jsem paní Horáková|I'm Mrs Horáková|já=I · jsem=am (být · já) · paní=Mrs]." },
      { s: "[Vítejte|Welcome|vítejte=welcome (said to vy)]! [Na shledanou|Goodbye|na=until · shledanou=we see each other again]." }
    ],
    again: [["[Dobrý den|Hello], [Darene|Daren|Darene=Daren in the vocative]!"], ["[Hezký den|Have a nice day|hezký=nice (masculine) · den=day]!"]]
  },
  pepik: {
    name: "Pepík", role: "village boy · say ty",
    look: { hair: "#e0b050", skin: "#f4cfa8", shirt: "#d04a3a", pants: "#3a5aa0", kid: true },
    first: [
      { ask: "[Ahoj|Hi]! [Jak se jmenuješ|What's your name|jak=how · se=yourself · jmenuješ=you are called (jmenovat se · ty)]?", o: [
        { t: "Ahoj! Jmenuju se Daren.", ok: true },
        { t: "Dobrý den! Jmenuju se Daren.", react: "[Dobrý den|Hello (formal)]? [Já jsem jen Pepík|I'm just Pepík|jen=only, just]!", rule: `Children always get <b>ty</b>: ${C("Ahoj")}. ${C("Dobrý den")} to a child sounds stiff.` },
        { t: "Ahoj! Jmenuješ se Daren.", react: "[Ne|No]! [Já jsem Pepík|I'm Pepík]!", rule: `${C("jmenuju")} = I'm called. ${C("jmenuješ")} = you're called (-š = ty).` }] },
      { ask: "[Já jsem Pepík|I'm Pepík|já=I · jsem=am (být · já)]. [Máš míč|Have you got a ball|máš=you have (mít · ty) · míč=ball (masculine)]?", o: [
        { t: "Ne, nemám.", ok: true },
        { t: "Ne, nemáš.", react: "[Já|Me]? [Já mám míč|I've got a ball|mám=I have (mít · já)]!", rule: `${C("mám")} = I have, ${C("máš")} = you have. About yourself: ${C("nemám")} (ne + mám).` },
        { t: "Ne, nejsem.", react: "[Cože|What]?", rule: `${C("nejsem")} = I'm not (být). For 'have' use mít: ${C("nemám")}.` }] },
      { s: "[Já mám míč|I've got a ball|mám=I have (mít · já) · míč=ball]! [Ahoj|Bye]!" }
    ],
    again: [["[Ahoj|Hi], [Darene|Daren|Darene=Daren in the vocative]!"], ["[Hraješ fotbal|Do you play football|hraješ=you play (hrát · ty) · fotbal=football]?"], ["[Já mám míč|I've got a ball]!"]]
  },
  hostinsky: {
    name: "hostinský", role: "innkeeper · say vy",
    look: { hair: "#5a3a24", skin: "#e8b890", shirt: "#e8e4d8", pants: "#5a4030", apron: true, beard: "mo", beardCol: "#3a2414" },
    first: [
      { ask: "[Dobrý den|Hello]! [Máte hlad|Are you hungry|máte=you have (mít · vy) · hlad=hunger (masculine)]?", o: [
        { t: "Ano, mám hlad.", ok: true },
        { t: "Ano, máte hlad.", react: "[Já|Me]? [Ne|No], [vy|you]!", rule: `${C("mám")} = I have. Czech <i>has</i> hunger: ${C("Mám hlad")} = I'm hungry.` },
        { t: "Ano, jsem hlad.", react: "[Jste hlad|You are hunger]? [Ha ha|Ha ha]!", rule: `Hunger goes with mít, not být: ${C("Mám hlad")} – literally "I have hunger".` }] },
      { s: "[Bohužel je zavřeno|Sadly, we're closed|bohužel=unfortunately · je=is · zavřeno=closed]. [Otevíráme brzy|We open soon|otevíráme=we open (otevírat · my) · brzy=soon]!" },
      { s: "[Tady je hospoda U Lípy|This is the U Lípy inn|tady=here · je=is · hospoda=inn, pub · U Lípy=At the Linden]. [Na shledanou|Goodbye]!" }
    ],
    again: [["[Dobrý den|Hello]! [Otevíráme brzy|We open soon]."], ["[Máte žízeň|Are you thirsty|máte=you have (mít · vy) · žízeň=thirst (feminine)]? [Ještě je zavřeno|It's still closed|ještě=still]."]]
  },
  prodavacka: {
    name: "prodavačka", role: "shopkeeper · say vy",
    look: { hair: "#4a2a1a", skin: "#f0c8a0", shirt: "#e8c050", pants: "#3a5aa0", dress: "#3a5aa0", long: true },
    first: [
      { ask: "[Dobrý den|Hello]! [Co si přejete|What would you like|co=what · si přejete=you wish (přát si · vy)]?", o: [
        { t: "Chléb, prosím.", ok: true },
        { t: "Chléb, děkuju.", react: "[Děkuju|Thank you]? [Ještě nic nemáte|You haven't got anything yet|ještě=yet · nic=nothing · nemáte=you don't have (vy)]!", rule: `Asking for something → ${C("prosím")} (please). ${C("Děkuju")} comes once you have it.` },
        { t: "Ahoj, chléb!", react: "[Ahoj|Hi]?!", rule: `A shopkeeper gets <b>vy</b>: ${C("Dobrý den")}, and ask with ${C("prosím")}.` }] },
      { s: "[Bohužel|Unfortunately], [obchod je ještě zavřený|the shop is still closed|obchod=shop (masculine) · je=is · ještě=still · zavřený=closed (masculine, matches obchod)]. [Přijďte zítra|Come tomorrow|přijďte=come (to vy) · zítra=tomorrow]!" }
    ],
    again: [["[Dobrý den|Hello]! [Obchod je zavřený|The shop is closed]."], ["[Přijďte zítra|Come tomorrow]!"]]
  },
  karel: {
    name: "Karel", role: "trainer · says ty to you",
    look: { hair: "#1e1a1a", skin: "#e8bc94", shirt: "#3f8a4a", pants: "#3a3a4a" },
    first: [
      { ask: "[Ahoj|Hi]! [Já jsem Karel|I'm Karel]. [Kdo jsi ty|Who are you|kdo=who · jsi=are (být · ty) · ty=you]?", o: [
        { t: "Já jsem Daren.", ok: true },
        { t: "Ty jsi Daren.", react: "[Já|Me]? [Já jsem Karel|I'm Karel]!", rule: `${C("jsem")} = I am, ${C("jsi")} = you are (ty).` },
        { t: "Já je Daren.", react: "[Já je|I is]? [Ha|Ha]!", rule: `${C("je")} = he / she / it is. With já: ${C("jsem")}.` }] },
      { s: "[Tady je cvičiště|This is the training yard|tady=here · je=is · cvičiště=training yard]. [Tady trénujeme|We train here|trénujeme=we train (trénovat · my)]." },
      { ask: "[Jsi {silný~silná}|Are you strong|jsi=you are (být · ty) · {silný~silná}=strong ({masculine~feminine})]?", o: [
        { t: "Ano, jsem {silný~silná}!", ok: true },
        { t: "Ano, jsi {silný~silná}!", react: "[Já vím|I know|vím=I know (vědět · já)]. [A ty|And you]?", rule: `About yourself: ${C("jsem")}. ${C("jsi")} is 'you are'.` },
        { t: "Ano, jsem {silná~silný}!", react: "[{Silná~Silný}|Strong ({feminine~masculine})]? [Ty jsi {muž~žena}|You're a {man~woman}|{muž~žena}={man~woman}]!", rule: `Adjectives follow gender: a man is ${C("silný")} (-ý), a woman ${C("silná")} (-á).` }] },
      { s: "[Dobře|Good]! [Brzy budeme bojovat|Soon we'll fight|brzy=soon · budeme=we will (být · my, future) · bojovat=to fight]. [Ahoj|Bye]!" }
    ],
    again: [["[Ahoj|Hi], [Darene|Daren|Darene=Daren in the vocative]! [Brzy budeme trénovat|Soon we'll train]."], ["[Jsi {silný~silná}|Are you strong]? [Uvidíme|We'll see|uvidíme=we'll see (uvidět · my)]!"]]
  },
  rybar: {
    name: "rybář", role: "fisherman · say vy",
    look: { hair: "#b8b8b8", skin: "#e4b088", shirt: "#6a7a4a", pants: "#4a4a5a", hat: true, hatCol: "#7a7a3a", beard: "full", beardCol: "#d8d8d8" },
    first: [
      { s: "[Psst|Shh]! [Ryby spí|The fish are sleeping|ryby=fish (plural) · spí=sleep (spát · oni)]." },
      { ask: "[Rozumíte|Do you understand|rozumíte=you understand (rozumět · vy)]?", o: [
        { t: "Ano, rozumím.", ok: true },
        { t: "Ne, nerozumím.", ok: true },
        { t: "Ano, rozumíte.", react: "[Já rozumím|I understand]. [A vy|And you]?", rule: `-ím = I (${C("rozumím")}), -íte = you (vy). The same -m / -te pattern as mít.` }] },
      { s: "[Dobře|Good]. [Tady je klid|It's peaceful here|tady=here · je=is · klid=peace, calm]." }
    ],
    again: [["[Psst|Shh]! [Ryby spí|The fish are sleeping]."], ["[Ten rybník je starý|That pond is old|ten=that (masculine) · rybník=pond · starý=old (masculine)]."]]
  },
  myslivec: {
    name: "myslivec", role: "forester · say vy",
    look: { hair: "#6a4a2a", skin: "#e0b088", shirt: "#4a6a3a", pants: "#6a4a30", hat: true, hatCol: "#3a5a2a", feather: true, beard: "full", beardCol: "#6a4a2a" },
    first: [
      { s: "[Stůjte|Stop|stůjte=stop! (said to vy)]! [Les je nebezpečný|The forest is dangerous|les=forest (masculine) · je=is · nebezpečný=dangerous (masculine, matches les)]." },
      { s: "[V lese jsou příšery|There are monsters in the forest|v lese=in the forest (les → lese after v) · jsou=are (být · oni) · příšery=monsters]." },
      { ask: "[Máte meč|Have you got a sword|máte=you have (mít · vy) · meč=sword (masculine)]?", o: [
        { t: "Ne, nemám.", ok: true },
        { t: "Ne, nemáte.", react: "[Já mám nůž|I've got a knife|nůž=knife]. [A vy|And you]?", rule: `${C("nemám")} = I don't have. ${C("nemáte")} = you don't have (vy).` },
        { t: "Ne, nejsem.", react: "[Cože|What]?", rule: `${C("nejsem")} = I'm not (být). 'Have' is mít: ${C("nemám")}.` }] },
      { s: "[Tak tam nechoďte|Then don't go there|tak=so, then · tam=there · nechoďte=don't go (said to vy)]. [Ještě ne|Not yet|ještě=yet · ne=not]." }
    ],
    again: [["[Les je nebezpečný|The forest is dangerous]."], ["[Ještě ne|Not yet]!"]]
  },
  kocka: { name: "kočka", role: "the cat", animal: "kocka", first: [{ s: "[Mňau|Miaow]!" }], again: [["[Mňau|Miaow]…"]] },
  pes: { name: "pes", role: "the inn's dog", animal: "pes", first: [{ s: "[Haf haf|Woof woof|haf=woof – Czech dogs say haf]!" }], again: [["[Haf|Woof]!"]] }
};
const HERO = { hair: "#6a4228", skin: "#f0c8a0", shirt: "#3a6ab8", pants: "#33384a", boots: "#4a3020" };
const heroLook = () => S.names && S.names.hg === "f" ? Object.assign({}, HERO, { long: true }) : HERO;
/* English version: place names on the map */
const placeName = m => EN ? ({ village: "Lindley", forest: "The forest", hospoda: "The Linden Tree", dum: "Grandma's house" })[m.id] || m.name : m.name;

/* ---------- quests: dialogue that depends on progress ---------- */
const NO_THANKS = { t: "Ne, děkuju.", ok: true, then: [{ s: "[Dobře|OK]. [Na shledanou|Goodbye]!" }] };
NPCS.karel.quest = () => {
  if (!S.flags.talked_karel) return null;
  const again = !!S.flags.sword;
  return [{ ask: again ? "[Ahoj|Hi]! [Chceš zase trénovat|Do you want to train again|chceš=you want (chtít · ty) · zase=again · trénovat=to train]?"
                       : "[Ahoj, Darene|Hi, Daren]! [Chceš trénovat|Do you want to train|chceš=you want (chtít · ty) · trénovat=to train]?", o: [
    { t: "Ano, chci!", ok: true, then: [
      { s: "[Výborně|Excellent]! [Tady je panák|Here's the dummy|tady=here · je=is · panák=dummy (masculine)]. [Odpověz správně a udeříš|Answer correctly and you'll strike|odpověz=answer! (to ty) · správně=correctly · udeříš=you'll hit (udeřit · ty)]!" },
      { do: "train" }] },
    { t: "Ne, díky.", ok: true, then: [{ s: "[Tak příště|Next time, then|tak=so, then · příště=next time]!" }] },
    { t: "Ano, chceš!", react: "[Já|Me]? [Já už trénuju|I already train|už=already · trénuju=I train (trénovat · já)]! [A ty|And you]?",
      rule: `chtít is irregular: ${C("chci")} = I want, ${C("chceš")} = you want (ty).` }] }];
};
NPCS.myslivec.quest = () => {
  if (S.flags.forestOpen || !S.flags.sword) return null;
  return [
    { s: "[Stůjte|Stop|stůjte=stop! (said to vy)]! [Les je nebezpečný|The forest is dangerous|les=forest (masculine) · je=is · nebezpečný=dangerous (masculine, matches les)]." },
    { ask: "[Máte meč|Have you got a sword|máte=you have (mít · vy) · meč=sword (masculine)]?", o: [
      { t: "Ano, mám meč.", ok: true },
      { t: "Ano, máte meč.", react: "[Já ne|Not me]. [Vy|You]!", rule: `${C("mám")} = I have. ${C("máte")} = you have (vy).` },
      { t: "Ano, jsem meč.", react: "[Vy jste meč|You are a sword]? [Ha ha|Ha ha]!", rule: `'Have' is mít, not být: ${C("Mám meč")}.` }] },
    { s: "[Dřevěný meč|A wooden sword|dřevěný=wooden (masculine)]? [No dobře|Well, all right]. [Odklidím ten kmen|I'll move that log|odklidím=I'll clear away (odklidit · já) · ten=that (masculine) · kmen=log, trunk]." },
    { do: "openForest" },
    { s: "[Buďte {opatrný~opatrná}|Be careful|buďte=be! (said to vy) · {opatrný~opatrná}=careful ({masculine~feminine})]! [Příšery v lese mluví česky|The monsters in the forest speak Czech|příšery=monsters · v lese=in the forest · mluví=they speak (mluvit · oni) · česky=in Czech]." }
  ];
};
NPCS.myslivec.againFn = () => S.flags.forestOpen ? [
  ["[Bludičky jsou u bažiny|The wisps are by the bog|bludičky=will-o'-the-wisps · jsou=are (být · oni) · u bažiny=by the bog (u + genitive)]."],
  ["[Hejkal bydlí za potokem|The howler lives beyond the stream|bydlí=lives (bydlet · on) · za potokem=beyond the stream (za + instrumental)]."],
  ["[Skřítci jsou všude|Goblins are everywhere|skřítci=goblins (plural of skřítek) · všude=everywhere]!"]] : NPCS.myslivec.again;
NPCS.hostinsky.quest = () => {
  if (!S.flags.forestOpen) return null;
  if (S.flags.houbyQuest && !S.flags.houbyDone && S.items.houby >= 3) return [
    { ask: "[Dobrý den|Hello]! [Máte ty houby|Have you got the mushrooms|máte=you have (mít · vy) · ty=those (plural) · houby=mushrooms]?", o: [
      { t: "Ano, mám tři houby.", ok: true },
      { t: "Ano, mám tři houba.", react: "[Tři houba|Three mushroom]? [Hm|Hm]…", rule: `After 2, 3 and 4 the noun goes plural: ${C("tři houby")}.` },
      { t: "Ano, máte tři houby.", react: "[Já|Me]? [Ne|No], [vy|you]!", rule: `${C("mám")} = I have. ${C("máte")} = you have (vy).` }] },
    { s: "[Výborně|Excellent]! [Tady je třicet korun|Here are thirty crowns|tady=here · je=is · třicet=thirty · korun=crowns (after 5 and up: genitive plural)]." },
    { do: "houbyReward" },
    { s: "[Brzy otevřeme restauraci|We'll open the restaurant soon|brzy=soon · otevřeme=we'll open (otevřít · my) · restauraci=restaurant (accusative: restaurace → restauraci)]!" }];
  if (!S.flags.houbyQuest) return [
    { s: "[Dobrý den|Hello]! [Potřebuju tři houby|I need three mushrooms|potřebuju=I need (potřebovat · já) · tři=three · houby=mushrooms (after 2, 3, 4: plural)]." },
    { ask: "[Přinesete mi je z lesa|Will you bring them to me from the forest|přinesete=you'll bring (přinést · vy) · mi=to me · je=them · z lesa=from the forest]?", o: [
      { t: "Ano, přinesu.", ok: true },
      { t: "Ano, přinesete.", react: "[Já|Me]? [Ne|No], [vy|you]!", rule: `-u = I (${C("přinesu")}), -ete = you, vy (${C("přinesete")}).` },
      { t: "Ano, mám.", react: "[Už je máte|You've got them already]? [Kde|Where]?", rule: `He asked about the future. ${C("Přinesu")} = I'll bring (them).` }] },
    { s: "[Děkuju|Thank you]! [Houby rostou v lese|Mushrooms grow in the forest|houby=mushrooms · rostou=grow (růst · ony) · v lese=in the forest]." },
    { do: "houbyQuest" }];
  if (S.hp < S.maxHp) return [
    { ask: "[Jste {unavený~unavená}|Are you tired|jste=you are (být · vy) · {unavený~unavená}=tired ({masculine~feminine})]? [Pokoj stojí deset korun|A room costs ten crowns|pokoj=room (masculine) · stojí=costs (stát · on) · deset korun=ten crowns]." , o: [
      { t: "Ano, prosím.", ok: true, then: [{ do: "rest" }, { s: "[Dobrou noc|Good night|dobrou noc=good night (accusative: dobrá noc → dobrou noc)]!" }] },
      NO_THANKS,
      { t: "Ano, jsem {unavená~unavený}.", react: "[{Unavená~Unavený}|Tired ({feminine~masculine})]? [Hm|Hm]…", rule: `You're a {man~woman}: ${C("{unavený~unavená}")} ({-ý~-á}). ${C("{unavená~unavený}")} ({-á~-ý}) is for a {woman~man}.` }] }];
  if (S.flags.houbyQuest && !S.flags.houbyDone) return [
    { s: "[Máte už houby|Have you got the mushrooms yet|máte=you have (mít · vy) · už=already, yet · houby=mushrooms]? [Potřebuju tři|I need three]." }];
  return null;
};

/* actions run from dialogue steps ({do: name}) */
function giveSword() {
  const k = NPCS.karel;
  S.flags.sword = true; S.items.lektvar += 1; save(); hud();
  W.paused = true;
  startTalk({ name: k.name, role: k.role, id: "karel", portrait: x => x.drawImage(charSprite("karel", k.look, "down", false), 0, 0) }, [
    { s: "[Výborně|Excellent|výborně=excellent]! [Tady máš dřevěný meč|Here's a wooden sword|tady máš=here you go (to ty) · dřevěný=wooden (masculine, matches meč) · meč=sword]." },
    { s: "[A jeden lektvar|And one potion|jeden=one (masculine) · lektvar=potion (masculine)]. [Ukaž ten meč myslivci|Show the sword to the forester|ukaž=show! (to ty) · ten meč=the sword · myslivci=to the forester (dative)]." }
  ], () => { W.paused = false; setTimeout(() => { sfx("xp"); toast(tl("🗡 Dřevěný meč · 🧪 +1 lektvar", "🗡 Wooden sword · 🧪 +1 potion")); }, 200); });
}
const ACT = {
  train: () => { D.after = () => startBattle("panak", res => { W.paused = false; if (res === "win" && !S.flags.sword) giveSword(); }); },
  openForest: () => {
    S.flags.forestOpen = true; save();
    D.after = () => { loadMap(MAPS.village); hud(); sfx("open"); toast(t("The road to the forest is open ↓", "Cesta do lesa je volná ↓")); };
  },
  houbyQuest: () => { S.flags.houbyQuest = true; save(); },
  houbyReward: () => { S.flags.houbyDone = true; S.items.houby -= 3; S.kc += 30; S.xp += 20; save(); hud(); sfx("coin"); toast(`💰 +${money(30)} · ⭐ +20`); },
  rest: () => {
    const free = S.kc < 10; if (!free) S.kc -= 10;
    S.hp = S.maxHp; save(); hud(); sfx("heal");
    toast(free ? t("❤ Full · free tonight", "❤ Plno · dnes zdarma") : t("❤ Full · −10 Kč", "❤ Plno · −£10"));
  }
};
