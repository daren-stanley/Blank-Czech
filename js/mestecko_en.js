/* Vzpomínky – chapter 2 in the English version: replies, lessons and battle questions for a Czech speaker. Explanations are in Czech. */
"use strict";
if (EN) {
  const HM = ["Hm…", "Hm…"];
  Object.assign(EN_ASK, {
    "Promiň, nepamatuju si tě.": { ok: ["I'm sorry, I don't remember you."], no: [
      ["I'm sorry, I not remember you.", ...HM, `Zápor v přítomném čase tvoří ${C("don't")}: ${C("I <b>don't</b> remember")}.`],
      ["I'm sorry, I don't remind you.", "Remind me of what?", "Co mi nepřipomeneš?", `${C("remember")} = pamatovat si, ${C("remind")} = připomenout někomu.`]] },
    "Že budu mluvit česky.": { ok: ["That I would speak English."], no: [
      ["That I will to speak English.", ...HM, `Po ${C("will / would")} je sloveso bez ${C("to")}: ${C("I would speak")}.`],
      ["That I would speaking English.", ...HM, `Po ${C("would")} je základní tvar: ${C("speak")}, ne ${C("speaking")}.`]] },
    "Kde je Anička?": { ok: ["Where is Anička?"], no: [
      ["Where Anička is?", "Is that a question?", "To je otázka?", `V otázce jde sloveso před podmět: ${C("Where <b>is</b> Anička?")}`],
      ["Who is Anička?", "Your daughter!", "Tvoje dcera!", `${C("who")} = kdo, ${C("where")} = kde.`]] },
    "Pomohl mi strážník.": { ok: ["A policeman helped me."], no: [
      ["A policeman helped to me.", ...HM, `Pomoct <i>komu</i>, ale anglicky bez předložky: ${C("help me")}.`],
      ["A policeman help me.", "When?", "Kdy?", `Už se to stalo → minulý čas: ${C("help<b>ed</b>")}.`]] },
    "To je vzpomínka.": { ok: ["It's a memory."], no: [
      ["It's memory.", ...HM, `Jedna konkrétní vzpomínka potřebuje člen: ${C("<b>a</b> memory")}.`],
      ["It's a remember.", ...HM, `${C("remember")} je sloveso (pamatovat si). Vzpomínka je ${C("a memory")}.`]] },
    "Ještě nevím.": { ok: ["I don't know yet."], no: [
      ["I don't know already.", ...HM, `V záporu „ještě ne“ = ${C("not … yet")}. ${C("already")} = už.`],
      ["I still know.", "So you do know?", "Takže to víš?", `Tady chybí zápor: ${C("I <b>don't</b> know yet.")}`]] },
    "Promiňte, kde je kavárna?": { ok: ["Excuse me, where is the café?"], no: [
      ["Excuse me, where the café is?", ...HM, `Přímá otázka otáčí slovosled: ${C("where <b>is</b> the café?")}`],
      ["I'm sorry, where is café?", ...HM, `Oslovení cizího člověka: ${C("Excuse me")}. A konkrétní kavárna má člen: ${C("<b>the</b> café")}.`]] },
    "Rovně a potom doprava.": { ok: ["Straight on, then right."], no: [
      ["Straight on, then left.", "The bakery is on the left!", "Vlevo je pekárna!", `${C("right")} = vpravo, ${C("left")} = vlevo.`],
      ["Street on, then right.", "Which street?", "Která ulice?", `${C("straight on")} = rovně. ${C("street")} = ulice.`]] },
    "Ano, roznesu ho.": { ok: ["Yes, I will."], no: [
      ["Yes, I take.", ...HM, `Slib do budoucna: ${C("Yes, I <b>will</b>.")} A ${C("take")} by potřebovalo předmět (it).`],
      ["Yes, I do.", "Every day?", "Každý den?", `Na ${C("<b>Will</b> you…?")} odpovíš ${C("Yes, I <b>will</b>.")}`]] },
    "Nejdřív do školy.": { ok: ["To the school first."], no: [
      ["In the school first.", "Are you there already?", "Vy už tam jste?", `kam? → ${C("to")}, kde? → ${C("in / at")}: ${C("<b>to</b> the school")}.`],
      ["To the school at first.", ...HM, `Nejdřív v pořadí = ${C("first")}. ${C("at first")} = zpočátku.`]] },
    "Jsem z Lhoty.": { ok: ["I'm from Lhota."], no: [
      ["I'm to Lhota.", "Are you going there?", "Vy tam jdete?", `odkud? → ${C("from")}. ${C("to")} = do, kam.`],
      ["I from Lhota.", ...HM, `Věta potřebuje sloveso: ${C("I'<b>m</b> from Lhota.")}`]] },
    "Nesu chléb z pekárny.": { ok: ["I've got some bread from the bakery."], no: [
      ["I've got a bread from the bakery.", ...HM, `${C("bread")} je nepočitatelné: ${C("some bread")} nebo ${C("a loaf of bread")}.`],
      ["I've got some bread from bakery.", ...HM, `Konkrétní pekárna má člen: ${C("from <b>the</b> bakery")}.`]] },
    "Jdu do kavárny.": { ok: ["I'm going to the café."], no: [
      ["I'm going in the café.", ...HM, `Směr k cíli je ${C("to")}: ${C("going <b>to</b> the café")}.`],
      ["I go to the café.", "Every day?", "Každý den?", `Plán na teď: ${C("I'<b>m going</b>")}. ${C("I go")} = chodím pravidelně.`]] },
    "{Byl~Byla} jsem na radnici, v lékárně a ve škole.": { ok: ["I've been to the town hall, the pharmacy and the school."], no: [
      ["I've been in the town hall, the pharmacy and the school.", ...HM, `Někam zajít a vrátit se = ${C("have been <b>to</b>")}. Jediný případ, kdy je u be „to“!`],
      ["I've gone to the town hall, the pharmacy and the school.", "But you're here!", "Ale jste tady!", `${C("I've gone")} = {odešel~odešla} jsem a ještě tam jsem. Zpátky jsi: ${C("I've <b>been</b>")}.`]] },
    "Pro dceru.": { ok: ["It's for my daughter."], no: [
      ["It's for daughter.", "Whose daughter?", "Čí dceru?", `Angličtina říká, čí: ${C("for <b>my</b> daughter")}.`],
      ["It's to my daughter.", ...HM, `Dárek pro někoho: ${C("<b>for</b> my daughter")}. ${C("to")} je směr.`]] },
    "Má ráda koně.": { ok: ["She likes horses."], no: [
      ["She like horses.", ...HM, `he / she / it → ${C("-s")}: ${C("she like<b>s</b>")}.`],
      ["She likes horse.", "To eat?", "K jídlu?", `Obecně o všech koních → množné číslo: ${C("horses")}. ${C("horse")} bez členu by bylo maso.`]] },
    "Toho malého, prosím.": { ok: ["The small one, please."], no: [
      ["The small, please.", "The small what?", "Malý co?", `Přídavné jméno nestojí samo, doplň ${C("one")}: ${C("the small <b>one</b>")}.`],
      ["A small one, please.", "There's only this one.", "Je tu jen tenhle.", `Oba víme, který: ${C("<b>the</b> small one")}.`]] },
    "Dám si kávu a dort.": { ok: ["I'll have a coffee and a piece of cake.", "Nothing, thank you."], no: [["I'll have a coffee and a piece cake.", ...HM, `Kousek <i>čeho</i> → ${C("a piece <b>of</b> cake")}.`]] },
    "Dám si čaj a bábovku.": { ok: ["I'll have a tea and a slice of marble cake.", "Nothing, thank you."], no: [["I'll have a tea and a slice marble cake.", ...HM, `Plátek <i>čeho</i> → ${C("a slice <b>of</b> marble cake")}.`]] },
    "Dám si kakao a buchtu.": { ok: ["I'll have a cocoa and a sweet bun.", "Nothing, thank you."], no: [["I'll have a cocoa and an sweet bun.", ...HM, `${C("sweet")} začíná souhláskou: ${C("<b>a</b> sweet bun")}.`]] },
    "Ano, ale jsem nervózní.": { ok: ["Yes, but I'm nervous."], no: [
      ["Yes, but I have nervous.", ...HM, `Nervózní se „je“: ${C("I'<b>m</b> nervous")}.`],
      ["Yes, but I'm nervously.", ...HM, `Po ${C("I'm")} je přídavné jméno: ${C("nervous")}. ${C("nervously")} = nervózně.`]] },
    "{Byl~Byla} jsem u babičky.": { ok: ["I was at Grandma's."], no: [
      ["I was by Grandma's.", ...HM, `U někoho doma = ${C("<b>at</b> Grandma's")}.`],
      ["I were at Grandma's.", ...HM, `${C("I")} → ${C("was")}. ${C("were")} je pro you, we, they.`]] },
    "Mám pro tebe koníka.": { ok: ["I've got a little horse for you."], no: [
      ["I've got little a horse for you.", ...HM, `Člen stojí před přídavným jménem: ${C("<b>a</b> little horse")}.`],
      ["I've got a little house for you.", "A house?!", "Dům?!", `${C("horse")} = kůň, ${C("house")} = dům.`]] },
    "Jmenuje se Bubla.": { ok: ["His name is Bubbles.", "His name is Goulash."], no: [["My name is Goulash.", "You're Goulash?", "Ty jsi Guláš?", `${C("my")} = moje, ${C("his")} = jeho: ${C("<b>His</b> name is…")}`]] },
    "Ano, je tvůj.": { ok: ["Yes, it's yours."], no: [
      ["Yes, it's your.", "My what?", "Můj co?", `${C("your")} stojí před podstatným jménem, samo je ${C("your<b>s</b>")}.`],
      ["Yes, it's mine.", "No! Mine!", "Ne! Můj!", `${C("mine")} = můj, ${C("yours")} = tvůj.`]] },
    "Trochu. Na ten deštník.": { ok: ["A little. I remember the umbrella."], no: [
      ["A little. I remember on the umbrella.", "On it? Who was sitting there?", "Na něm? Kdo tam seděl?", `Vzpomínat <i>na</i>, ale anglicky bez předložky: ${C("remember the umbrella")}.`],
      ["Little. I remember the umbrella.", ...HM, `Trochu = ${C("<b>a</b> little")}. Bez členu ${C("little")} znamená „skoro nic“.`]] }
  });
  const OV = {
    "Mluvíš česky": ["You speak English", "Mluvíš anglicky"], "Ty mluvíš česky": ["You speak English", "Ty mluvíš anglicky"], "Anglicky ne": ["Not in Czech", "Česky ne"],
    "{Tatínek~Maminka} mluví česky": ["{Daddy~Mummy} speaks English", "{Tatínek~Maminka} mluví anglicky"], "Česky": ["In English", "Anglicky"],
    "Jak se řekne česky „home“": ["Can you say “at home” or just “home”", "Říká se „at home“, nebo jen „home“"], "Doma": ["At home", "Doma"], "Nebo domů": ["And just “home” when you're going there", "A jen „home“, když tam jdeš"],
    "Lidé čekají na chléb": ["People are waiting for their bread", "Lidé čekají na chléb"], "Kdo ti pomohl": ["Who helped you", "Kdo ti pomohl"],
    "Vrkú": ["Coo", "Vrkú"], "Vrkú, vrkú": ["Coo, coo", "Vrkú, vrkú"]
  };
  for (const [k, v] of Object.entries(OV)) EN_CHUNK[normKey(k)] = v;
  Object.assign(EN_TEXT, {
    "You didn't have to think. You don't know how you know.": "Ani jsi nemusel{~a} přemýšlet. Nevíš, odkud to víš.",
    "You promised to ask the way first. The policeman is by the bridge.": "Slíbil{~a} jsi, že se nejdřív zeptáš na cestu. Strážník je u mostu."
  });
  const WHO = { straznik: ["policeman", "strážník"], pekarka: ["baker", "pekařka"], hrackar: ["toy maker", "hračkář"], servirka: ["waitress", "servírka"], starostka: ["mayor", "starostka"], lekarnik: ["pharmacist", "lékárník"], ucitelka: ["teacher", "učitelka"], holub: ["pigeon", "holub z náměstí"] };
  for (const [id, [name, role]] of Object.entries(WHO)) Object.assign(NPCS[id], { name, role });
  const MO = {
    rarasek: ["Dust imp", "The dust imp keeps asking questions!", "Rarášek se pořád na něco ptá!", "The imp dissolved into dust.", "Rarášek se rozplynul v prachu."],
    meluzina: ["Wind lady", "The wind lady chases you here and there!", "Meluzína tě honí sem a tam!", "The wind died down.", "Vítr se uklidnil."],
    plivnik: ["Wet black hen", "The hen has stolen your yesterday!", "Plivník ti ukradl včerejšek!", "The hen has left your yesterday behind.", "Plivník utekl a včerejšek nechal tady."]
  };
  for (const [id, [n, i1, i2, w1, w2]] of Object.entries(MO)) Object.assign(MON[id], { name: n, intro: [i1, i2], win: [w1, w2] });
  Object.assign(TOPICS, { ot: { cz: "how much, how many", en: "kolik" }, kam: { cz: "in, at, to", en: "kde a kam" }, min: { cz: "present perfect", en: "předpřítomný čas" } });

  LESSONS.push(
    { cz: "How much, how many", en: "Kolik", cards: [
      { h: "Dvě slova pro „kolik“", p: `Rozhoduje, jestli se věc dá počítat. <b>how many</b> + množné číslo, <b>how much</b> + nepočitatelné.`, ex: [["How many eggs?", "Kolik vajec?"], ["How much water?", "Kolik vody?"]] },
      { h: "Cena je vždycky much", p: `Peníze se v angličtině nepočítají, proto <b>How much is it?</b> Pro víc věcí: <b>How much are they?</b>` },
      { h: "Hodně a málo", p: `Hodně je v běžné řeči <b>a lot of</b> pro všechno. Málo se zase dělí.`, t: [["", "počítám", "nepočítám"], ["hodně", "a lot of eggs", "a lot of water"], ["pár / trochu", "a few eggs", "a little water"], ["moc (příliš)", "too many eggs", "too much water"]] },
      { h: "some a any", p: `Ve větě <b>some</b>, v otázce a záporu <b>any</b>. Když něco nabízíš nebo o něco prosíš, zůstává <b>some</b>.`, ex: [["I've got some bread.", "Mám chleba."], ["Have you got any bread?", "Máte chleba?"], ["Would you like some tea?", "Dáte si čaj?"]] }],
      check: { q: "Kolik stojí ten chleba?", o: ["How much is the bread?", "How many is the bread?", "How much are the bread?"], a: "How much is the bread?", rule: `Cena → how much, bread je jednotné: <span class="cz">How much is the bread?</span>` } },
    { cz: "In, at, to", en: "Kde a kam", cards: [
      { h: "kam? skoro vždycky to", p: `Pohyb k cíli je <b>to</b>, ať česky říkáš do, na nebo k.`, ex: [["I'm going to the shop.", "Jdu do obchodu."], ["I'm going to the post office.", "Jdu na poštu."], ["Come to me.", "Pojď ke mně."]] },
      { h: "kde? in, on, at", p: `<b>in</b> = uvnitř, <b>on</b> = na povrchu, <b>at</b> = v místě jako bodu (kde se něco děje).`, ex: [["in the box", "v krabici"], ["on the table", "na stole"], ["at the bus stop", "na zastávce"]] },
      { h: "home je výjimka", p: `Jdu domů je <b>go home</b>, bez předložky. Jsem doma: <b>at home</b>. Podobně <i>here</i> a <i>there</i>: <b>Come here!</b>` },
      { h: "Been to", p: `Někde {byl~byla} jsem a už jsem zpátky: <b>I've been to London.</b> Jediný případ, kdy se u be objeví <b>to</b>.` }],
      check: { q: "Jdu domů.", o: ["I'm going home.", "I'm going to home.", "I'm going at home."], a: "I'm going home.", rule: `U home není předložka: <span class="cz">go home</span>.` } },
    { cz: "Present perfect", en: "Předpřítomný čas", cards: [
      { h: "Minulost, která platí teď", p: `<b>have / has</b> + třetí tvar slovesa. Říká, jaký má něco výsledek <i>teď</i>, ne kdy se to stalo.`, ex: [["I've lost my key.", "Ztratil(a) jsem klíč. (a pořád ho nemám)"], ["She has arrived.", "Přijela. (je tady)"]] },
      { h: "S časem v minulosti ne", p: `Jakmile řekneš kdy (<i>yesterday, in 2020, last week</i>), musí být prostý minulý čas.`, ex: [["I lost it yesterday.", "Včera jsem to ztratil(a)."]] },
      { h: "ever, never, already, yet", p: `Tahle slova si s ním rozumějí.`, ex: [["Have you ever seen the sea?", "Viděl(a) jsi někdy moře?"], ["I haven't eaten yet.", "Ještě jsem nejedl(a)."]] },
      { h: "Třetí tvary", p: `Pravidelná slovesa mají <b>-ed</b>. Nepravidelná nazpaměť.`, t: [["být", "been"], ["vidět", "seen"], ["jíst", "eaten"], ["ztratit", "lost"], ["najít", "found"], ["zapomenout", "forgotten"]] }],
      check: { q: "Ztratil jsem paměť. (a pořád ji nemám)", o: ["I've lost my memory.", "I'm lost my memory.", "I've lose my memory."], a: "I've lost my memory.", rule: `have + třetí tvar: <span class="cz">I've lost</span>.` } });

  const BANK = {
    ot: [
      ["How ___ eggs do you need?", "Kolik potřebujete vajec?", "many", ["much", "any", "lot"], `Vejce se počítají: ${cz("how many")}.`], ["How ___ water is there?", "Kolik je tam vody?", "much", ["many", "few", "lot"], `Voda se nepočítá: ${cz("how much")}.`],
      ["How ___ is it?", "Kolik to stojí?", "much", ["many", "cost", "money"], `Cena → ${cz("how much")}.`], ["Have you got ___ bread?", "Máte chleba?", "any", ["some a", "many", "a"], `Otázka → ${cz("any")}.`],
      ["I've got ___ bread.", "Mám chleba.", "some", ["any", "a", "many"], `Kladná věta → ${cz("some")}.`], ["I haven't got ___ time.", "Nemám čas.", "any", ["some", "no", "many"], `Zápor → ${cz("any")}.`],
      ["Only a ___ people came.", "Přišlo jen pár lidí.", "few", ["little", "much", "bit"], `Lidé se počítají: ${cz("a few")}.`], ["I need a ___ help.", "Potřebuju trochu pomoct.", "little", ["few", "many", "any"], `Pomoc se nepočítá: ${cz("a little")}.`],
      ["There's too ___ snow.", "Je tu moc sněhu.", "much", ["many", "lot", "few"], `Sníh se nepočítá: ${cz("too much")}.`], ["Would you like ___ tea?", "Dáte si čaj?", "some", ["any of", "a few", "many"], `Nabídka → ${cz("some")}.`],
      ["B:How much are the biscuits", "Kolik stojí ty sušenky?", "many", null, `Cena → ${cz("how much")}, biscuits jsou množné: ${cz("are")}.`, "?"], ["B:How many loaves have you got", "Kolik máte bochníků?", "much", null, `Bochníky se počítají: ${cz("how many")}.`, "?"]],
    kam: [
      ["I'm going ___ the school.", "Jdu do školy.", "to", ["in", "at", "on"], `kam? → ${cz("to")}.`], ["I'm ___ the bus stop.", "Jsem na zastávce.", "at", ["to", "in", "into"], `Místo jako bod: ${cz("at the bus stop")}.`],
      ["The cup is ___ the table.", "Hrnek je na stole.", "on", ["at", "to", "in"], `Na povrchu: ${cz("on")}.`], ["The bread is ___ the bag.", "Chleba je v tašce.", "in", ["at", "on", "to"], `Uvnitř: ${cz("in")}.`],
      ["Let's go ___.", "Pojďme domů.", "home", ["to home", "at home", "in home"], `${cz("go home")} je bez předložky.`], ["She is ___.", "Je doma.", "at home", ["home to", "in home", "to home"], `kde? → ${cz("at home")}.`],
      ["Come ___!", "Pojď sem!", "here", ["to here", "at here", "in here to"], `${cz("here")} nemá předložku.`], ["I've never been ___ London.", "Nikdy jsem nebyl v Londýně.", "to", ["in", "at", "on"], `Návštěva: ${cz("been to")}.`],
      ["We live ___ a small town.", "Bydlíme v malém městě.", "in", ["at", "to", "on"], `Uvnitř města: ${cz("in")}.`], ["Turn ___.", "Zahněte doprava.", "right", ["to right", "rightly", "in right"], `${cz("turn right")} je bez předložky.`],
      ["B:He is going to the pharmacy", "Jde do lékárny.", "in", null, `kam? → ${cz("to")}.`], ["B:We are at the station", "Jsme na nádraží.", "to", null, `kde? → ${cz("at")}.`]],
    min: [
      ["I ___ lost my key.", "Ztratil jsem klíč. (pořád ho nemám)", "have", ["am", "has", "did"], `I → ${cz("have")} + třetí tvar.`], ["She ___ arrived.", "Přijela. (je tady)", "has", ["have", "is", "did"], `she → ${cz("has")}.`],
      ["Have you ever ___ the sea?", "Viděl jsi někdy moře?", "seen", ["saw", "see", "seeing"], `Třetí tvar od see: ${cz("seen")}.`], ["I ___ him yesterday.", "Viděl jsem ho včera.", "saw", ["have seen", "seen", "has seen"], `yesterday → prostý minulý čas: ${cz("saw")}.`],
      ["We haven't eaten ___.", "Ještě jsme nejedli.", "yet", ["already", "still", "ever"], `Ještě ne = ${cz("not … yet")}.`], ["I have ___ been there.", "Nikdy jsem tam nebyl.", "never", ["ever", "not never", "yet"], `Jeden zápor stačí: ${cz("have never been")}.`],
      ["He has ___ my name.", "Zapomněl moje jméno.", "forgotten", ["forgot", "forget", "forgetted"], `Třetí tvar: ${cz("forgotten")}.`], ["They have ___ the dog!", "Našli psa!", "found", ["find", "finded", "founded"], `Třetí tvar od find: ${cz("found")}.`],
      ["She ___ here last week.", "Minulý týden tu byla.", "was", ["has been", "were", "is been"], `last week → minulý čas: ${cz("was")}.`], ["I've ___ paid.", "Už jsem zaplatil.", "already", ["yet", "ever", "still"], `Už = ${cz("already")}.`],
      ["B:I have lost my memory", "Ztratil jsem paměť. (a nemám ji)", "am", null, `have + třetí tvar: ${cz("have lost")}.`], ["B:Have you found it", "Našel jsi to? (máš to?)", "find", null, `have + třetí tvar: ${cz("found")}.`, "?"]]
  };
  for (const k in BANK) QGEN[k] = () => {
    const [s, c, a, wrong, rule, end] = pick(BANK[k]);
    if (!wrong) { const full = s.slice(2) + (end || "."); return { topic: k, kind: "build", tiles: shuffle([...s.slice(2).split(" "), a]), ok: [full], full, en: c, rule }; }
    return { topic: k, kind: "mc", cz: s, en: X(c), a, o: shuffle([a, ...wrong]), full: s.replace("___", a), rule: X(rule) };
  };
}
