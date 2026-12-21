/* Vzpomínky – the restaurace U Lípy: sit down, read the menu, order (Dám si + accusative), ask for the bill.
   The menu, prices, what Daren fancies and the waiter's questions change on every visit. */
"use strict";
/* nom: as on the menu · acc: after Dám si · bad: a plausible wrong form · why: its rule (HTML) */
const fem = (nom, acc) => `${C(nom)} is feminine, and what you're having goes in the accusative: -a → <b>-u</b>${/á /.test(nom) ? ", -á → <b>-ou</b>" : ""}. ${C("Dám si " + acc)}.`;
const same = (nom, g, x) => `${C(nom)} is ${g}. ${x} ${C("Dám si " + nom)}.`;
const THING = "A masculine <i>thing</i> doesn't change when you order it:";
const NEUT = "Neuter nouns don't change when you order them:";
const DISHES = [
  // drinks
  { id: "pivo", sec: "piti", nom: "pivo", acc: "pivo", bad: "pivu", en: "a beer", gl: "pivo=beer (neuter)", kc: [3, 5], hp: 2, ico: "🍺", ask: "size", why: same("pivo", "neuter", NEUT) },
  { id: "limonada", sec: "piti", nom: "limonáda", acc: "limonádu", bad: "limonáda", en: "a lemonade", gl: "limonáda=lemonade, soft drink (feminine)", kc: [3, 4], hp: 3, ico: "🥤", ask: "ice", why: fem("limonáda", "limonádu") },
  { id: "voda", sec: "piti", nom: "minerální voda", acc: "minerální vodu", bad: "minerální voda", en: "a mineral water", gl: "minerální=mineral (-í adjectives stay the same) · voda=water (feminine)", kc: [2, 4], hp: 3, ico: "💧", ask: "fizz",
    why: `${C("voda")} is feminine: -a → <b>-u</b>. ${C("minerální")} ends in -í, so it stays. ${C("Dám si minerální vodu")}.` },
  { id: "caj", sec: "piti", nom: "černý čaj", acc: "černý čaj", bad: "černou čaj", en: "a black tea", gl: "černý=black (masculine) · čaj=tea (masculine)", kc: [2, 4], hp: 3, ico: "🍵", ask: "lemon", why: same("černý čaj", "masculine", THING) },
  { id: "kava", sec: "piti", nom: "káva", acc: "kávu", bad: "káva", en: "a coffee", gl: "káva=coffee (feminine)", kc: [3, 5], hp: 3, ico: "☕", ask: "milk", why: fem("káva", "kávu") },
  { id: "dzus", sec: "piti", nom: "jablečný džus", acc: "jablečný džus", bad: "jablečnou džus", en: "an apple juice", gl: "jablečný=apple (adjective, masculine; from jablko) · džus=juice (masculine)", kc: [3, 5], hp: 3, ico: "🧃", ask: "ice", why: same("jablečný džus", "masculine", THING) },
  { id: "svarak", sec: "piti", nom: "svařené víno", acc: "svařené víno", bad: "svařenou víno", en: "a mulled wine", gl: "svařené=boiled, mulled (neuter) · víno=wine (neuter)", kc: [4, 6], hp: 4, ico: "🍷", ask: "cinnamon", why: same("svařené víno", "neuter", NEUT) },
  // soups
  { id: "bramboracka", sec: "polevky", nom: "bramboračka", acc: "bramboračku", bad: "bramboračka", en: "potato soup", gl: "bramboračka=potato soup (feminine; brambora is a potato)", kc: [4, 7], hp: 10, ico: "🥣", why: fem("bramboračka", "bramboračku") },
  { id: "cesnecka", sec: "polevky", nom: "česnečka", acc: "česnečku", bad: "česnečka", en: "garlic soup", gl: "česnečka=garlic soup (feminine; česnek is garlic)", kc: [4, 6], hp: 10, ico: "🥣", why: fem("česnečka", "česnečku") },
  { id: "kulajda", sec: "polevky", nom: "kulajda", acc: "kulajdu", bad: "kulajda", en: "creamy dill and mushroom soup", gl: "kulajda=creamy soup with dill, mushrooms and an egg (feminine)", kc: [5, 7], hp: 12, ico: "🥣", why: fem("kulajda", "kulajdu") },
  { id: "gulasovka", sec: "polevky", nom: "gulášová polévka", acc: "gulášovou polévku", bad: "gulášová polévka", en: "goulash soup", gl: "gulášová=goulash (adjective, feminine) · polévka=soup (feminine)", kc: [5, 7], hp: 12, ico: "🥣", why: fem("gulášová polévka", "gulášovou polévku") },
  { id: "vyvar", sec: "polevky", nom: "hovězí vývar", acc: "hovězí vývar", bad: "hovězí vývaru", en: "beef broth", gl: "hovězí=beef (adjective) · vývar=broth (masculine)", kc: [4, 6], hp: 10, ico: "🥣", why: same("hovězí vývar", "masculine", THING) },
  // mains
  { id: "svickova", sec: "hlavni", nom: "svíčková", acc: "svíčkovou", bad: "svíčková", en: "beef in cream sauce", gl: "svíčková=beef sirloin in cream sauce with dumplings (a feminine adjective used as a noun)", kc: [13, 18], hp: 20, ico: "🍛",
    why: `${C("svíčková")} is an adjective standing in for a noun, so it changes like one: -á → <b>-ou</b>. ${C("Dám si svíčkovou")}.` },
  { id: "gulas", sec: "hlavni", nom: "guláš s knedlíkem", acc: "guláš s knedlíkem", bad: "guláš s knedlík", en: "goulash with dumplings", gl: "guláš=goulash (masculine) · s knedlíkem=with dumpling (s + instrumental: knedlík → knedlíkem)", kc: [12, 16], hp: 20, ico: "🍲",
    why: `${C("guláš")} stays as it is, but ${C("s")} (with) needs the instrumental: knedlík → ${C("s knedlíkem")}.` },
  { id: "syr", sec: "hlavni", nom: "smažený sýr", acc: "smažený sýr", bad: "smaženou sýr", en: "fried cheese", gl: "smažený=fried (masculine) · sýr=cheese (masculine)", kc: [10, 14], hp: 18, ico: "🧀", why: same("smažený sýr", "masculine", THING) },
  { id: "rizek", sec: "hlavni", nom: "vepřový řízek", acc: "vepřový řízek", bad: "vepřovou řízek", en: "pork schnitzel", gl: "vepřový=pork (adjective, masculine) · řízek=schnitzel (masculine)", kc: [12, 16], hp: 20, ico: "🍖", why: same("vepřový řízek", "masculine", THING) },
  { id: "kure", sec: "hlavni", nom: "pečené kuře", acc: "pečené kuře", bad: "pečenou kuře", en: "roast chicken", gl: "pečené=roast (neuter) · kuře=chicken (neuter)", kc: [12, 16], hp: 20, ico: "🍗", why: same("pečené kuře", "neuter", NEUT) },
  { id: "kachna", sec: "hlavni", nom: "kachna se zelím", acc: "kachnu se zelím", bad: "kachna se zelím", en: "duck with cabbage", gl: "kachna=duck (feminine) · se zelím=with cabbage (s/se + instrumental)", kc: [14, 18], hp: 22, ico: "🦆", why: fem("kachna", "kachnu se zelím") },
  { id: "kapr", sec: "hlavni", nom: "smažený kapr", acc: "smaženého kapra", bad: "smažený kapr", en: "fried carp", gl: "smažený=fried (masculine) · kapr=carp (masculine, a living thing)", kc: [13, 17], hp: 20, ico: "🐟",
    why: `A carp is an animal – even on a plate. Masculine living things do change: -ý → <b>-ého</b>, and add <b>-a</b>. ${C("Dám si smaženého kapra")}.` },
  { id: "bramboraky", sec: "hlavni", nom: "bramboráky", acc: "bramboráky", bad: "bramborákům", en: "potato pancakes", gl: "bramboráky=potato pancakes (plural)", kc: [9, 12], hp: 16, ico: "🥔", pl: true,
    why: `${C("bramboráky")} is already plural, and plural things look the same as on the menu: ${C("Dám si bramboráky")}.` },
  // desserts
  { id: "palacinka", sec: "dezerty", nom: "palačinka", acc: "palačinku", bad: "palačinka", en: "a pancake", gl: "palačinka=thin rolled pancake (feminine)", kc: [5, 7], hp: 6, ico: "🥞", why: fem("palačinka", "palačinku") },
  { id: "zmrzlina", sec: "dezerty", nom: "zmrzlina", acc: "zmrzlinu", bad: "zmrzlina", en: "ice cream", gl: "zmrzlina=ice cream (feminine; from zmrznout, to freeze)", kc: [4, 6], hp: 5, ico: "🍨", why: fem("zmrzlina", "zmrzlinu") },
  { id: "zavin", sec: "dezerty", nom: "jablečný závin", acc: "jablečný závin", bad: "jablečnou závin", en: "apple strudel", gl: "jablečný=apple (adjective, masculine) · závin=strudel (masculine)", kc: [5, 7], hp: 6, ico: "🥧", why: same("jablečný závin", "masculine", THING) },
  { id: "knedliky", sec: "dezerty", nom: "ovocné knedlíky", acc: "ovocné knedlíky", bad: "ovocnou knedlíky", en: "fruit dumplings", gl: "ovocné=fruit (adjective, plural; from ovoce) · knedlíky=dumplings (plural)", kc: [6, 8], hp: 8, ico: "🍑", pl: true,
    why: `${C("knedlíky")} is plural, and plural things look the same as on the menu: ${C("Dám si ovocné knedlíky")}.` }
];
const dish = id => DISHES.find(d => d.id === id);
const SECTIONS = { piti: ["Nápoje", "drinks"], polevky: ["Polévky", "soups"], hlavni: ["Hlavní jídla", "main courses"], dezerty: ["Dezerty", "desserts"] };

/* the waiter's opening question, one of three */
const SEAT_Q = [
  { ask: "[Dobrý den|Hello]! [Máte rezervaci|Have you got a reservation|máte=you have (mít · vy) · rezervaci=reservation (accusative: rezervace → rezervaci)]?", o: [
    { t: "Ne, nemám. Máte volný stůl?", ok: true },
    { t: "Ne, nemám. Máš volný stůl?", react: "[Vy mi tykáte|You're saying ty to me|tykat=to say ty to someone]?", rule: `A waiter gets <b>vy</b>: ${C("Máte volný stůl?")}` },
    { t: "Ne, nejsem. Máte volný stůl?", react: "[Cože|What]?", rule: `He asked if you <i>have</i> one → mít: ${C("nemám")}. ${C("nejsem")} = I'm not.` }] },
  { ask: "[Dobrý den|Hello]! [Kolik vás bude|How many of you will there be|kolik=how many · vás=of you (genitive) · bude=will be]?", o: [
    { t: "Jsem tady {sám~sama}.", ok: true },
    { t: "Jsem tady {sama~sám}.", react: "[{Sama~Sám}|Alone (a {woman~man})]? [Hm|Hm]…", rule: `'Alone' follows gender: a man is ${C("sám")}, a woman ${C("sama")}.` },
    { t: "Jsi tady {sám~sama}.", react: "[Já|Me]? [Já tady pracuju|I work here|pracuju=I work (pracovat · já)]!", rule: `${C("jsem")} = I am. ${C("jsi")} = you are (ty).` }] },
  { ask: "[Dobrý den|Hello]! [Chcete sedět u okna, nebo u krbu|Do you want to sit by the window or by the fire|chcete=you want (chtít · vy) · sedět=to sit · u okna=by the window (u + genitive) · nebo=or · u krbu=by the fireplace]?", o: [
    { t: "U okna, prosím.", ok: true },
    { t: "U krbu, prosím.", ok: true },
    { t: "U okno, prosím.", react: "[U okna|By the window (genitive)]?", rule: `${C("u")} (by, at) needs the genitive: okno → ${C("u okna")}, krb → ${C("u krbu")}.` }] }
];
/* the follow-up that belongs to each drink */
const S_RULE = (a, b) => `${C("s")} (with) needs the instrumental: ${a} → ${C(b)}.`;
const DRINK_Q = {
  size: { ask: "[Malé, nebo velké|Small or large|malé=small · nebo=or · velké=large (both neuter, matching pivo)]?", o: [
    { t: "Velké, prosím.", ok: true }, { t: "Malé, prosím.", ok: true },
    { t: "Velký, prosím.", react: "[Velký|Large (masculine)]? [Pivo je velké|A beer is 'velké'|je=is]!", rule: `${C("pivo")} is neuter, so: ${C("velké")} or ${C("malé")} (-é).` }] },
  fizz: { ask: "[Perlivou, nebo neperlivou|Sparkling or still|perlivou=sparkling · nebo=or · neperlivou=still (feminine accusative, matching vodu)]?", o: [
    { t: "Neperlivou, prosím.", ok: true }, { t: "Perlivou, prosím.", ok: true },
    { t: "Neperlivá, prosím.", react: "[Neperlivou|Still (accusative)]?", rule: `It's still the thing you're having, so the adjective stays accusative: ${C("neperlivou")} (vodu).` }] },
  lemon: { ask: "[S citronem|With lemon|s=with · citronem=lemon (instrumental: citron → citronem)]?", o: [
    { t: "Ano, s citronem.", ok: true }, { t: "Ne, bez citronu.", ok: true },
    { t: "Ano, s citron.", react: "[S citronem|With lemon]?", rule: S_RULE("citron", "s citronem") }] },
  milk: { ask: "[S mlékem|With milk|s=with · mlékem=milk (instrumental: mléko → mlékem)]?", o: [
    { t: "Ano, s mlékem.", ok: true }, { t: "Ne, bez mléka.", ok: true },
    { t: "Ano, s mléko.", react: "[S mlékem|With milk]?", rule: S_RULE("mléko", "s mlékem") }] },
  ice: { ask: "[S ledem|With ice|s=with · ledem=ice (instrumental: led → ledem)]?", o: [
    { t: "Ano, s ledem.", ok: true }, { t: "Ne, bez ledu.", ok: true },
    { t: "Ano, s led.", react: "[S ledem|With ice]?", rule: S_RULE("led", "s ledem") }] },
  cinnamon: { ask: "[Se skořicí|With cinnamon|se=with (s before a hard cluster) · skořicí=cinnamon (instrumental: skořice → skořicí)]?", o: [
    { t: "Ano, se skořicí.", ok: true }, { t: "Ne, bez skořice.", ok: true },
    { t: "Ano, se skořice.", react: "[Se skořicí|With cinnamon]?", rule: S_RULE("skořice", "se skořicí") }] }
};
const MID_Q = [
  { ask: "[Chutná vám|Do you like it|chutná=it tastes good · vám=to you (vy, dative)]?", o: [
    { t: "Ano, chutná mi.", ok: true },
    { t: "Ano, chutnám.", react: "[Vy chutnáte|You taste good]? [Ha ha|Ha ha]!", rule: `The <i>food</i> tastes good <i>to you</i>: ${C("chutná mi")}. ${C("chutnám")} would mean that you are tasty.` },
    { t: "Ano, chutná vám.", react: "[Mně|To me]? [Já nejím|I'm not eating|nejím=I'm not eating (jíst · já)]!", rule: `${C("mi")} = to me, ${C("vám")} = to you (vy).` }] },
  { ask: "[Je všechno v pořádku|Is everything all right|je=is · všechno=everything · v pořádku=in order, all right]?", o: [
    { t: "Ano, je to výborné!", ok: true },
    { t: "Ano, jsem výborný!", react: "[Vy ano, ale jídlo|You are, but the food|ale=but · jídlo=food]?", rule: `He means the food: ${C("je to")} = it is. ${C("jsem")} = I am.` },
    { t: "Ano, je to výborný!", react: "[Výborné|Excellent (neuter)]!", rule: `${C("to")} (it) is neuter, so in standard Czech the adjective ends in -é: ${C("je to výborné")}.` }] }
];
const BILL_Q = { ask: "[Dáte si ještě něco|Would you like anything else|dáte si=you'll have (dát si · vy) · ještě=still, more · něco=something]?", o: [
  { t: "Ne, děkuju. Zaplatím, prosím.", ok: true },
  { t: "Ne, děkuju. Zaplatíte, prosím.", react: "[Já|Me]? [Ne, vy|No, you]!", rule: `${C("zaplatím")} = I'll pay (-ím). ${C("zaplatíte")} = you'll pay (vy) – nice try.` },
  { t: "Ne, prosím. Zaplatím, děkuju.", react: "[Hm|Hm]… [Nerozumím|I don't understand|nerozumím=I don't understand (rozumět · já)].", rule: `Turning something down: ${C("Ne, děkuju")}. Asking for something: ${C("prosím")}.` }] };

/* ---------- one visit ---------- */
let V = null;
const between = ([a, b]) => a + (Math.random() * (b - a + 1) | 0);
function newVisit() {
  const of = (sec, n) => shuffle(DISHES.filter(d => d.sec === sec)).slice(0, n);
  const menu = [...of("piti", 4), ...of("polevky", 2), ...of("hlavni", 3), ...of("dezerty", 2)].map(d => ({ d, p: between(d.kc), known: mastery(d.nom) >= 1, peek: false }));
  const want = secs => pick(menu.filter(m => secs.includes(m.d.sec))).d;
  const sweet = Math.random() < 0.5;
  return { menu, sweet, want: [want(["piti"]), want(Math.random() < 0.3 ? ["polevky"] : ["hlavni"]), ...(sweet ? [want(["dezerty"])] : [])], got: [], miss: 0, wrongDish: 0 };
}
const WAITER = () => ({ name: NPCS.cisnik.name, role: NPCS.cisnik.role, id: "cisnik", onWrong: () => { if (V) V.miss++; }, portrait: x => x.drawImage(charSprite("cisnik", NPCS.cisnik.look, "down", false), 0, 0) });
const sayW = steps => new Promise(r => startTalk(WAITER(), steps, r));
const plain = q => ({ ask: q.ask, o: q.o });

async function dine() {
  if (V) return;
  V = newVisit(); W.paused = true;
  const ok = await visit().catch(e => { console.error(e); return false; });
  V = null; W.paused = false; save(); hud();
  if (!ok) toast(t("You got up from the table", "Vstáváš od stolu"));
}
async function visit() {
  if (!await sayW([plain(pick(SEAT_Q)), { s: "[Prosím, tady je jídelní lístek|Here's the menu|prosím=here you are · tady=here · je=is · jídelní lístek=menu (masculine)]. [Co si dáte k pití|What will you have to drink|co=what · si dáte=you'll have (dát si · vy) · k pití=to drink]?" }])) return false;
  const drink = await order(["piti"], 0); if (!drink) return false;
  if (!await sayW([plain(DRINK_Q[drink.d.ask]), { s: "[A co si dáte k jídlu|And what will you have to eat|a=and · co=what · si dáte=you'll have (vy) · k jídlu=to eat]?" }])) return false;
  const food = await order(["polevky", "hlavni"], 1); if (!food) return false;
  if (!await serve([drink, food])) return false;
  if (!await sayW([plain(pick(MID_Q))])) return false;
  if (V.sweet) {
    if (!await sayW([{ s: "[Dáte si dezert|Will you have a dessert|dáte si=you'll have (dát si · vy) · dezert=dessert (masculine)]?" }])) return false;
    const cake = await order(["dezerty"], 2); if (!cake) return false;
    if (!await serve([cake])) return false;
  }
  return payUp();
}
/* pick a line on the menu, then say it in the accusative */
async function order(secs, i) {
  const m = await readMenu(secs, i); if (!m) return null;
  const d = m.d, wrongVerb = pick([
    { t: `Dáte si ${d.acc}, prosím.`, react: "[Já|Me]? [Já pracuju|I'm working|pracuju=I work (pracovat · já)]!", rule: `${C("dám si")} = I'll have. ${C("dáte si")} = you'll have (vy).` },
    { t: `Jsem ${d.acc}, prosím.`, react: "[Těší mě|Pleased to meet you]! [Ha ha|Ha ha]!", rule: `${C("jsem")} = I am. To order: ${C("Dám si…")} – literally "I'll give myself".` }]);
  if (!await sayW([{ x: EN, ask: "[Máte vybráno|Have you chosen|máte=you have (mít · vy) · vybráno=chosen]?", o: EN ? orderOptionsEn(d) : [
    { t: `Dám si ${d.acc}, prosím.`, ok: true },
    { t: `Dám si ${d.bad}, prosím.`, react: "[Prosím|Pardon]?", rule: d.why }, wrongVerb] },
    { s: pick(["[Výborně|Excellent]. [Hned to bude|It'll be right with you|hned=right away · to bude=it will be].", "[Dobrá volba|Good choice|dobrá=good (feminine) · volba=choice (feminine)]!", "[Jistě|Certainly]. [Moment, prosím|One moment, please]."]) }])) return null;
  V.got.push(m); gain2(d.nom, 0.5);
  if (d !== V.want[i]) V.wrongDish++;
  return m;
}
/* gain outside a conversation */
function gain2(cz, n) { gainQuiet(cz, n); }
async function serve(list) {
  const steps = list.map(m => EN ? { s: `[Tady je ${m.d.en}|Here's your ${m.d.nom}|]. ${m.d.ico}` } : ({ s: `[${m.d.pl ? "Tady jsou" : "Tady je"} ${m.d.nom}|Here ${m.d.pl ? "are the" : "is the"} ${m.d.en.replace(/^an? /, "")}|tady=here · ${m.d.pl ? "jsou=are" : "je=is"} · ${m.d.gl}]. ${m.d.ico}` }));
  steps.push({ s: list[0].d.sec === "piti" ? "[Dobrou chuť|Enjoy your meal|dobrou chuť=good appetite (accusative: dobrá chuť → dobrou chuť)]!" : "[Prosím|Here you are]!" });
  if (!await sayW(steps)) return false;
  const wrong = list.filter(m => !V.want.includes(m.d));
  if (wrong.length) {
    const lines = wrong.map(m => { const w = V.want[V.got.indexOf(m)]; return EN ? { s: `Hm. Tohle je ${m.d.en}. ${X("{Měl~Měla}")} jsi chuť na něco jiného: [${w.en}|${w.nom}|]. Nevadí.` } : { s: `Hm. This is ${m.d.en}. You fancied ${w.en}: [${w.nom}|${w.en}|${w.gl}]. Still, it's hot.` }; });
    await new Promise(r => startTalk({ name: heroName(), role: t("the wrong dish", "špatné jídlo"), portrait: x => x.drawImage(charSprite("hero", heroLook(), "down", false), 0, 0) }, lines, r));
  }
  return true;
}
async function payUp() {
  const total = V.got.reduce((a, m) => a + m.p, 0), heal = V.got.reduce((a, m) => a + m.d.hp, 0);
  // a number that sounds close: swapped digits, one ten or one unit away
  const near = [...new Set([total + 10, total - 10, (total % 10) * 10 + (total / 10 | 0), total + 1, total - 1])].filter(n => n > 10 && n < 100 && n !== total);
  const line = priceLine(total), wrong = shuffle(near).slice(0, 2);
  if (!await sayW([plain(BILL_Q), { listen: line, o: [{ t: money(total), ok: true }, ...wrong.map(n => ({ t: money(n), react: line, rule: `${C(numWord(total))} = ${total}. (${n} ${t("is", "je")} ${C(numWord(n))}.)` }))] }])) return false;
  const perfect = !V.miss && !V.wrongDish, before = S.hp;
  S.hp = Math.min(S.maxHp, S.hp + heal); S.visits = (S.visits || 0) + 1; S.xp += perfect ? 20 : 10; bumpStreak();
  let end, loot;
  if (perfect) {
    S.kc += 10; S.perfect = (S.perfect || 0) + 1;
    end = [{ s: "[Mluvíte krásně česky|You speak beautiful Czech|mluvíte=you speak (mluvit · vy) · krásně=beautifully · česky=(in) Czech]! [Dnes je to na účet podniku|Today it's on the house|dnes=today · je to=it is · na účet podniku=on the house]." },
      { s: "[A tady je deset korun|And here are ten crowns|a=and · tady je=here is · deset korun=ten crowns (after 5 and up: genitive plural)] [za krásnou češtinu|for beautiful Czech|za=for (+ accusative) · krásnou=beautiful · češtinu=Czech (čeština → češtinu)]!" }];
    loot = t("💰 free meal, +10 Kč", "💰 jídlo zdarma, +£10");
  } else if (S.kc >= total) {
    S.kc -= total;
    end = [{ ask: "[Děkuju|Thank you]. [Máte to přesně|Have you got it exactly|máte=you have (vy) · to=it · přesně=exactly]?", o: [
      { t: "Ano, tady máte.", ok: true },
      { t: "Ano, tady máš.", react: "[Vy mi tykáte|You're saying ty to me]?", rule: `Handing something to a waiter: ${C("Tady máte")} (vy).` }] }];
    loot = `💰 −${money(total)}`;
  } else {
    end = [{ s: "[Nemáte dost peněz|You haven't got enough money|nemáte=you don't have (vy) · dost=enough · peněz=money (genitive after dost)]? [Nevadí|Never mind|nevadí=it doesn't matter]. [Umyjete nádobí|You can wash the dishes|umyjete=you'll wash (umýt · vy) · nádobí=dishes (neuter)]!" }];
    loot = t("🧽 You washed the dishes", "🧽 Umyl{~a} jsi nádobí");
  }
  save(); hud();
  await sayW([...end, { s: "[Na shledanou|Goodbye]! [Přijďte zase|Come back again|přijďte=come! (to vy) · zase=again]!" }]);
  setTimeout(() => { sfx(perfect ? "xp" : "coin"); toast(`${X(loot)} · ❤ +${S.hp - before} · ⭐ +${perfect ? 20 : 10}`, 3500); }, 200);
  return true;
}

/* ---------- the menu card ---------- */
let menuDone = null;
function readMenu(secs, i) {
  return new Promise(r => {
    menuDone = m => { menuDone = null; $("listek").classList.add("hidden"); if (m !== undefined && !m) { V.left = true; } r(m || null); };
    V.menu.filter(m => secs.includes(m.d.sec)).forEach(m => gain2(m.d.nom, 0.25));
    drawListek(secs, i); $("listek").classList.remove("hidden"); $("listek").scrollTop = 0; sfx("open");
  });
}
function drawListek(secs, i) {
  const el = $("listek");
  el.innerHTML = `<div class="box lsWant">${t("You fancy", "Máš chuť na")}: ${V.want.map((w, j) => `<span class="${j < i ? "got" : ""}">${j < i ? "✓ " : ""}${j === i ? `<b>${esc(w.en)}</b>` : esc(w.en)}</span>`).join(" · ")}</div>
    <div class="lsCard"><h2>${tl("Jídelní lístek", "Menu")}</h2>${secs.map(s => `<h3>${SECTIONS[s][EN ? 1 : 0]}</h3>` + V.menu.map((m, k) => m.d.sec !== s ? "" : `
      <div class="lsRow"><button class="lsDish" data-k="${k}"><span><b>${esc(m.d.nom)}</b>${!m.known || m.peek ? `<small>${esc(m.d.en)}</small>` : ""}</span><em>${money(m.p)}</em></button>
      ${m.known && !m.peek ? `<button class="lsPeek" data-k="${k}" aria-label="Show the English">?</button>` : ""}</div>`).join("")).join("")}</div>
    <div class="msg">${V.menu.some(m => secs.includes(m.d.sec) && m.known && !m.peek) ? t("Tap a dish to order it. <b>?</b> shows the English, but costs you the free meal.", "Klepni na jídlo a objednej si ho. <b>?</b> ukáže češtinu, ale přijdeš o jídlo zdarma.") : t("Tap a dish to order it. Once you know a dish, its English disappears.", "Klepni na jídlo a objednej si ho. Až ho budeš znát, čeština zmizí.")}</div>
    <button class="opt" id="lsLeave">✕ ${t("Leave the table", "Odejít od stolu")}</button>`;
  el.querySelectorAll(".lsDish").forEach(b => b.onclick = () => { const m = V.menu[+b.dataset.k]; sfx("blip"); menuDone(m); });
  el.querySelectorAll(".lsPeek").forEach(b => b.onclick = () => { const m = V.menu[+b.dataset.k]; m.peek = true; V.miss++; sfx("blip"); speak(m.d.nom); drawListek(secs, i); });
  $("lsLeave").onclick = () => menuDone(null);
}
function listekKey(k) {
  if ($("listek").classList.contains("hidden")) return false;
  if (k === "B" && menuDone) menuDone(null);
  return true;
}

/* ---------- people and the way in ---------- */
NPCS.cisnik = {
  name: "číšník", role: "waiter · say vy",
  look: { hair: "#20181a", skin: "#ecc09a", shirt: "#f2efe6", pants: "#22222c", apron: true },
  first: [
    { s: "[Dobrý den|Hello]! [Vítejte v restauraci U Lípy|Welcome to the U Lípy restaurant|vítejte=welcome (to vy) · v restauraci=in the restaurant (v + locative) · U Lípy=At the Linden]." },
    { s: "[Posaďte se ke stolu, prosím|Please sit down at a table|posaďte se=sit down (to vy) · ke stolu=to the table (k + dative: stůl → stolu)]." }],
  again: [["[Posaďte se ke stolu, prosím|Please sit down at a table]."], ["[Dnes máme dobrou polévku|We've got a good soup today|dnes=today · máme=we have (mít · my) · dobrou polévku=good soup (accusative)]."]]
};
NPCS.vavra = {
  name: "pan Vávra", role: "regular · say vy",
  look: { hair: "#8a8a8a", skin: "#e8b48c", shirt: "#7a3a3a", pants: "#3a3a4a", hat: true, hatCol: "#4a4a52", beard: "mo", beardCol: "#8a8a8a" },
  first: [
    { ask: "[Dobrý den|Hello]! [Dáte si pivo|Will you have a beer|dáte si=you'll have (dát si · vy) · pivo=beer (neuter)]?", o: [
      { t: "Ano, dám si pivo.", ok: true, then: [{ s: "[Na zdraví|Cheers|na=to · zdraví=health (neuter)]!" }, { s: "[Svíčková je tady výborná|The svíčková is excellent here|svíčková=beef in cream sauce (feminine) · je=is · tady=here · výborná=excellent (feminine)]." }] },
      { t: "Ne, děkuju.", ok: true, then: [{ s: "[Nevadí|Never mind|nevadí=it doesn't matter]. [Svíčková je tady výborná|The svíčková is excellent here|svíčková=beef in cream sauce (feminine) · je=is · tady=here · výborná=excellent (feminine)]." }] },
      { t: "Ano, dáte si pivo.", react: "[Já už mám|I've already got one|já=I · už=already · mám=I have]!", rule: `${C("dám si")} = I'll have. ${C("dáte si")} = you'll have (vy).` }] }],
  again: [["[Na zdraví|Cheers]!"], ["[Dobrou chuť|Enjoy your meal]!"], ["[Mám rád guláš|I like goulash|mám rád=I like (said by a man) · guláš=goulash (masculine)]."]]
};
/* the innkeeper: the opening, then rooms at the bar */
const hostBefore = NPCS.hostinsky.quest;
NPCS.hostinsky.quest = () => {
  if (S.flags.restOpen) return [
    { ask: "[Dobrý den|Hello]! [Chcete jíst, nebo spát|Do you want to eat or sleep|chcete=you want (chtít · vy) · jíst=to eat · nebo=or · spát=to sleep]?", o: [
      { t: "Chci jíst.", ok: true, then: [{ s: "[Posaďte se ke stolu|Sit down at a table|posaďte se=sit down (to vy) · ke stolu=to the table (k + dative)]. [Číšník hned přijde|The waiter will be right with you|číšník=waiter · hned=right away · přijde=he'll come (přijít · on)]." }] },
      { t: "Chci spát.", ok: true, then: [{ ask: "[Pokoj stojí deset korun|A room costs ten crowns|pokoj=room (masculine) · stojí=costs (stát · on) · deset korun=ten crowns]." , o: [
        { t: "Dobře, tady máte.", ok: true, then: [{ do: "rest" }, { s: "[Dobrou noc|Good night|dobrou noc=good night (accusative: dobrá noc → dobrou noc)]!" }] },
        NO_THANKS] }] },
      { t: "Chceš jíst.", react: "[Já|Me]? [Já už jsem po obědě|I've already had lunch|už=already · po obědě=after lunch]!", rule: `${C("chci")} = I want, ${C("chceš")} = you want (ty).` }] }];
  if (S.flags.houbyDone) return [
    { s: "[Dobrý den, Darene|Hello, Daren]! [Restaurace je otevřená|The restaurant is open|restaurace=restaurant (feminine) · je=is · otevřená=open (feminine, matches restaurace)]!" },
    { ask: "[Máte hlad|Are you hungry|máte=you have (mít · vy) · hlad=hunger (masculine)]?", o: [
      { t: "Ano, mám velký hlad!", ok: true },
      { t: "Ano, mám velká hlad!", react: "[Velká|Big (feminine)]? [Hm|Hm]…", rule: `${C("hlad")} ends in a consonant → masculine: ${C("velký hlad")}.` },
      { t: "Ano, jsem velký hlad!", react: "[Vy jste hlad|You are hunger]? [Ha ha|Ha ha]!", rule: `Czech <i>has</i> hunger: ${C("Mám velký hlad")}.` }] },
    { s: "[Pojďte dál|Come in|pojďte=come! (to vy) · dál=further in]!" },
    { do: "openRest" }];
  return hostBefore();
};
const enterInn = () => goMap("hospoda", 4, 6, "up");
ACT.openRest = () => { S.flags.restOpen = true; save(); D.after = () => { sfx("open"); enterInn(); setTimeout(() => toast(t("Walk up to a free table and press A", "Přijdi k volnému stolu a zmáčkni A"), 3500), 700); }; };
function dishDict() {
  for (const d of DISHES) addDict(EN ? `[${d.en}|${d.nom}|]` : `[${d.nom}|${d.en}|${d.gl}]`, tl("Jídelní lístek", "The menu"));
  addDict(JSON.stringify([SEAT_Q, DRINK_Q, MID_Q, BILL_Q]) + String(visit) + String(order) + String(payUp), NPCS.cisnik.name);
}
