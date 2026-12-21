/* Vzpomínky – the English version: crystal lessons, battle questions and the pub menu. Explanations are in Czech. */
"use strict";
if (EN) {
  LESSONS.splice(0, LESSONS.length,
    { cz: "Being polite", en: "Zdvořilost bez vykání", cards: [
      { h: "Jen jedno „you“", p: `Angličtina netyká ani nevyká. <b>you</b> je ty i vy, pro dítě i pro starostu. Zdvořilost proto poznáš podle jiných slov.` },
      { h: "please a thank you", p: `České „prosím“ má víc podob. Vyber podle situace.`, t: [["", "anglicky"], ["prosba", "please"], ["když něco podávám", "Here you are."], ["když někdo děkuje", "You're welcome."], ["když neslyším", "Pardon? / Sorry?"]] },
      { h: "Neříkej „I want“", p: `<b>I want</b> zní jako rozkaz. Slušně je <b>I'd like</b> (I would like – chtěl bych) nebo <b>Can I have…?</b>`, ex: [["I'd like a coffee, please.", "Dal bych si kávu, prosím."], ["Can I have the bill, please?", "Můžu dostat účet, prosím?"]] },
      { h: "Mr, Mrs, a křestní jména", p: `<b>Mr</b> (pan) a <b>Mrs</b> (paní) jen s příjmením: <i>Mrs Harper</i>. Křestním jménem se lidé oslovují mnohem dřív než v Česku a jméno se nikdy neskloňuje.` }],
      check: { q: "V kavárně: Dal bych si čaj.", o: ["I'd like a tea, please.", "I like a tea, please.", "I want tea."], a: "I'd like a tea, please.", rule: `<span class="cz">I'd like</span> = chtěl bych. <span class="cz">I like</span> = mám rád.` } },

    { cz: "To be and to have", en: "Být a mít", cards: [
      { h: "to be – být", p: `Nejdůležitější a nejnepravidelnější sloveso. V řeči se skoro vždycky zkracuje.`, t: [["", "celé", "zkráceně"], ["já", "I am", "I'm"], ["ty / vy", "you are", "you're"], ["on, ona, to", "he / she / it is", "he's / she's / it's"], ["my, oni", "we / they are", "we're / they're"]] },
      { h: "Podmět tam musí být", p: `Čeština řekne „Je zima“. Angličtina potřebuje, aby <i>něco</i> bylo: <b>It is cold.</b> Podmět nikdy nevynechávej.`, ex: [["It's cold.", "Je zima."], ["She's at home.", "Je doma."]] },
      { h: "Co máme, a co jsme", p: `Hlad, žízeň i věk v češtině <i>máme</i> nebo nám <i>je</i>. Anglicky <b>jsme</b>.`, ex: [["I'm hungry.", "Mám hlad."], ["I'm thirsty.", "Mám žízeň."], ["I'm thirty.", "Je mi třicet."]] },
      { h: "to have – mít", p: `<b>I have</b> i <b>I've got</b> znamená mám. U he / she / it je <b>has</b>. Otázka: <b>Have you got…?</b> nebo <b>Do you have…?</b>`, ex: [["She has a dog.", "Má psa."], ["Have you got a car?", "Máš auto?"]] }],
      check: { q: "Mám hlad.", o: ["I'm hungry.", "I have hungry.", "I have hunger."], a: "I'm hungry.", rule: `Anglicky hladový <i>jsem</i>: <span class="cz">I'm hungry.</span>` } },

    { cz: "Articles", en: "Členy a, an, the", cards: [
      { h: "K čemu jsou", p: `Čeština členy nemá, a tak na ně zapomínáme. <b>a</b> = nějaký, jeden z mnoha. <b>the</b> = ten konkrétní, oba víme který.`, ex: [["I can see a dog.", "Vidím (nějakého) psa."], ["The dog is big.", "Ten pes je velký."]] },
      { h: "a, nebo an?", p: `Rozhoduje <b>výslovnost</b>, ne písmeno. Před samohláskou <b>an</b>, jinak <b>a</b>.`, t: [["", "a", "an"], ["", "a dog", "an apple"], ["", "a house", "an hour (h se nečte)"], ["", "a university [ju]", "an egg"]] },
      { h: "Co se nedá počítat", p: `water, bread, money, time, information… nemají <b>a</b> ani množné číslo. Použij <b>some</b> nebo nic.`, ex: [["I need some water.", "Potřebuju vodu."], ["Money isn't everything.", "Peníze nejsou všechno."]] },
      { h: "Podruhé už the", p: `Když věc poprvé zmíníš, je <b>a</b>. Od té chvíle je známá: <b>the</b>. A jedinečné věci mají <b>the</b> vždycky: <i>the sun, the moon</i>.` }],
      check: { q: "She is eating ___ apple.", o: ["an", "a", "the an"], a: "an", rule: `apple začíná samohláskou a je to nějaké jedno jablko: <span class="cz">an apple</span>.` } },

    { cz: "The present simple", en: "Přítomný čas prostý", cards: [
      { h: "Skoro žádné koncovky", p: `České sloveso má šest tvarů, anglické dva. <b>-s</b> dostane jen he / she / it.`, t: [["I, you, we, they", "work"], ["he, she, it", "works"]] },
      { h: "Zápor: don't a doesn't", p: `„Ne-“ nestačí přilepit. Potřebuješ pomocné sloveso. A když je v něm <b>doesn't</b>, sloveso už <b>-s</b> nemá.`, ex: [["I don't work here.", "Nepracuju tady."], ["He doesn't like fish.", "Nemá rád ryby."]] },
      { h: "Jeden zápor stačí", p: `Česky „Nikdo nic neví“ má tři zápory. Anglicky jen jeden: <b>Nobody knows anything.</b>`, ex: [["I don't know anything.", "Nic nevím."], ["She never eats meat.", "Nikdy nejí maso."]] },
      { h: "Pořád, nebo právě teď?", p: `<b>I work</b> = obecně, pravidelně. <b>I'm working</b> = zrovna teď. Čeština to rozlišuje jen slovy.`, ex: [["I read every day.", "Čtu každý den."], ["I'm reading now.", "Teď čtu."]] }],
      check: { q: "He ___ coffee. (Nepije kávu.)", o: ["doesn't drink", "don't drink", "doesn't drinks"], a: "doesn't drink", rule: `he → doesn't, a sloveso zůstane v základním tvaru: <span class="cz">doesn't drink</span>.` } },

    { cz: "Questions", en: "Otázky", cards: [
      { h: "Nestačí zvednout hlas", p: `Česky stačí intonace: „Máš čas?“ Anglicky se mění <b>slovosled</b>: něco musí jít před podmět.` },
      { h: "S být, can, will: prohoď", p: `Sloveso a podmět si vymění místo.`, ex: [["You are tired. → Are you tired?", "Jsi unavený?"], ["She can swim. → Can she swim?", "Umí plavat?"]] },
      { h: "Jinak přidej do / does", p: `Obyčejná slovesa si pomáhají. <b>does</b> vezme <b>-s</b> na sebe, takže sloveso je bez něj.`, ex: [["Do you like tea?", "Máš rád čaj?"], ["Does she live here?", "Bydlí tady?"]] },
      { h: "What, where, when…", p: `Tázací slovo jde úplně dopředu, zbytek je stejný. Krátká odpověď opakuje pomocné sloveso: <i>Yes, I do. No, she doesn't.</i>`, ex: [["Where do you live?", "Kde bydlíš?"], ["What does he want?", "Co chce?"]] }],
      check: { q: "Kde pracuje? (ona)", o: ["Where does she work?", "Where she works?", "Where does she works?"], a: "Where does she work?", rule: `Přidej does, -s se přesune na něj: <span class="cz">Where does she work?</span>` } },

    { cz: "The past simple", en: "Minulý čas", cards: [
      { h: "Pravidelně: -ed", p: `Přidej <b>-ed</b> a máš hotovo pro všechny osoby. Rod nehraje roli: přišel i přišla je stejné.`, ex: [["I worked yesterday.", "Včera jsem pracoval(a)."], ["She lived here.", "Bydlela tady."]] },
      { h: "Nepravidelná nazpaměť", p: `Ta nejčastější jsou bohužel nepravidelná.`, t: [["", "teď", "minule"], ["jít", "go", "went"], ["mít", "have", "had"], ["vidět", "see", "saw"], ["koupit", "buy", "bought"], ["přijít", "come", "came"], ["najít", "find", "found"]] },
      { h: "was a were", p: `Jen být má dva tvary: <b>I / he / she / it was</b>, <b>you / we / they were</b>.`, ex: [["I was at home.", "Byl(a) jsem doma."], ["They were tired.", "Byli unavení."]] },
      { h: "Otázka a zápor: did", p: `<b>did</b> nese minulost za sloveso. To pak zůstane v základním tvaru.`, ex: [["Did you see it?", "Viděl(a) jsi to?"], ["I didn't go.", "Nešel / nešla jsem."]] }],
      check: { q: "Včera jsem ho neviděl.", o: ["I didn't see him yesterday.", "I didn't saw him yesterday.", "I not saw him yesterday."], a: "I didn't see him yesterday.", rule: `Minulost je už v didn't, sloveso je v základním tvaru: <span class="cz">didn't see</span>.` } });

  Object.assign(TOPICS, { byt: { cz: "to be & to have", en: "být a mít" }, rod: { cz: "articles", en: "členy" }, sloveso: { cz: "present simple", en: "přítomný čas" },
    akuz: { cz: "questions", en: "otázky" }, vok: { cz: "past simple", en: "minulý čas" } });

  /* [sentence, Czech, right answer, wrong answers, rule] */
  const cz2 = s => cz(s);
  const BANK = {
    byt: [
      ["I ___ at home.", "Jsem doma.", "am", ["is", "are", "have"], `I → ${cz2("am")}.`],
      ["She ___ in the forest.", "Je v lese. (ona)", "is", ["are", "am", "has"], `he / she / it → ${cz2("is")}.`],
      ["They ___ in the pub.", "Jsou v hospodě.", "are", ["is", "am", "be"], `we / you / they → ${cz2("are")}.`],
      ["We ___ very tired.", "Jsme moc unavení.", "are", ["is", "have", "am"], `we → ${cz2("are")}. Unavený se „je“.`],
      ["I ___ hungry.", "Mám hlad.", "am", ["have", "has", "is"], `Hlad se anglicky nemá, hladový se je: ${cz2("I am hungry")}.`],
      ["He ___ thirsty.", "Má žízeň. (on)", "is", ["has", "have", "are"], `Žízeň se nemá: ${cz2("he is thirsty")}.`],
      ["She ___ a dog.", "Má psa. (ona)", "has", ["have", "is", "haves"], `he / she / it → ${cz2("has")}.`],
      ["We ___ a big house.", "Máme velký dům.", "have", ["has", "are", "having"], `we → ${cz2("have")}. Jen he / she / it má has.`],
      ["___ is cold today.", "Dnes je zima.", "It", ["There", "He", "This day"], `Podmět nejde vynechat: ${cz2("It is cold.")}`],
      ["My sister ___ thirty.", "Sestře je třicet.", "is", ["has", "have", "are"], `Věk se „je“: ${cz2("She is thirty.")}`],
      ["You ___ right.", "Máš pravdu.", "are", ["have", "is", "has"], `Mít pravdu = ${cz2("to be right")}.`],
      ["Joe ___ got a ball.", "Pepík má míč.", "has", ["have", "is", "does"], `Joe = he → ${cz2("has got")}.`]],
    rod: [
      ["I can see ___ apple.", "Vidím jablko.", "an", ["a", "some"], `Před samohláskou ${cz2("an")}: an apple.`],
      ["He has ___ dog.", "Má psa.", "a", ["an", "some"], `Jeden nějaký pes, začíná souhláskou: ${cz2("a dog")}.`],
      ["Wait ___ hour, please.", "Počkej hodinu, prosím.", "an", ["a", "the an"], `V hour se h nečte, zní „auer“: ${cz2("an hour")}.`],
      ["I need ___ water.", "Potřebuju vodu.", "some", ["a", "an"], `Voda se nepočítá, žádné a: ${cz2("some water")}.`],
      ["___ sun is hot.", "Slunce hřeje.", "The", ["A", "An"], `Slunce je jen jedno: ${cz2("the sun")}.`],
      ["She has ___ umbrella.", "Má deštník.", "an", ["a", "some"], `umbrella začíná samohláskou: ${cz2("an umbrella")}.`],
      ["It is ___ university.", "Je to univerzita.", "a", ["an", "some"], `university zní „ju…“, to není samohláska: ${cz2("a university")}.`],
      ["We need ___ bread.", "Potřebujeme chleba.", "some", ["a", "an"], `bread je nepočitatelné: ${cz2("some bread")}.`],
      ["I have a cat. ___ cat is black.", "Mám kočku. Ta kočka je černá.", "The", ["A", "An"], `Podruhé už víme, která: ${cz2("the cat")}.`],
      ["He is ___ teacher.", "Je učitel.", "a", ["an", "some"], `U povolání musí být člen: ${cz2("a teacher")}.`],
      ["I would like ___ egg.", "Dal bych si vejce.", "an", ["a", "the an"], `egg začíná samohláskou: ${cz2("an egg")}.`],
      ["Can you close ___ door?", "Můžeš zavřít dveře?", "the", ["a", "an"], `Oba víme, které dveře: ${cz2("the door")}.`]],
    sloveso: [
      ["She ___ in the forest.", "Pracuje v lese. (ona)", "works", ["work", "working", "is work"], `he / she / it → -s: ${cz2("she works")}.`],
      ["They ___ English.", "Mluví anglicky. (oni)", "speak", ["speaks", "speaking", "are speak"], `they → bez -s: ${cz2("they speak")}.`],
      ["He ___ like fish.", "Nemá rád ryby.", "doesn't", ["don't", "isn't", "not"], `Zápor u he: ${cz2("doesn't")}.`],
      ["I ___ understand.", "Nerozumím.", "don't", ["doesn't", "am not", "not"], `Zápor u I: ${cz2("don't")}.`],
      ["He doesn't ___ here.", "Nebydlí tady.", "live", ["lives", "living", "to live"], `Po doesn't je základní tvar: ${cz2("doesn't live")}.`],
      ["Mrs Harper ___ soup.", "Paní Harper vaří polévku. (často)", "cooks", ["cook", "cooking", "to cook"], `Mrs Harper = she → ${cz2("cooks")}.`],
      ["Nobody ___ anything.", "Nikdo nic neví.", "knows", ["doesn't know", "don't know", "know"], `Jen jeden zápor: ${cz2("Nobody knows anything.")}`],
      ["Look! It ___ now.", "Podívej! Teď sněží.", "is snowing", ["snows", "snow", "is snow"], `Právě teď = am / is / are + -ing: ${cz2("is snowing")}.`],
      ["I ___ coffee every morning.", "Každé ráno piju kávu.", "drink", ["am drinking", "drinks", "drinking"], `Pravidelně → prostý čas: ${cz2("I drink")}.`],
      ["Charlie ___ TV.", "Karel se dívá na televizi. (často)", "watches", ["watch", "watchs", "watching"], `Po -ch se přidává -es: ${cz2("watches")}.`],
      ["B:He doesn't work here", "Nepracuje tady. (on)", "works", null, `doesn't + základní tvar: ${cz2("doesn't work")}.`],
      ["B:I don't know anything", "Nic nevím.", "nothing", null, `Jeden zápor stačí: don't + ${cz2("anything")}.`]],
    akuz: [
      ["___ you like tea?", "Máš rád čaj?", "Do", ["Does", "Are", "Is"], `like je obyčejné sloveso, you → ${cz2("Do")}.`],
      ["___ she live here?", "Bydlí tady? (ona)", "Does", ["Do", "Is", "Has"], `she → ${cz2("Does")}, sloveso pak bez -s.`],
      ["___ you hungry?", "Máš hlad?", "Are", ["Do", "Have", "Is"], `hungry je přídavné jméno → být: ${cz2("Are you hungry?")}`],
      ["Where ___ he work?", "Kde pracuje? (on)", "does", ["do", "is", "are"], `he → ${cz2("does")}: Where does he work?`],
      ["What ___ you want?", "Co chceš?", "do", ["does", "are", "is"], `you → ${cz2("do")}: What do you want?`],
      ["Does he ___ English?", "Mluví anglicky? (on)", "speak", ["speaks", "speaking", "to speak"], `-s už má does: ${cz2("Does he speak…?")}`],
      ["___ I have a coffee, please?", "Můžu dostat kávu, prosím?", "Can", ["Do", "Am", "Have"], `Prosba: ${cz2("Can I have…?")}`],
      ["How much ___ it cost?", "Kolik to stojí?", "does", ["do", "is", "has"], `it → ${cz2("does")}: How much does it cost?`],
      ["Where ___ you from?", "Odkud jsi?", "are", ["do", "is", "come"], `Tady je sloveso být: ${cz2("Where are you from?")}`],
      ["B:Do you speak English", "Mluvíš anglicky?", "Are", null, `Obyčejné sloveso → Do: ${cz2("Do you speak…?")}`, "?"],
      ["B:Where does she live", "Kde bydlí? (ona)", "lives", null, `does nese -s, sloveso ne: ${cz2("does she live")}.`, "?"],
      ["B:Can you help me", "Můžeš mi pomoct?", "to", null, `Po can je sloveso bez to: ${cz2("help")}.`, "?"]],
    vok: [
      ["Yesterday I ___ to the shop.", "Včera jsem šel do obchodu.", "went", ["go", "goed", "gone"], `go → ${cz2("went")}.`],
      ["She ___ a carp.", "Koupila kapra.", "bought", ["buyed", "buy", "brought"], `buy → ${cz2("bought")}. (brought je od bring – přinést)`],
      ["We ___ very happy.", "Byli jsme moc šťastní.", "were", ["was", "are been", "did"], `we → ${cz2("were")}.`],
      ["I ___ at home yesterday.", "Včera jsem byl doma.", "was", ["were", "am", "did"], `I → ${cz2("was")}.`],
      ["Did you ___ the snow?", "Viděl jsi ten sníh?", "see", ["saw", "seen", "sees"], `Po did je základní tvar: ${cz2("Did you see…?")}`],
      ["He ___ not come.", "Nepřišel.", "did", ["does", "was", "has"], `Minulý zápor: ${cz2("did not")} = didn't.`],
      ["They ___ the key.", "Našli klíč.", "found", ["finded", "find", "founded"], `find → ${cz2("found")}.`],
      ["Charlie ___ yesterday.", "Karel včera pracoval.", "worked", ["works", "did worked", "was work"], `Pravidelné sloveso: ${cz2("work + ed")}.`],
      ["I ___ a big dog.", "Viděl jsem velkého psa.", "saw", ["seed", "see", "sawed"], `see → ${cz2("saw")}.`],
      ["She ___ a cold.", "Měla rýmu.", "had", ["haved", "has got", "was"], `have → ${cz2("had")}.`],
      ["B:I didn't see him", "Neviděl jsem ho.", "saw", null, `Po didn't je základní tvar: ${cz2("see")}.`],
      ["B:We went to the forest", "Šli jsme do lesa.", "goed", null, `go → ${cz2("went")}.`]]
  };
  const ask = topic => () => {
    const [s, c, a, wrong, rule, end] = pick(BANK[topic]);
    if (!wrong) { const full = s.slice(2) + (end || "."); return { topic, kind: "build", tiles: shuffle([...s.slice(2).split(" "), a]), ok: [full], full, en: c, rule }; }
    return { topic, kind: "mc", cz: s, en: X(c), a, o: shuffle([a, ...wrong]), full: s.replace("___", a), rule: X(rule) };
  };
  for (const k in BANK) QGEN[k] = ask(k);

  /* the pub: nom on the menu, acc after I'd like, bad a typical mistake */
  const N = (n, w) => `Před samohláskou ${C("an")}, jinak ${C("a")}: ${C(w)}.`;
  const ORD = w => `Druh jídla stojí <b>před</b> podstatným jménem a je v jednotném čísle: ${C(w)}.`;
  const OF = w => `Porce se pojí s ${C("of")}: ${C(w)}.`;
  const d = (id, sec, nom, en, acc, bad, why, a, b, hp, ico, q) => ({ id, sec, nom, en, acc, bad, why, gl: "", kc: [a, b], hp, ico, ask: q });
  DISHES.splice(0, DISHES.length,
    d("beer", "piti", "beer", "pivo", "a beer", "an beer", N("a", "a beer"), 3, 5, 2, "🍺", "size"),
    d("lemonade", "piti", "lemonade", "limonáda", "a lemonade", "an lemonade", N("a", "a lemonade"), 3, 4, 3, "🥤", "ice"),
    d("water", "piti", "mineral water", "minerální voda", "a mineral water", "a water mineral", ORD("mineral water"), 2, 4, 3, "💧", "fizz"),
    d("tea", "piti", "black tea", "černý čaj", "a cup of tea", "a cup tea", OF("a cup of tea"), 2, 4, 3, "🍵", "milk"),
    d("coffee", "piti", "coffee", "káva", "a coffee", "an coffee", N("a", "a coffee"), 3, 5, 3, "☕", "milk"),
    d("juice", "piti", "apple juice", "jablečný džus", "an apple juice", "a apple juice", N("an", "an apple juice"), 3, 5, 3, "🧃", "ice"),
    d("mulled", "piti", "mulled wine", "svařené víno", "a glass of mulled wine", "a glass mulled wine", OF("a glass of mulled wine"), 4, 6, 4, "🍷", "cinnamon"),
    d("tomato", "polevky", "tomato soup", "rajská polévka", "the tomato soup", "the soup tomato", ORD("tomato soup"), 4, 6, 10, "🥣"),
    d("mushroom", "polevky", "mushroom soup", "houbová polévka", "the mushroom soup", "the mushrooms soup", ORD("mushroom soup"), 5, 7, 12, "🥣"),
    d("chickensoup", "polevky", "chicken soup", "kuřecí polévka", "the chicken soup", "the soup chicken", ORD("chicken soup"), 4, 6, 10, "🥣"),
    d("onion", "polevky", "onion soup", "cibulačka", "an onion soup", "a onion soup", N("an", "an onion soup"), 4, 6, 10, "🥣"),
    d("fish", "hlavni", "fish and chips", "ryba s hranolky", "the fish and chips", "the fishes and chip", `${C("fish")} má množné číslo stejné, ${C("chips")} jsou vždycky v množném: ${C("fish and chips")}.`, 12, 15, 20, "🐟"),
    d("beef", "hlavni", "roast beef", "hovězí pečeně", "the roast beef", "the beef roasted", ORD("roast beef"), 14, 18, 20, "🥩"),
    d("pie", "hlavni", "steak pie", "masový koláč", "a steak pie", "an steak pie", N("a", "a steak pie"), 12, 15, 20, "🥧"),
    d("chicken", "hlavni", "roast chicken", "pečené kuře", "the roast chicken", "the roast kitchen", `${C("chicken")} = kuře, ${C("kitchen")} = kuchyň. Pozor na pořadí hlásek.`, 12, 16, 20, "🍗"),
    d("sausages", "hlavni", "sausages and mash", "klobásy s bramborovou kaší", "the sausages and mash", "a sausages and mash", `${C("a")} je jen pro jednu věc. ${C("sausages")} je množné číslo: ${C("the sausages")}.`, 11, 14, 18, "🌭"),
    d("omelette", "hlavni", "omelette", "omeleta", "an omelette", "a omelette", N("an", "an omelette"), 9, 12, 16, "🍳"),
    d("potato", "hlavni", "jacket potato", "pečená brambora ve slupce", "a jacket potato", "a jacket potatoes", `Jeden kus: ${C("a potato")}. Víc: ${C("potatoes")} (-es, bez a).`, 9, 12, 16, "🥔"),
    d("applepie", "dezerty", "apple pie", "jablečný koláč", "a slice of apple pie", "a slice apple pie", OF("a slice of apple pie"), 5, 7, 6, "🥧"),
    d("icecream", "dezerty", "ice cream", "zmrzlina", "an ice cream", "a ice cream", N("an", "an ice cream"), 4, 6, 5, "🍨"),
    d("cake", "dezerty", "chocolate cake", "čokoládový dort", "a piece of chocolate cake", "a piece chocolate cake", OF("a piece of chocolate cake"), 5, 7, 6, "🍰"),
    d("pudding", "dezerty", "Christmas pudding", "vánoční puding", "the Christmas pudding", "the pudding of Christmas", ORD("Christmas pudding"), 6, 8, 8, "🍮"));
}
