/* Vzpomínky – battle questions. Each monster stands for one grammar topic.
   A question: {topic, kind: "mc"|"build", cz (with ___), en, a (answer), o (options), full (whole sentence), rule (HTML)}
   build: {kind: "build", tiles, ok: [accepted sentences], full, en, rule} */
"use strict";
const TOPICS = {
  byt: { cz: "být a mít", en: "to be & to have" },
  rod: { cz: "rod", en: "noun gender" },
  sloveso: { cz: "slovesa", en: "present-tense verbs" },
  akuz: { cz: "akuzativ", en: "the object case" },
  vok: { cz: "vokativ", en: "calling someone" }
};
const PRON = [
  { cz: "Já", en: "I", p: 0 }, { cz: "Ty", en: "You (ty)", p: 1 }, { cz: "On", en: "He", p: 2 }, { cz: "Ona", en: "She", p: 2 },
  { cz: "My", en: "We", p: 3 }, { cz: "Vy", en: "You (vy)", p: 4 }, { cz: "Oni", en: "They", p: 5 }
];
const BYT = ["jsem", "jsi", "je", "jsme", "jste", "jsou"];
const MIT = ["mám", "máš", "má", "máme", "máte", "mají"];
const BE_EN = ["am", "are", "is", "are", "are", "are"];
const BYT_C = [["doma", "at home"], ["tady", "here"], ["v lese", "in the forest"], ["v hospodě", "in the inn"], ["na návsi", "on the village green"]];
const MIT_C = [["čas", "time"], ["meč", "a sword"], ["psa", "a dog"], ["kočku", "a cat"], ["lektvar", "a potion"], ["dům", "a house"]];
const FEEL_C = [["hlad", "hungry"], ["žízeň", "thirsty"]];

const NOUNS = [
  ["les", "forest", "m"], ["dům", "house", "m"], ["pes", "dog", "m"], ["hrad", "castle", "m"], ["stůl", "table", "m"],
  ["meč", "sword", "m"], ["chléb", "bread", "m"], ["rybník", "pond", "m"],
  ["žena", "woman", "f"], ["kočka", "cat", "f"], ["voda", "water", "f"], ["houba", "mushroom", "f"], ["lípa", "linden tree", "f"],
  ["řeka", "river", "f"], ["hospoda", "pub", "f"], ["kaple", "chapel", "f", "e"], ["noc", "night", "f", "c"], ["postel", "bed", "f", "c"],
  ["město", "town", "n"], ["okno", "window", "n"], ["pivo", "beer", "n"], ["jablko", "apple", "n"], ["jezero", "lake", "n"],
  ["moře", "sea", "n", "e"], ["slunce", "sun", "n", "e"], ["kuře", "chicken", "n", "e"]
];
const ADJ = [["velk", "big"], ["mal", "small"], ["star", "old"], ["nov", "new"], ["krásn", "beautiful"]];
const GEND = { m: "masculine", f: "feminine", n: "neuter" }, END = { m: "ý", f: "á", n: "é" }, DEM = { m: "ten", f: "ta", n: "to" };

const VERBS = [
  { cls: "at", f: ["dělám", "děláš", "dělá", "děláme", "děláte", "dělají"], obj: "večeři", en: ["make", "makes", "dinner"] },
  { cls: "at", f: ["čekám", "čekáš", "čeká", "čekáme", "čekáte", "čekají"], obj: "tady", en: ["wait", "waits", "here"] },
  { cls: "at", f: ["znám", "znáš", "zná", "známe", "znáte", "znají"], obj: "Prahu", en: ["know", "knows", "Prague"] },
  { cls: "at", f: ["poslouchám", "posloucháš", "poslouchá", "posloucháme", "posloucháte", "poslouchají"], obj: "rádio", en: ["listen to", "listens to", "the radio"] },
  { cls: "it", f: ["mluvím", "mluvíš", "mluví", "mluvíme", "mluvíte", "mluví"], obj: "česky", en: ["speak", "speaks", "Czech"] },
  { cls: "it", f: ["vařím", "vaříš", "vaří", "vaříme", "vaříte", "vaří"], obj: "polévku", en: ["cook", "cooks", "soup"] },
  { cls: "it", f: ["bydlím", "bydlíš", "bydlí", "bydlíme", "bydlíte", "bydlí"], obj: "tady", en: ["live", "lives", "here"] },
  { cls: "ovat", f: ["pracuju", "pracuješ", "pracuje", "pracujeme", "pracujete", "pracují"], obj: "v lese", en: ["work", "works", "in the forest"] },
  { cls: "ovat", f: ["kupuju", "kupuješ", "kupuje", "kupujeme", "kupujete", "kupují"], obj: "chléb", en: ["buy", "buys", "bread"] }
];
const CLS_RULE = {
  at: "-at verbs: -ám · -áš · -á · -áme · -áte · -ají",
  it: "-it / -et verbs: -ím · -íš · -í · -íme · -íte · -í",
  ovat: "-ovat verbs swap -ova- for -u-: -uju · -uješ · -uje · -ujeme · -ujete · -ují"
};
const SUBJ3 = [{ cz: "Pepík", en: "Pepík", p: 2, who: "he" }, { cz: "Paní Horáková", en: "Mrs Horáková", p: 2, who: "she" }, { cz: "Karel a Pepík", en: "Karel and Pepík", p: 5, who: "they" }];

const cz = s => `<span class="cz">${s}</span>`;
const low = s => s.charAt(0).toLowerCase() + s.slice(1);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
/* right answer plus n distinct wrong ones */
function withWrong(all, a, n) { return shuffle([a, ...shuffle([...new Set(all)].filter(x => x !== a)).slice(0, n)]); }
function mc(topic, czs, en, a, o, rule) { return { topic, kind: "mc", cz: czs, en, a, o, full: czs.replace("___", a), rule }; }
function build(topic, pr, words, en, distract, rule) {
  const full = [pr.cz, ...words].join(" ") + ".";
  const dropped = cap(words.join(" ")) + ".";
  const tiles = shuffle([pr.cz, ...words.flatMap(w => w.split(" ")), distract]);
  return { topic, kind: "build", tiles, ok: [full, dropped], full, en, rule: rule + ` (You can drop the pronoun: ${cz(dropped)})` };
}

function qByt() {
  const t = pick(["byt", "byt", "mit", "mit", "feel", "build"]), pr = pick(PRON), p = pr.p;
  if (t === "byt") {
    const [c, e] = pick(BYT_C), a = BYT[p];
    return mc("byt", `${pr.cz} ___ ${c}.`, `${pr.en} ${BE_EN[p]} ${e}.`, a, withWrong(BYT, a, 3), `${low(pr.cz)} → ${cz(a)}. být: jsem · jsi · je · jsme · jste · jsou`);
  }
  if (t === "mit") {
    const [c, e] = pick(MIT_C), a = MIT[p];
    return mc("byt", `${pr.cz} ___ ${c}.`, `${pr.en} ${p === 2 ? "has" : "have"} ${e}.`, a, withWrong(MIT, a, 3), `${low(pr.cz)} → ${cz(a)}. mít: mám · máš · má · máme · máte · mají`);
  }
  if (t === "feel") {
    const [c, e] = pick(FEEL_C), a = MIT[p];
    return mc("byt", `${pr.cz} ___ ${c}.`, `${pr.en} ${BE_EN[p]} ${e}.`, a, shuffle([a, BYT[p], ...withWrong(MIT, a, 2).filter(x => x !== a).slice(0, 2)]),
      `Czech <i>has</i> hunger and thirst: ${cz(`${low(pr.cz)} ${a} ${c}`)} (mít, not být).`);
  }
  const useMit = Math.random() < .5;
  if (useMit) {
    const [c, e] = pick(MIT_C);
    return build("byt", pr, [MIT[p], c], `${pr.en} ${p === 2 ? "has" : "have"} ${e}.`, MIT[(p + 2) % 6], `${low(pr.cz)} → ${cz(MIT[p])}.`);
  }
  const [c, e] = pick(BYT_C);
  return build("byt", pr, [BYT[p], c], `${pr.en} ${BE_EN[p]} ${e}.`, BYT[(p + 3) % 6], `${low(pr.cz)} → ${cz(BYT[p])}.`);
}

function whyGender(n) {
  const [w, , g, sp] = n;
  if (sp === "e") return g === "f" ? `${cz(w)} ends in -e but is feminine (-e nouns are tricky: learn each with ten / ta / to)`
    : `${cz(w)} ends in -e and is neuter (most -e nouns are, but not ta kaple)`;
  if (sp === "c") return `${cz(w)} is feminine though it ends in a consonant (learn it with ta)`;
  return { m: `${cz(w)} ends in a consonant → masculine`, f: `${cz(w)} ends in -a → feminine`, n: `${cz(w)} ends in -o → neuter` }[g];
}
function qRod() {
  const n = pick(NOUNS), [w, en, g] = n, t = pick(["dem", "dem", "pred", "attr"]);
  if (t === "dem") return mc("rod", `___ ${w}`, `the ${en} (ten = m · ta = f · to = n)`, DEM[g], ["ten", "ta", "to"], `${whyGender(n)}: ${cz(DEM[g] + " " + w)}.`);
  const [st, aen] = pick(ADJ), a = st + END[g], o = ["ý", "á", "é"].map(e => st + e);
  if (t === "pred") return mc("rod", `${cap(DEM[g])} ${w} je ___.`, `The ${en} is ${aen}.`, a, o, `${whyGender(n)} → ${cz(a)}. Endings: -ý (m) · -á (f) · -é (n).`);
  return mc("rod", `___ ${w}`, `a ${aen} ${en}`, a, o, `${whyGender(n)} → ${cz(a + " " + w)}. Endings: -ý (m) · -á (f) · -é (n).`);
}

function qSloveso() {
  const v = pick(VERBS), t = pick(["pron", "pron", "pron", "name", "build"]);
  const sub = t === "name" ? pick(SUBJ3) : pick(PRON), p = sub.p, a = v.f[p];
  const en = `${sub.en} ${p === 2 ? v.en[1] : v.en[0]} ${v.en[2]}.`;
  const rule = `${t === "name" ? `${sub.cz} (${sub.who})` : low(sub.cz)} → ${cz(a)}. ${CLS_RULE[v.cls]}`;
  if (t === "build" && sub.cz !== "On" && sub.cz !== "Ona") {
    const wrong = v.f.find((f, i) => i !== p && f !== a);
    return build("sloveso", sub, [a, v.obj], en, wrong, `${low(sub.cz)} → ${cz(a)}. ${CLS_RULE[v.cls]}`);
  }
  return mc("sloveso", `${sub.cz} ___ ${v.obj}.`, en, a, withWrong(v.f, a, 3), rule);
}

/* ---------- accusative: what you order, have or want ---------- */
/* feminine: nominative, accusative, instrumental (wrong here), vocative (wrong here), English */
const ACC_F = [["polévka", "polévku", "polévkou", "polévko", "soup"], ["káva", "kávu", "kávou", "kávo", "coffee"], ["voda", "vodu", "vodou", "vodo", "water"],
  ["limonáda", "limonádu", "limonádou", "limonádo", "lemonade"], ["klobása", "klobásu", "klobásou", "klobáso", "a sausage"], ["houba", "houbu", "houbou", "houbo", "a mushroom"]];
/* masculine living things add -a: nominative, accusative, dative, vocative */
const ACC_LIVE = [["pes", "psa", "psu", "pse", "a dog"], ["kapr", "kapra", "kaprovi", "kapře", "a carp"], ["bratr", "bratra", "bratrovi", "bratře", "a brother"], ["kocour", "kocoura", "kocourovi", "kocoure", "a tomcat"]];
/* masculine things and neuter nouns do not change: the form you want, then two forms that are wrong here */
const ACC_THING = [["čaj", "čajem", "čaju", "tea"], ["chléb", "chlebem", "chlebu", "bread"], ["guláš", "gulášem", "gulášu", "goulash"], ["pivo", "pivem", "pivu", "beer"], ["jablko", "jablkem", "jablku", "an apple"]];
const ACC_ONE = [["polévka", "jednu", ["jedna", "jednu", "jedno"], "polévku", "soup", "f"], ["káva", "jednu", ["jedna", "jednu", "jedno"], "kávu", "coffee", "f"],
  ["čaj", "jeden", ["jeden", "jednu", "jedno"], "čaj", "tea", "m"], ["guláš", "jeden", ["jeden", "jednu", "jedno"], "guláš", "goulash", "m"],
  ["pivo", "jedno", ["jeden", "jednu", "jedno"], "pivo", "beer", "n"], ["jablko", "jedno", ["jeden", "jednu", "jedno"], "jablko", "an apple", "n"]];
const ACC_FRAME = [["Dám si", "I'll have"], ["Chci", "I want"], ["Mám", "I have"]];

function qAkuz() {
  const t = pick(["fem", "fem", "fem", "live", "live", "thing", "thing", "one", "one", "build"]), [fr, fen] = pick(ACC_FRAME);
  if (t === "fem" || t === "build") {
    const [nom, acc, ins, voc, en] = pick(ACC_F);
    if (t === "build") {
      const full = `${fr} ${acc}.`, words = fr.split(" ").concat(acc);
      return { topic: "akuz", kind: "build", tiles: shuffle([...words, nom]), ok: [full], full, en: `${fen} ${en}.`,
        rule: `${nom} is feminine: -a → -u after the verb: ${cz(acc)}. (Wrong tile: ${cz(nom)} is the plain form.)` };
    }
    return mc("akuz", `${fr} ___.`, `${fen} ${en}.`, acc, shuffle([nom, acc, ins, voc]),
      `${nom} is feminine: the thing you order, have or want takes the accusative, -a → -u: ${cz(acc)}.`);
  }
  if (t === "live") {
    const [nom, acc, dat, voc, en] = pick(ACC_LIVE);
    return mc("akuz", `Mám ___.`, `I have ${en}.`, acc, shuffle([nom, acc, dat, voc]),
      `A masculine <i>living</i> thing adds -a in the accusative: ${cz(nom + " → " + acc)}. (Masculine <i>things</i> don't change.)`);
  }
  if (t === "thing") {
    const [nom, ins, dat, en] = pick(ACC_THING);
    return mc("akuz", `${fr} ___.`, `${fen} ${en}.`, nom, shuffle([nom, ins, dat]),
      `${nom} is a masculine thing or a neuter noun, so the accusative looks the same as the plain form: ${cz(nom)}.`);
  }
  const [nom, one, opts, acc, en, g] = pick(ACC_ONE);
  return mc("akuz", `Dám si ___ ${acc}.`, `I'll have one ${en}.`, one, shuffle(opts),
    `${nom} is ${GEND[g]}: ${cz(one + " " + acc)}. jeden (m) · jedna → jednu (f, accusative) · jedno (n).`);
}

/* ---------- vocative: calling someone ---------- */
/* name, calling them, three wrong forms, the rule in a few words */
const VOC = [
  ["Karel", "Karle", ["Karel", "Karele", "Karlo"], "Karel drops its loose -e- and adds -e: Karle"],
  ["Petr", "Petře", ["Petr", "Petre", "Petru"], "Petr → Petře (-r becomes -ře)"],
  ["Pepík", "Pepíku", ["Pepík", "Pepíke", "Pepíka"], "a final -k takes -u: Pepíku"],
  ["Tomáš", "Tomáši", ["Tomáš", "Tomáše", "Tomášu"], "a soft ending (-š) takes -i: Tomáši"],
  ["Daren", "Darene", ["Daren", "Darena", "Darenu"], "most men's names add -e: Darene"],
  ["Jana", "Jano", ["Jana", "Janu", "Jane"], "-a → -o: Jano"],
  ["babička", "babičko", ["babička", "babičku", "babičke"], "-a → -o: babičko"],
  ["děda", "dědo", ["děda", "dědu", "děde"], "-a → -o: dědo"],
  ["máma", "mámo", ["máma", "mámu", "máme"], "-a → -o: mámo"]
];
const VOC_FRAME = [["___, pojď sem!", "Come here!"], ["Ahoj, ___!", "Hi!"], ["___, počkej!", "Wait!"], ["Dobrou noc, ___!", "Good night!"]];
function qVokativ() {
  const [nom, voc, wrong, rule] = pick(VOC), [fr, fen] = pick(VOC_FRAME);
  return mc("vok", fr, `Calling ${nom}: "${fen}"`, voc, shuffle([voc, ...wrong]), `Calling someone takes the vocative: ${rule}.`);
}

const MIXES = {};
const QGEN = { byt: qByt, rod: qRod, sloveso: qSloveso, akuz: qAkuz, vok: qVokativ };
/* a fresh question for a topic, avoiding the last few. "mix" (the training dummy) draws from the first three topics, no build tiles;
   "bossmix" (the Queen of the Wisps) draws from every chapter 1 topic, build tiles included */
const MIX = ["byt", "rod", "sloveso"], BOSS1 = [...MIX, "akuz", "vok"];
Object.assign(MIXES, { mix: MIX, bossmix: BOSS1 });
function makeQuestion(topic, recent) {
  for (let i = 0; i < 30; i++) {
    const tp = MIXES[topic] ? pick(MIXES[topic]) : topic;
    const q = QGEN[tp]();
    if (topic === "mix" && q.kind === "build") continue;
    const key = q.full;
    if (recent.includes(key) && i < 29) continue;
    recent.push(key); if (recent.length > 8) recent.shift();
    return q;
  }
}
