/* Vzpomínky – v3.0 chapter 2, part 1: the market town. Errands, the café, the people, three lessons and their battle questions.
   The story scenes are sealed in story/scenes3.dat, the memories in story/ch2.dat. */
"use strict";
const CH1 = 6; // memories in chapter 1; the rest belong to chapter 2
const inTown = () => !!(W.map && ["mesto", "kavarna", "pole"].includes(W.map.id));
/* flags that follow from progress: what a recovered memory opens */
function syncTown() {
  const F = S.flags;
  for (const n of [7, 8, 9, 10, 11, 12]) if (S.crystals >= n) F["c" + n] = true;
  if (F.m_bread && F.m_toy && F.c8) F.m_fount = true;
  if (F.c9) F.m_ready = true;
}
function townRefresh() { syncTown(); if (inTown()) { save(); loadMap(MAPS[W.map.id]); hud(); } }

/* ---------- people ---------- */
Object.assign(NPCS, {
  klara: { get name() { return S && S.names ? S.names.p : "Klára"; }, role: t("say ty", "tady stačí you"),
    first: [{ s: "[Ahoj, Darene|Hi, Daren]!" }], again: [["[Jsem {p?rád~ráda}, že jsi tady|I'm glad you're here|jsem {p?rád~ráda}=I'm glad ({p?man~woman} speaking) · že=that · jsi=you are (ty)]."]] },
  anicka: { get name() { return S && S.names ? S.names.c : "Anička"; }, role: t("4 years old · say ty", "4 roky"),
    first: [{ s: "[{Tatínku~Maminko}|{Daddy~Mummy}]!" }],
    again: [["[Honem, {tatínku~maminko}|Hurry up, {Daddy~Mummy}|honem=quick, hurry · {tatínku=daddy~maminko=mummy} (vocative)]!"], ["[Koukej, holub|Look, a pigeon|koukej=look! (to ty) · holub=pigeon (masculine)]!"], ["[Proč je kašna mokrá|Why is the fountain wet|proč=why · kašna=fountain · mokrá=wet (feminine)]?"]] },
  straznik: { name: "strážník", role: "policeman · say vy",
    first: [{ s: "[Dobrý den|Hello]! [Hezký den|Have a nice day]!" }],
    again: [["[Náměstí je krásné|The square is beautiful|náměstí=square (neuter) · je=is · krásné=beautiful (neuter, matches náměstí)]."], ["[Pozor v parku|Careful in the park|pozor=careful · v parku=in the park (locative)]! [Rarášek se pořád ptá|The imp keeps asking questions|rarášek=dust imp · pořád=all the time · se ptá=asks (ptát se · on)]."], ["[Meluzína bydlí ve větru|The wind lady lives in the wind|meluzína=wind spirit (feminine) · bydlí=lives · ve větru=in the wind (locative: vítr → větru)]."]] },
  pekarka: { name: "pekařka", role: "baker · say vy",
    first: [{ s: "[Dobrý den|Hello]! [Chléb je ještě teplý|The bread is still warm|chléb=bread (masculine) · ještě=still · teplý=warm (masculine, matches chléb)]." }],
    again: [["[Chléb je ještě teplý|The bread is still warm|chléb=bread (masculine) · ještě=still · teplý=warm (masculine, matches chléb)]."], ["[Můj syn už je zdravý|My son is well again|můj=my · syn=son · už=already · zdravý=healthy (masculine)]. [Děkuju za pomoc|Thank you for the help]!"]] },
  hrackar: { name: "hračkář", role: "toy maker · say vy",
    first: [{ s: "[Dobrý den|Hello]! [Dřevěné hračky|Wooden toys|dřevěné=wooden (plural) · hračky=toys (feminine plural)]!" }],
    again: [["[Dřevěné hračky|Wooden toys|dřevěné=wooden (plural) · hračky=toys (feminine plural)]!"], ["[Všechno dělám ručně|I make everything by hand|všechno=everything · dělám=I make (dělat · já) · ručně=by hand]."]] },
  servirka: { name: "servírka", role: "waitress · say vy",
    first: [{ s: "[Dobrý den|Hello]!" }], again: [["[Na shledanou|Goodbye]!"]] },
  starostka: { name: "starostka", role: "mayor · say vy", first: [{ s: "[Dobrý den|Hello]!" }], again: [["[Dobrý den|Hello]!"]] },
  lekarnik: { name: "lékárník", role: "pharmacist · say vy", first: [{ s: "[Dobrý den|Hello]!" }], again: [["[Dobrý den|Hello]!"]] },
  ucitelka: { name: "učitelka", role: "teacher · say vy", first: [{ s: "[Dobrý den|Hello]!" }], again: [["[Dobrý den|Hello]!"]] },
  holub: { name: "holub", role: "the town pigeon", animal: "holub", first: [{ s: "[Vrkú|Coo|vrkú=coo – Czech pigeons roll their r's]!" }], again: [["[Vrkú, vrkú|Coo, coo]."]] }
});

/* ---------- the policeman: asking the way ---------- */
NPCS.straznik.quest = () => {
  if (!S.flags.m_arrive || S.flags.m_way) return null;
  return [
    { ask: "[Dobrý den|Hello]! [Hledáte něco|Are you looking for something|hledáte=you're looking for (hledat · vy) · něco=something]?", o: [
      { t: "Promiňte, kde je kavárna?", ok: true },
      { t: "Promiň, kde je kavárna?", react: "[Promiň|Sorry (informal)]? [Já jsem strážník|I'm a policeman|strážník=policeman]!", rule: `A policeman gets <b>vy</b>: ${C("promiňte")}. ${C("promiň")} is for people you call ty.` },
      { t: "Promiňte, kam je kavárna?", react: "[Kam|Where to]? [Kavárna nikam nejde|The café isn't going anywhere|nikam=nowhere (movement) · nejde=isn't going]!", rule: `${C("kde")} = where something <i>is</i>. ${C("kam")} = where you're <i>going</i>. The café stands still: ${C("Kde je kavárna?")}` }] },
    { s: "[Jděte rovně ke kašně|Go straight on to the fountain|jděte=go! (to vy) · rovně=straight on · ke kašně=to the fountain (k + dative: kašna → kašně)]. [Potom jděte doprava|Then go right|potom=then · doprava=to the right]." },
    { s: "[Kavárna je vedle pošty|The café is next to the post office|kavárna=café · vedle pošty=next to the post office (vedle + genitive: pošta → pošty)]." },
    { ask: "[Tak kudy půjdete|So which way will you go|tak=so · kudy=which way · půjdete=you'll go (jít · vy, future)]?", o: [
      { t: "Rovně a potom doprava.", ok: true },
      { t: "Rovně a potom doleva.", react: "[Doleva je pekárna|To the left is the bakery|doleva=to the left · pekárna=bakery]!", rule: `${C("doprava")} = to the right, ${C("doleva")} = to the left.` },
      { t: "Rovně a potom vpravo.", react: "[Skoro|Almost]!", rule: `Moving → ${C("doprava")} (to the right). ${C("vpravo")} = on the right, for where something is.` }] },
    { s: "[Správně|Right|správně=correctly]! [Hezký den|Have a nice day]!" },
    { do: "mWay" }];
};

/* ---------- the café ---------- */
NPCS.klara.quest = () => {
  const F = S.flags;
  if (F.m_ani) return null;
  if (F.m_ready) return [{ s: "[Darene, pojď sem|Daren, come here|pojď=come! (to ty) · sem=here (movement)]." }, { do: "mSquareScene" }];
  if (!F.m_cafe) return [{ s: "[Tady jsi|There you are|tady=here · jsi=you are (být · ty)]! [Sedni si|Sit down|sedni si=sit down! (to ty)]." }, { do: "mCafeScene" }];
  if (!F.m_toy || !F.m_bread) return [{ s: "[Pekařka potřebuje pomoc|The baker needs help|pekařka=baker (woman) · potřebuje=needs (potřebovat · ona) · pomoc=help]. [A hračkář má krásné věci|And the toy maker has beautiful things|hračkář=toy maker · má=has · krásné věci=beautiful things (accusative plural)]." }, { s: "[Já počkám tady|I'll wait here|já=I · počkám=I'll wait (počkat · já) · tady=here]." }];
  return [{ s: "[Něco svítí u kašny|Something is glowing by the fountain|něco=something · svítí=shines (svítit · ono) · u kašny=by the fountain (u + genitive: kašna → kašny)]. [Vidíš to|Can you see it|vidíš=you see (vidět · ty) · to=it]?" }];
};
NPCS.klara.againFn = () => [["[Jak se řekne česky „home“|How do you say “home” in Czech|jak se řekne=how do you say · česky=in Czech]? [Doma|At home]. [Nebo domů|Or (going) home|nebo=or · domů=home, for movement]."], ["[Je tady zima|It's cold here|je=it is · tady=here · zima=cold; winter]. [Ale hezky|But nice|ale=but · hezky=nice (adverb)]."]];

const CAFE = [["kávu a dort", "káva a dort", "coffee and cake", "káva", "kávu"], ["čaj a bábovku", "čaj a bábovka", "tea and a marble cake", "bábovka", "bábovku"], ["kakao a buchtu", "kakao a buchta", "cocoa and a sweet bun", "buchta", "buchtu"]];
NPCS.servirka.quest = () => {
  const [acc, nom, en, w, wa] = pick(CAFE);
  return [{ ask: `[Dobrý den|Hello]! [Co si dáte|What will you have|co=what · si dáte=you'll have (dát si · vy)]?  📝 ${t(en, nom)} · ${money(15)}`, o: [
    { t: `Dám si ${acc}.`, ok: true, then: [{ s: "[Hned to bude|It'll be right with you|hned=right away · to bude=it will be]." }, { do: "mCoffee" }] },
    { t: "Nic, děkuju.", ok: true, then: [{ s: "[Na shledanou|Goodbye]!" }] },
    { t: `Dám si ${nom}.`, react: "[Prosím|Pardon]?", rule: `What you order goes in the accusative, feminine -a → -u: ${C(w)} → ${C(wa)}.` }] }];
};

/* ---------- the baker: three loaves to carry ---------- */
const ROUND = ["radnice", "lekarna", "skola"], roundDone = () => ROUND.filter(k => S.flags["m_d_" + k]).length;
NPCS.pekarka.quest = () => {
  const F = S.flags;
  if (!F.m_cafe || F.m_bread) return null;
  if (!F.m_job) return [
    { s: "[Dobrý den|Hello]! [Potřebuju pomoc|I need help|potřebuju=I need (potřebovat · já) · pomoc=help (feminine; the accusative looks the same)]. [Můj syn je nemocný|My son is ill|můj=my (masculine) · syn=son · nemocný=ill (masculine)]." },
    { ask: "[Lidé čekají na chléb|People are waiting for their bread|lidé=people · čekají na=they wait for (čekat na + accusative) · chléb=bread]. [Roznesete ho|Will you take it round|roznesete=you'll take round (roznést · vy) · ho=it (chléb is masculine)]?", o: [
      { t: "Ano, roznesu ho.", ok: true },
      { t: "Ano, roznesu ji.", react: "[Ji|Her]? [Chléb není ona|Bread isn't a she|není=isn't · ona=she]!", rule: `${C("chléb")} is masculine, so 'it' as an object is ${C("ho")}. ${C("ji")} is for feminine things.` },
      { t: "Ano, roznesete ho.", react: "[Já|Me]? [Já peču|I'm baking|peču=I bake (péct · já)]!", rule: `-u = I (${C("roznesu")}), -ete = you, vy (${C("roznesete")}).` }] },
    { s: "[Děkuju|Thank you]! [Jeden chléb na radnici, jeden do lékárny a jeden do školy|One loaf to the town hall, one to the pharmacy and one to the school|na radnici=to the town hall (na + accusative) · do lékárny=to the pharmacy (do + genitive: lékárna → lékárny) · do školy=to the school (škola → školy)]." },
    { ask: "[Kam jdete nejdřív|Where are you going first|kam=where to · jdete=you go (jít · vy) · nejdřív=first]?", o: [
      { t: "Nejdřív do školy.", ok: true },
      { t: "Nejdřív ve škole.", react: "[Už tam jste|You're there already|už=already · tam=there · jste=you are (vy)]?", rule: `${C("ve škole")} = at school (kde?). Going there: ${C("do školy")} (kam?).` },
      { t: "Nejdřív do škola.", react: "[Do škola|To school (no ending)]? [Hm|Hm]…", rule: `${C("do")} takes the genitive, feminine -a → -y: ${C("do školy")}.` }] },
    { s: "[Šťastnou cestu|Have a good trip|šťastnou=happy (accusative) · cestu=journey (accusative: cesta → cestu)]!" },
    { do: "mJob" }];
  if (roundDone() < 3) return [{ s: `[Ještě ne|Not yet|ještě=yet · ne=not]! ${ROUND.filter(k => !F["m_d_" + k]).map(k => ({ radnice: "[Ještě na radnici|Still to the town hall|ještě=still · na radnici=to the town hall (na + accusative)].", lekarna: "[Ještě do lékárny|Still to the pharmacy|ještě=still · do lékárny=to the pharmacy (do + genitive)].", skola: "[Ještě do školy|Still to the school|ještě=still · do školy=to the school (do + genitive)]." })[k]).join(" ")}` }];
  return [
    { ask: "[Už jste zpátky|You're back already|už=already · jste=you are (vy) · zpátky=back]! [Kde jste {byl~byla}|Where have you been|kde=where · jste {byl~byla}=you were (být, past, vy to one {man~woman})]?", o: [
      { t: "{Byl~Byla} jsem na radnici, v lékárně a ve škole.", ok: true },
      { t: "{Byl~Byla} jsem na radnici, do lékárny a do školy.", react: "[Do lékárny|To the pharmacy]? [Teď|Now]?", rule: `${C("být")} says where you are or were (kde?): ${C("v lékárně, ve škole")}. ${C("do lékárny")} needs a verb of going.` },
      { t: "{Byl~Byla} jsem na radnice, v lékárna a ve škola.", react: "[Hm|Hm]…", rule: `After ${C("v")} and ${C("na")} the noun changes (the locative): ${C("na radnici, v lékárně, ve škole")}.` }] },
    { s: "[Výborně|Excellent]! [Tady je čtyřicet korun a koláč|Here are forty crowns and a pastry|tady je=here is · čtyřicet=forty · korun=crowns (genitive plural) · koláč=round pastry (masculine)]." },
    { s: "[A tohle bylo v mouce|And this was in the flour|tohle=this · bylo=was (být, past, neuter) · v mouce=in the flour (locative: mouka → mouce)]. [Svítí to|It's glowing|svítí=it shines · to=it]!" },
    { do: "mBread" }];
};
/* who opens each door, and what they ask */
const DOORS = {
  radnice: ["starostka", () => [
    { ask: "[Dobrý den|Hello]! [Vás neznám|I don't know you|vás=you (vy, as the object) · neznám=I don't know (znát · já)]. [Odkud jste|Where are you from|odkud=where from · jste=are you (být · vy)]?", o: [
      { t: "Jsem z Lhoty.", ok: true },
      { t: "Jsem do Lhoty.", react: "[Do Lhoty|To Lhota]? [Tam teď jdete|Are you going there now|tam=there · teď=now · jdete=you go]?", rule: `odkud? → ${C("z")} + genitive: ${C("z Lhoty")}. ${C("do Lhoty")} is where you're going.` },
      { t: "Jsem ve Lhotě.", react: "[Ne|No]! [Teď jste ve městě|Now you're in town|teď=now · ve městě=in town (locative: město → městě)]!", rule: `${C("ve Lhotě")} = in Lhota, right now. Where you're from: ${C("z Lhoty")}.` }] },
    { s: "[Lhota je krásná vesnice|Lhota is a beautiful village|krásná=beautiful (feminine) · vesnice=village (feminine)]. [Děkuju za chléb|Thank you for the bread|za chléb=for the bread (za + accusative)]!" }, { do: "mDoor" }]],
  lekarna: ["lekarnik", () => [
    { ask: "[Dobrý den|Hello]! [Co nesete|What are you carrying|co=what · nesete=you carry (nést · vy)]?", o: [
      { t: "Nesu chléb z pekárny.", ok: true },
      { t: "Nesu chléb do pekárny.", react: "[Pekárna je tam|The bakery is over there|tam=there]!", rule: `${C("z pekárny")} = from the bakery. ${C("do pekárny")} = to the bakery. Both take the genitive: ${C("pekárna → pekárny")}.` },
      { t: "Nesu chléb z pekárna.", react: "[Hm|Hm]…", rule: `${C("z")} (from) takes the genitive, -a → -y: ${C("z pekárny")}.` }] },
    { s: "[Výborně|Excellent]! [Chléb je nejlepší lék|Bread is the best medicine|nejlepší=best · lék=medicine (masculine)]. [Děkuju|Thank you]!" }, { do: "mDoor" }]],
  skola: ["ucitelka", () => [
    { s: "[Dobrý den|Hello]! [Děti mají prázdniny|The children are on holiday|děti=children · mají=have (mít · oni) · prázdniny=school holidays]. [Ale já mám hlad|But I'm hungry|ale=but · já=I · mám hlad=I'm hungry (I have hunger)]!" },
    { ask: "[Kam jdete potom|Where are you going afterwards|kam=where to · jdete=you go (jít · vy) · potom=then, afterwards]?", o: [
      { t: "Jdu do kavárny.", ok: true },
      { t: "Jdu v kavárně.", react: "[V kavárně|In the café]? [Kde teda jste|So where are you|teda=then · jste=are you]?", rule: `${C("jdu")} is movement, so kam? → ${C("do kavárny")}. ${C("v kavárně")} goes with být: ${C("Jsem v kavárně.")}` },
      { t: "Jdu do kavárna.", react: "[Pozor na koncovku|Mind the ending|pozor na=mind (+ accusative) · koncovku=ending (accusative)]!", rule: `${C("do")} + genitive, -a → -y: ${C("do kavárny")}.` }] },
    { s: "[Správně|Right]! [Děkuju za chléb|Thank you for the bread|za chléb=for the bread (za + accusative)]!" }, { do: "mDoor" }]]
};
let doorNow = null;
/* a knock on a door in the town; true if somebody answers */
function townDoor(b) {
  if (b.id === "kavarna" && S.flags.m_way) { sfx("open"); goMap("kavarna", 4, 7, "up"); return true; }
  if (!DOORS[b.id] || !S.flags.m_job || S.flags["m_d_" + b.id]) return false;
  const [id, steps] = DOORS[b.id], n = NPCS[id]; doorNow = b.id; W.paused = true; sfx("open");
  startTalk({ name: n.name, role: n.role, id }, steps(), () => { W.paused = false; });
  return true;
}

/* ---------- the toy maker ---------- */
NPCS.hrackar.quest = () => {
  if (!S.flags.m_cafe || S.flags.m_toy) return null;
  return [
    { s: "[Dobrý den|Hello]! [Dřevěné hračky|Wooden toys|dřevěné=wooden (plural) · hračky=toys (feminine plural)]!" },
    { ask: "[Pro koho to bude|Who will it be for|pro koho=for whom (pro + accusative: kdo → koho) · to bude=it will be]?", o: [
      { t: "Pro dceru.", ok: true },
      { t: "Pro dcera.", react: "[Hm|Hm]…", rule: `${C("pro")} (for) takes the accusative, -a → -u: ${C("pro dceru")}.` },
      { t: "Pro dcery.", react: "[Dcery|Daughters]? [Kolik jich máte|How many have you got|kolik=how many · jich=of them · máte=you have]?", rule: `${C("dcery")} is the plural. One daughter: ${C("pro dceru")}.` }] },
    { ask: "[Mám koníka, medvěda a vlak|I've got a little horse, a bear and a train|koníka=little horse (accusative of koník, treated as living) · medvěda=bear (accusative of medvěd) · vlak=train (a thing: no change)]. [Co má ráda|What does she like|co=what · má ráda=she likes (she has … gladly)]?", o: [
      { t: "Má ráda koně.", ok: true },
      { t: "Má rád koně.", react: "[Rád|(a boy)]? [Vaše dcera|Your daughter|vaše=your (vy)]?", rule: `${C("rád")} for him, ${C("ráda")} for her: ${C("Má ráda koně")} – she likes horses.` },
      { t: "Mám {rád~ráda} koně.", react: "[Vy|You]? [A dcera|And your daughter]?", rule: `${C("mám")} = I have, ${C("má")} = she has. About her: ${C("Má ráda koně.")}` }] },
    { s: "You didn't have to think. You don't know how you know." },
    { ask: "[Chcete toho velkého, nebo toho malého|Do you want the big one or the small one|chcete=you want (chtít · vy) · toho velkého=the big one (accusative, living) · nebo=or · toho malého=the small one]?", o: [
      { t: "Toho malého, prosím.", ok: true },
      { t: "Ten malý, prosím.", react: "[Ten malý stojí tady|The small one is standing here|stojí=stands (stát · on) · tady=here]…", rule: `Wanting something takes the accusative, and ${C("koník")} counts as living: ${C("ten malý → toho malého")}.` },
      { t: "Tu malou, prosím.", react: "[Tu malou|The small one (feminine)]? [Koník je kluk|The horse is a boy|kluk=boy]!", rule: `${C("tu malou")} is feminine. ${C("koník")} is masculine: ${C("toho malého")}.` }] },
    priceListen(35),
    payAsk(),
    { s: "[Děkuju|Thank you]! [Dcera bude mít radost|Your daughter will be delighted|dcera=daughter · bude mít=will have (future) · radost=joy (feminine)]." },
    { do: "mToy" }];
};

/* ---------- actions ---------- */
const gift = (msg, ms = 3400) => { bumpStreak(); save(); hud(); sfx("xp"); setTimeout(() => toast(msg, ms), 250); };
Object.assign(ACT, {
  mArrive: () => { S.flags.m_arrive = true; W.fade = 1.4; loadMap(MAPS.mesto); S.xp += 15; gift(t("⭐ +15 · Find the policeman by the bridge", "⭐ +15 · Najdi strážníka u mostu")); },
  mWay: () => { S.flags.m_way = true; S.xp += 15; gift(t("⭐ +15 · The café is open to you now", "⭐ +15 · Do kavárny už můžeš")); },
  mCafeScene: () => { D.after = () => runScene("town_cafe").then(() => { if (S.flags.m_cafe && S.items.krystal && S.crystals === 6) setTimeout(() => useCrystal(), 250); }); },
  mCafe: () => { S.flags.m_cafe = true; addTo("krystal", 1); S.xp += 20; gift("💎 +1 · ⭐ +20"); },
  mCoffee: () => {
    const p = Math.min(15, S.kc); S.kc -= p; S.hp = S.maxHp; S.xp += 2; save(); hud(); sfx("heal");
    toast(`☕ ❤ ${t("Full", "Plno")} · −${money(p)}`);
  },
  mJob: () => { S.flags.m_job = true; gift(t("🍞🍞🍞 Three loaves: knock on the doors", "🍞🍞🍞 Tři chleby: zaklepej na dveře")); },
  mDoor: () => { S.flags["m_d_" + doorNow] = true; S.xp += 10; S.kc += 5; gift(`🍞 ${roundDone()}/3 · ⭐ +10 · 💰 +${money(5)}`, 2600); },
  mBread: () => {
    S.flags.m_bread = true; S.kc += 40; addTo("krystal", 1); S.xp += 30; syncTown(); gift(`🍞 ✓ · 💰 +${money(40)} · 💎 +1 · ⭐ +30`);
    D.after = () => { townRefresh(); if (S.crystals === 7) setTimeout(() => { if (!W.paused) useCrystal(); }, 900); };
  },
  mToy: () => { pay(35); S.flags.m_toy = true; S.xp += 20; syncTown(); gift("🐴 ✓ · ⭐ +20"); D.after = townRefresh; },
  mSquareScene: () => { D.after = () => runScene("town_square"); },
  mDone: () => { S.flags.m_ani = true; S.xp += 60; S.kc += 50; addTo("lektvar", 2); addTo("napoveda", 2); gift(`⭐ +60 · 💰 +${money(50)} · 🧪 +2 · 💡 +2`, 4200); loadMap(MAPS.mesto); }
});
/* fainted in the town: the café, not the village inn */
function wakeInTown() {
  const field = W.map.id === "pole";
  S.hp = S.maxHp; S.x = 3; S.y = 5; S.dir = "up"; loadMap(MAPS.kavarna); hud(); save();
  const n = NPCS.servirka; W.paused = true;
  startTalk({ name: n.name, role: n.role, id: "servirka" }, [
    { s: field ? "[Sedlák vás našel na poli|The farmer found you in the field|sedlák=farmer · vás=you (vy, as the object) · našel=found (najít, past, he) · na poli=in the field (locative)]." : "[Strážník vás našel v parku|The policeman found you in the park|strážník=policeman · vás=you (vy, as the object) · našel=found (najít, past, he) · v parku=in the park (locative)]." },
    { s: "[Tady máte kakao|Here's some cocoa|tady máte=here you are (vy) · kakao=cocoa (neuter)]. [Je zadarmo|It's free|je=it is · zadarmo=free of charge]." }
  ], () => { W.paused = false; hud(); });
}

/* ---------- monsters of the park ---------- */
Object.assign(MON, {
  rarasek: { name: "Rarášek", en: "dust imp", topic: "ot", hp: 5, atk: 9, kc: [12, 18], xp: 22, where: "park",
    intro: ["Rarášek se pořád na něco ptá!", "A dust imp keeps asking you things!"], win: ["Rarášek se rozplynul v prachu.", "The imp dissolved into dust."] },
  meluzina: { name: "Meluzína", en: "wind lady", topic: "kam", hp: 6, atk: 10, kc: [14, 21], xp: 27, where: "park",
    intro: ["Meluzína tě honí sem a tam!", "The wind lady chases you here and there!"], win: ["Vítr se uklidnil.", "The wind died down."] },
  plivnik: { name: "Plivník", en: "the wet black hen", topic: "min", hp: 6, atk: 11, kc: [17, 25], xp: 32, where: "park",
    intro: ["Plivník ti ukradl včerejšek!", "The wet black hen has stolen your yesterday!"], win: ["Plivník utekl a včerejšek nechal tady.", "The hen ran off and left yesterday behind."] }
});
Object.assign(TOPICS, { ot: { cz: "otázky", en: "question words" }, kam: { cz: "kde a kam", en: "where & where to" }, min: { cz: "minulý čas", en: "the past tense" } });

/* [sentence, English, right, wrong ones, rule] */
const OT = [
  ["___ je kavárna?", "Where is the café?", "Kde", ["Kam", "Kdo", "Co"], `${cz("kde")} = where something is. ${cz("kam")} = where to.`],
  ["___ jdeš?", "Where are you going?", "Kam", ["Kde", "Kdy", "Kdo"], `Going somewhere → ${cz("kam")}. ${cz("kde")} is for standing still.`],
  ["___ jsi?", "Where are you from?", "Odkud", ["Kam", "Kde", "Kdy"], `where from → ${cz("odkud")}. The answer starts with z: z Prahy.`],
  ["___ to je?", "Who is it?", "Kdo", ["Co", "Kde", "Koho"], `who → ${cz("kdo")}. ${cz("kde")} is where: easy to mix up from English!`],
  ["___ chceš?", "What do you want?", "Co", ["Kdo", "Jak", "Čí"], `what → ${cz("co")}.`],
  ["___ přijede autobus?", "When will the bus come?", "Kdy", ["Kde", "Kam", "Kolik"], `when → ${cz("kdy")}.`],
  ["___ to stojí?", "How much is it?", "Kolik", ["Jak", "Kdy", "Co"], `how much, how many → ${cz("kolik")}. ${cz("jak")} = how, in what way.`],
  ["___ se jmenuješ?", "What's your name?", "Jak", ["Co", "Kdo", "Kolik"], `Czech asks <i>how</i> you are called: ${cz("Jak se jmenuješ?")}`],
  ["___ nejíš?", "Why aren't you eating?", "Proč", ["Kdy", "Jak", "Kde"], `why → ${cz("proč")}. The answer starts with protože (because).`],
  ["___ je ten kabát?", "Whose coat is that?", "Čí", ["Kdo", "Koho", "Co"], `whose → ${cz("čí")}. It never changes for gender.`],
  ["___ polévku chcete?", "Which soup do you want?", "Kterou", ["Který", "Která", "Které"], `který works like an adjective. polévku is feminine accusative → ${cz("kterou")}.`],
  ["___ hledáte?", "Who are you looking for?", "Koho", ["Kdo", "Komu", "Čí"], `kdo has cases too. The person you look for is the object: ${cz("koho")}.`],
  ["S ___ mluvíš?", "Who are you talking to?", "kým", ["kdo", "koho", "komu"], `After s (with) comes the instrumental: ${cz("s kým")}.`],
  ["B:Kde je pošta", "Where is the post office?", "Kam", null, `A thing that stands still → ${cz("kde")}.`],
  ["B:Kolik to stojí", "How much is it?", "Jak", null, `how much → ${cz("kolik")}.`],
  ["B:Kam jde Pepík", "Where is Pepík going?", "Kde", null, `Movement → ${cz("kam")}.`],
  ["B:Odkud jste", "Where are you from? (vy)", "Kde", null, `from where → ${cz("odkud")}.`]];
function qOtazky() {
  const [s, en, a, wrong, rule] = pick(OT);
  if (!wrong) { const full = s.slice(2) + "?"; return { topic: "ot", kind: "build", tiles: shuffle([...s.slice(2).split(" "), a]), ok: [full], full, en, rule }; }
  return mc("ot", s, en, a, shuffle([a, ...wrong]), rule);
}
/* where you are, where you go, two wrong forms, English, why */
const PLACE = [
  ["ve škole", "do školy", ["do škola", "v škola"], "school", "škola"], ["v lékárně", "do lékárny", ["do lékárna", "v lékárna"], "the pharmacy", "lékárna"], ["v kavárně", "do kavárny", ["do kavárna", "v kavárna"], "the café", "kavárna"],
  ["v hospodě", "do hospody", ["do hospoda", "v hospoda"], "the pub", "hospoda"], ["v lese", "do lesa", ["do les", "v les"], "the forest", "les"], ["ve městě", "do města", ["do město", "v město"], "town", "město"],
  ["v obchodě", "do obchodu", ["do obchod", "v obchod"], "the shop", "obchod"], ["na poště", "na poštu", ["na pošta", "v pošta"], "the post office", "pošta"], ["na trhu", "na trh", ["do trhu", "v trh"], "the market", "trh"]];
const WAYS = [
  ["Jdu ___.", "I'm going home.", "domů", ["doma", "dům", "domu"], `kam? → ${cz("domů")}. ${cz("doma")} = at home (kde?).`], ["Jsem ___.", "I'm at home.", "doma", ["domů", "dům", "domu"], `kde? → ${cz("doma")}. ${cz("domů")} is for going home.`],
  ["Pojď ___!", "Come here!", "sem", ["tady", "tam", "kde"], `Movement → ${cz("sem")}. ${cz("tady")} = here, where you already are.`], ["Babička je ___.", "Grandma is here.", "tady", ["sem", "tam", "kam"], `kde? → ${cz("tady")}. ${cz("sem")} is for coming here.`],
  ["Jděte ___.", "Go right.", "doprava", ["vpravo", "pravý", "doleva"], `Movement → ${cz("doprava")}. ${cz("vpravo")} = on the right.`], ["Pošta je ___.", "The post office is on the left.", "vlevo", ["doleva", "levý", "vpravo"], `kde? → ${cz("vlevo")}. ${cz("doleva")} = to the left.`]];
function qKam() {
  if (Math.random() < .3) { const [s, en, a, w, r] = pick(WAYS); return mc("kam", s, en, a, shuffle([a, ...w]), r); }
  const [at, to, bad, en, nom] = pick(PLACE), go = Math.random() < .5, a = go ? to : at, na = at.startsWith("na ");
  const rule = go ? `Going (kam?) → ${cz(to)}: ${na ? "na + accusative" : "do + genitive"} (${nom}).` : `Being there (kde?) → ${cz(at)}: ${na ? "na" : "v / ve"} + locative (${nom}).`;
  if (Math.random() < .2) { const full = `${go ? "Jdu" : "Jsem"} ${a}.`; return { topic: "kam", kind: "build", tiles: shuffle([...full.slice(0, -1).split(" "), (go ? at : to).split(" ")[1]]), ok: [full], full, en: `I'm ${go ? "going to" : "at / in"} ${en}.`, rule }; }
  return mc("kam", `${go ? "Jdu" : "Jsem"} ___.`, `I'm ${go ? "going to" : "at / in"} ${en}.`, a, shuffle([at, to, ...bad]), rule);
}
const PAST_S = [["Karel", "Karel", 0], ["Pepík", "Pepík", 0], ["Paní Horáková", "Mrs Horáková", 1], ["Babička", "Grandma", 1], ["Kočka", "The cat", 1], ["Dítě", "The child", 2], ["Karel a Pepík", "Karel and Pepík", 3]];
const PAST_V = [[["byl", "byla", "bylo", "byli"], "was", "doma", "at home"], [["spal", "spala", "spalo", "spali"], "slept", "celý den", "all day"], [["čekal", "čekala", "čekalo", "čekali"], "waited", "tady", "here"],
  [["jedl", "jedla", "jedlo", "jedli"], "ate", "polévku", "soup"], [["viděl", "viděla", "vidělo", "viděli"], "saw", "psa", "a dog"], [["šel", "šla", "šlo", "šli"], "went", "domů", "home"]];
const PAST_WHY = [`a man or a boy: no ending`, `feminine: <b>-a</b>`, `neuter: <b>-o</b>`, `several people: <b>-i</b>`];
const PAST_AUX = [
  ["{Byl~Byla} ___ doma.", "I was at home.", "jsem", ["jsi", "je", "jsme"], `já → ${cz("jsem")}`], ["{Viděl~Viděla} ___ to.", "I saw it.", "jsem", ["jsi", "mám", "jsme"], `já → ${cz("jsem")}. No 'have' in the Czech past!`],
  ["Pepíku, viděl ___ psa?", "Pepík, did you see a dog?", "jsi", ["jsem", "je", "jste"], `ty → ${cz("jsi")}`], ["Byli ___ v lese.", "We were in the forest.", "jsme", ["jste", "jsou", "jsem"], `my → ${cz("jsme")}`],
  ["Čekali ___ tady?", "Did you (all) wait here?", "jste", ["jsme", "jsou", "jsi"], `vy → ${cz("jste")}`],
  ["Karel ___ chléb.", "Karel bought bread.", "koupil", ["je koupil", "koupil je", "koupila"], `on, ona, oni: no jsem / jsi / je at all, just ${cz("koupil")}`],
  ["Včera ___ polévku.", "Yesterday I ate soup.", "jsem {jedl~jedla}", ["{jedl~jedla} jsem", "{jedl~jedla}", "jsem jíst"], `${cz("jsem")} always sits in second place: Včera <b>jsem</b>…`]];
function qMinuly() {
  const r = Math.random();
  if (r < .5) {
    const [s, sen, g] = pick(PAST_S), [f, ven, o, oen] = pick(PAST_V), v = g === 3 && ven === "was" ? "were" : ven;
    return mc("min", `${s} ___ ${o}.`, `${sen} ${v} ${oen}.`, f[g], shuffle([...f]), `${s} → ${cz(f[g])} (${PAST_WHY[g]}).`);
  }
  if (r < .85) { const [s, en, a, w, why] = pick(PAST_AUX); return mc("min", X(s), en, X(a), shuffle([a, ...w].map(X)), X(why) + "."); }
  const b = X("{byl~byla}"), B2 = cap(b);
  return { topic: "min", kind: "build", tiles: shuffle(["včera", "jsem", b, "doma", "je"]), ok: [`Včera jsem ${b} doma.`, `${B2} jsem včera doma.`, `${B2} jsem doma včera.`, `Doma jsem ${b} včera.`, `Doma jsem včera ${b}.`, `Včera jsem doma ${b}.`], full: `Včera jsem ${b} doma.`, en: "Yesterday I was at home.", rule: `${cz("jsem")} comes second: Včera <b>jsem</b> ${b} doma.` };
}
Object.assign(QGEN, { ot: qOtazky, kam: qKam, min: qMinuly });

/* ---------- lessons 7 to 9 ---------- */
LESSONS.push(
  { cz: "Otázky", en: "Asking questions", cards: [
    { h: "The question words", p: `Most of them start with <b>k-</b>. Watch out: <i>kdo</i> is who, <i>kde</i> is where.`,
      t: [["kdo", "who"], ["co", "what"], ["kde", "where"], ["kdy", "when"], ["jak", "how"], ["proč", "why"], ["kolik", "how much"], ["čí", "whose"]] },
    { h: "Yes or no? Just your voice", p: `English shuffles the words (<i>you have → have you</i>). Czech changes nothing: your voice goes up at the end, and that's the question.`,
      ex: [["Máte chléb.", "You have bread."], ["Máte chléb?", "Have you got bread?"]] },
    { h: "'Where' is three words", p: `Czech cares whether anything is moving. <b>kde</b> = where it is, <b>kam</b> = where to, <b>odkud</b> = where from.`,
      ex: [["Kde jsi?", "Where are you?"], ["Kam jdeš?", "Where are you going?"], ["Odkud jsi?", "Where are you from?"]] },
    { h: "Who changes too", p: `<b>kdo</b> takes cases like any noun. If the person is the object, it's <b>koho</b>; after <i>s</i> (with), <b>s kým</b>.`,
      ex: [["Koho hledáte?", "Who are you looking for?"], ["S kým mluvíš?", "Who are you talking to?"]] }],
    check: { q: "Where are you going?", o: ["Kam jdeš?", "Kde jdeš?", "Kdo jdeš?"], a: "Kam jdeš?", rule: `Moving somewhere → <span class="cz">kam</span>. <span class="cz">kde</span> is for standing still.` } },
  { cz: "Kde a kam", en: "Being there, going there", cards: [
    { h: "Being there: v or na + locative", p: `The noun after <b>v</b> / <b>na</b> takes the <b>locative</b>, the case of places. <i>v</i> becomes <i>ve</i> where it would be hard to say.`,
      t: [["škola", "ve škole"], ["lékárna", "v lékárně"], ["obchod", "v obchodě"], ["pošta", "na poště"]] },
    { h: "Going there: do + genitive", p: `When you move <i>into</i> a place, use <b>do</b>, and the noun takes the <b>genitive</b>: feminine <b>-a → -y</b>.`,
      t: [["škola", "do školy"], ["lékárna", "do lékárny"], ["obchod", "do obchodu"], ["les", "do lesa"]] },
    { h: "The na places", p: `Open spaces, events and some offices use <b>na</b> both ways. Being there: locative. Going there: <b>accusative</b>.`,
      ex: [["Jsem na poště.", "I'm at the post office."], ["Jdu na poštu.", "I'm going to the post office."], ["Jdu na trh.", "I'm going to the market."]] },
    { h: "Small words come in pairs", p: `The same split runs through the little words. Ask yourself: is anything moving?`,
      t: [["", "kde?", "kam?"], ["here", "tady", "sem"], ["home", "doma", "domů"], ["right", "vpravo", "doprava"], ["left", "vlevo", "doleva"]] }],
    check: { q: "I'm going to the pharmacy.", o: ["Jdu do lékárny.", "Jdu v lékárně.", "Jdu do lékárna."], a: "Jdu do lékárny.", rule: `Moving into a place: do + genitive, -a → -y: <span class="cz">do lékárny</span>.` } },
  { cz: "Minulý čas", en: "The past tense", cards: [
    { h: "Swap -t for -l", p: `Good news: one past tense, and it's regular. Take the infinitive, drop <b>-t</b>, add <b>-l</b>.`,
      t: [["dělat", "dělal"], ["mluvit", "mluvil"], ["být", "byl"], ["jít", "šel (irregular)"], ["jíst", "jedl (irregular)"]] },
    { h: "The ending says who", p: `The past form agrees with the subject, like an adjective. That's why you say <span class="cz">{byl~byla} jsem</span>, and a {woman~man} says <span class="cz">{byla~byl} jsem</span>.`,
      t: [["on", "byl"], ["ona", "byla"], ["ono", "bylo"], ["oni", "byli"]] },
    { h: "I, you and we add být", p: `He, she and they stand alone. The others borrow <i>jsem, jsi, jsme, jste</i>.`,
      t: [["já", "{dělal~dělala} jsem"], ["ty", "{dělal~dělala} jsi"], ["on", "dělal"], ["my", "dělali jsme"], ["vy", "dělali jste"], ["oni", "dělali"]] },
    { h: "jsem comes second", p: `It can't start the sentence: it sits right after the first idea, whatever that is.`,
      ex: [["{Byl~Byla} jsem doma.", "I was at home."], ["Včera jsem {byl~byla} doma.", "Yesterday I was at home."], ["Kde jsi {byl~byla}?", "Where were you?"]] }],
    check: { q: "Yesterday I was at home.", o: ["Včera jsem {byl~byla} doma.", "Včera {byl~byla} doma.", "Včera jsem být doma."], a: "Včera jsem {byl~byla} doma.", rule: `I → add <span class="cz">jsem</span>, in second place: <span class="cz">Včera jsem {byl~byla} doma.</span>` } });

Object.assign(SCENE_SRC, { town_arrive: tl("Městečko", "The market town"), town_cafe: tl("Kavárna", "The café"), town_square: tl("Městečko", "The market town") });

/* ---------- quests page, journal pictures, phrase list ---------- */
function townQuestsHtml(row) {
  const F = S.flags; if (F.m_ani) return poleQuestsHtml(row);
  const list = [
    { ico: "🧭", cz: tl("cesta do kavárny", "the way to the café"), en: t("the way to the café", "cesta do kavárny"), what: t("Ask the policeman by the bridge", "Zeptej se strážníka u mostu"), flag: "m_way" },
    { ico: "☕", cz: tl("kavárna", "the café"), en: t("the café", "kavárna"), what: t("Somebody is waiting inside", "Někdo na tebe čeká uvnitř"), flag: "m_cafe" }];
  if (F.m_cafe) list.push(
    { ico: "🍞", cz: tl("tři chleby", "three loaves"), en: t("three loaves", "tři chleby"), what: F.m_job ? t(`Town hall, pharmacy, school: ${roundDone()}/3, then back to the baker`, `Radnice, lékárna, škola: ${roundDone()}/3, pak zpátky k pekařce`) : t("Talk to the baker, west of the square", "Promluv s pekařkou na západní straně náměstí"), flag: "m_bread" },
    { ico: "🐴", cz: tl("dárek", "a present"), en: t("a present", "dárek"), what: t("Visit the toy maker on the square", "Zajdi za hračkářem na náměstí"), flag: "m_toy" });
  if (F.m_bread && F.m_toy) list.push({ ico: "💎", cz: tl("světlo u kašny", "a light by the fountain"), en: t("a light by the fountain", "světlo u kašny"), what: F.m_fount ? t("Something is glowing on the square", "Na náměstí něco svítí") : t("Use the crystal from the baker first: Menu → Vzpomínky", "Nejdřív použij krystal od pekařky: Menu → Memories"), flag: "c9" });
  if (F.m_ready) list.push({ ico: "❤️", cz: tl("na náměstí", "on the square"), en: t("on the square", "na náměstí"), what: t("Somebody is waiting by the fountain", "Někdo čeká u kašny"), flag: "m_ani" });
  return `<div class="stat"><span>📖 ${tl("Kapitola 1", "Chapter 1")}</span><b>${t("done", "hotovo")} ✓</b></div><div class="lbl">${t("Kapitola 2 · the market town", "Chapter 2 · městečko")}</div>${list.map(row).join("")}<div class="msg">${F.m_arrive ? t("Tired? The waitress in the café restores your ❤ for 15 Kč.", "Unavení? Servírka v kavárně doplní ❤ za £15.") : ""}</div>`;
}
const TOWN_DOODLE = { m_arrive: () => A16.lamp(false).cv, m_cafe: () => ANI.face("servirka").cv, m_bread: () => ANI.face("pekarka").cv, c9: () => MONART.crystal(1).cv, m_ani: () => ANI.face("anicka", "happy").cv };
function mesDict() {
  for (const id of ["klara", "straznik", "servirka", "pekarka", "hrackar"]) addDict([NPCS[id].quest, NPCS[id].againFn || ""].map(String).join("\n"), NPCS[id].name);
  for (const [id, st] of Object.values(DOORS)) addDict(String(st), NPCS[id].name);
  addDict(String(wakeInTown), NPCS.servirka.name);
}
