/* Vzpomínky – chapter 2, part 2 in the English version: replies, lessons and battle questions for a Czech speaker. Explanations are in Czech. */
"use strict";
if (EN) {
  const HM = ["Hm…", "Hm…"];
  Object.assign(EN_ASK, {
    "Ano, zeptám se ho.": { ok: ["Yes, I'll ask him."], no: [
      ["Yes, I'll ask to him.", ...HM, `Zeptat se <i>někoho</i> je bez předložky: ${C("ask him")}.`],
      ["Yes, I'll ask he.", "He?", "On?", `Předmět: ${C("he")} → ${C("him")}.`]] },
    "Že jsem {šel~šla} za světlem.": { ok: ["That I followed a light."], no: [
      ["That I followed after a light.", ...HM, `${C("follow")} už znamená „jít za“, žádné ${C("after")} nepotřebuje.`],
      ["That I was follow a light.", "When?", "Kdy?", `Minulý čas je jen ${C("follow<b>ed</b>")}, bez ${C("was")}.`]] },
    "Našel mě myslivec.": { ok: ["The forester found me."], no: [
      ["The forester founded me.", "Like a company?", "Jako firmu?", `find → ${C("found")}. ${C("founded")} = založil.`],
      ["Me found the forester.", "You found him?", "Tys našel jeho?", `Anglicky rozhoduje pořadí: kdo, co udělal, koho. ${C("The forester found me.")}`]] },
    "Trochu. Ale nejsem {sám~sama}.": { ok: ["A little. But I'm not alone."], no: [
      ["A little. But I don't alone.", ...HM, `${C("alone")} není sloveso, potřebuje být: ${C("I'<b>m not</b> alone")}.`],
      ["Little. But I'm not alone.", ...HM, `Trochu = ${C("<b>a</b> little")}. Samotné ${C("little")} je „skoro nic“.`]] },
    "V šest večer.": { ok: ["At six in the evening."], no: [
      ["In six in the evening.", ...HM, `Hodina → ${C("at")}: ${C("<b>at</b> six")}. Část dne → ${C("in the evening")}.`],
      ["At six at evening.", ...HM, `${C("in the morning, in the evening")}, ale ${C("at night")}.`]] },
    "Šest patnáct.": { ok: ["Six fifteen."], no: [
      ["Seven fifteen.", "By then I was at home!", "To už jsem byl doma!", `Angličtina se dívá zpátky: ${C("quarter <b>past six</b>")} = čtvrt hodiny <i>po</i> šesté = čtvrt na sedm.`],
      ["Five forty-five.", "That's too early!", "To je moc brzy!", `5:45 je ${C("quarter <b>to</b> six")}. ${C("past")} = po, ${C("to")} = do.`]] },
    "Ano, přinesu vám je.": { ok: ["Yes, I'll bring them to you."], no: [
      ["Yes, I'll bring you to them.", "Me? I'm not going there!", "Mě? Já tam nejdu!", `Pozor na pořadí: ${C("bring <b>them</b> to <b>you</b>")} = přinesu je vám.`],
      ["Yes, I'll bring it to you.", "Only one of them?", "Jen jednu?", `Tři věci → ${C("them")}. ${C("it")} je jen jedna.`]] },
    "Tady ho máte.": { ok: ["Here it is."], no: [
      ["Here is it.", ...HM, `Se zájmenem se neotáčí: ${C("Here <b>it is</b>.")} Ale: ${C("Here <b>is the hat</b>.")}`],
      ["Here he is.", "Who?", "Kdo?", `Klobouk není člověk: věci jsou vždycky ${C("it")}.`]] },
    "Tady je máte.": { ok: ["Here it is, the pitchfork."], no: [
      ["Here they are, the pitchfork.", "They? How many?", "Oni? Kolik jich je?", `Vidle jsou anglicky jen jedny: ${C("a pitchfork")} → ${C("it")}. (Ale ${C("scissors")} a ${C("trousers")} jsou ${C("they")}.)`],
      ["Here it is, the fork.", "Are you hungry?", "Máte hlad?", `${C("fork")} je vidlička. Vidle: ${C("pitchfork")}.`]] },
    "Mohla byste mi pomoct?": { ok: ["Could you help me, please?"], no: [
      ["Help me!", "That's the end of you!", "To je konec!", `Samotný rozkaz je hrubý. Slušně: ${C("<b>Could you</b> help me, please?")}`],
      ["Could you to help me, please?", ...HM, `Po ${C("could")} je sloveso bez ${C("to")}: ${C("could you help")}.`]] },
    "Nikoho nevidím.": { ok: ["I can't see anybody."], no: [
      ["I can't see nobody.", ...HM, `Jen jeden zápor: ${C("can't … <b>anybody</b>")}, nebo ${C("I can see nobody")}.`],
      ["I don't look anybody.", ...HM, `Vidět = ${C("see")}. ${C("look at")} = dívat se na.`]] },
    "Já taky ne. Je to pod vodou.": { ok: ["Neither do I. It's under the water."], no: [
      ["Me too. It's under the water.", "So you do know?", "Takže to víte?", `Já taky <i>ne</i> = ${C("Neither do I")} nebo ${C("Me neither")}. ${C("Me too")} souhlasí s kladnou větou.`],
      ["Neither do I. It's over the water.", "In the air?", "Ve vzduchu?", `${C("under")} = pod, ${C("over")} = nad.`]] },
    "Promiňte, to není pravda.": { ok: ["I'm sorry, but that's not true."], no: [
      ["I'm sorry, but that's not truth.", ...HM, `${C("true")} = pravdivý, ${C("the truth")} = pravda: ${C("not true")}, nebo ${C("not <b>the</b> truth")}.`],
      ["You lie!", "Hm!", "Hm!", `To je dost hrubé. Slušněji: ${C("I'm sorry, but that's not true.")}`]] },
    "Odkud a kam vedly?": { ok: ["Where did they go?"], no: [
      ["Where did they went?", ...HM, `${C("did")} už minulost má, sloveso je pak základní: ${C("did they <b>go</b>")}.`],
      ["Where they went?", ...HM, `Otázka potřebuje ${C("did")}: ${C("Where <b>did</b> they go?")}`]] },
    "Protože jsem {spal~spala}.": { ok: ["Because I was asleep."], no: [
      ["Because I was sleep.", ...HM, `Spal jsem = ${C("I was <b>asleep</b>")} nebo ${C("I was <b>sleeping</b>")}.`],
      ["Because I'm asleep.", "Now?", "Teď?", `Tehdy → minulý čas: ${C("I <b>was</b> asleep")}.`]] },
    /* the sealed scenes */
    "Dobrý den. Jmenuju se Daren.": { ok: ["Good afternoon. My name is Daren."], no: [
      ["Hey! My name is Daren.", "Hey?!", "Hej?!", `${C("Hey")} je na kamarády. Slušně: ${C("Good afternoon")}.`],
      ["Good afternoon. My name Daren.", ...HM, `Chybí sloveso: ${C("My name <b>is</b> Daren.")}`]] },
    "{Chtěl~Chtěla} bych se vás na něco zeptat.": { ok: ["I'd like to ask you something."], no: [
      ["I want ask you something.", "You want?", "Chcete?", `Slušně ${C("I'd like")}, a sloveso se připojí pomocí ${C("to")}: ${C("I'd like <b>to ask</b>")}.`],
      ["I'd like to ask you on something.", ...HM, `Na něco se zeptat = ${C("ask something")}, bez ${C("on")}. (Nebo ${C("ask <b>about</b> something")}.)`]] },
    "Viděla jste mě ten večer?": { ok: ["Did you see me that evening?"], no: [
      ["Did you saw me that evening?", ...HM, `Po ${C("did")} je základní tvar: ${C("did you <b>see</b>")}.`],
      ["Have you seen me that evening?", ...HM, `${C("that evening")} je určený čas v minulosti → prostý minulý: ${C("<b>Did you see</b>")}.`]] },
    "Ano, spí.": { ok: ["Yes, they do."], no: [
      ["Yes, they are.", "They are what?", "Co jsou?", `Otázka začíná ${C("<b>Do</b> fish…?")}, odpověď proto ${C("Yes, they <b>do</b>.")}`],
      ["Yes, it does.", "Only one?", "Jen jedna?", `${C("fish")} je tady množné číslo: ${C("they do")}.`]] },
    "Jak ví, jak se jmenuju?": { ok: ["How does he know my name?"], no: [
      ["How he knows my name?", ...HM, `Otázka potřebuje ${C("does")}: ${C("How <b>does</b> he know…?")}`],
      ["How does he knows my name?", ...HM, `${C("-s")} už má ${C("does")}: ${C("does he <b>know</b>")}.`]] }
  });
  const OV = {
    "Mluvíte česky": ["You speak English", "Mluvíte anglicky"], "Teď mluvíte hezky česky": ["You speak good English now", "Teď mluvíte hezky anglicky"],
    "V jízdním řádu je osmnáct nula nula": ["In the timetable it's 18:00", "V jízdním řádu je osmnáct nula nula"], "A říkejte jí vy": ["And call her madam", "A říkejte jí madam"],
    "Boží muka": ["A wayside shrine", "Boží muka"], "Kolik to bylo": ["What time was that", "Kolik bylo hodin"], "Vy zdravíte": ["You say good afternoon", "Vy zdravíte"]
  };
  for (const [k, v] of Object.entries(OV)) EN_CHUNK[normKey(k)] = v;
  Object.assign(EN_TEXT, {
    "A Czech textbook, soft with use. Every margin is full of your handwriting. Between two pages, something cold is humming.": "Učebnice angličtiny, ohmataná a měkká. Okraje jsou plné tvého písma. Mezi dvěma stránkami něco studeného bzučí.",
    "Beyond the last tree the air shakes with heat, in December. Every hair on your arms stands up.": "Za posledním stromem se vzduch chvěje horkem, v prosinci. Na rukou ti vstávají chlupy.",
    "In the photograph the pond is black. Right in the middle of it, a long way down, there is a small green light.": "Rybník na fotce je černý. Přesně uprostřed, hodně hluboko, je malé zelené světlo.",
    "He looks at his boots.": "Dívá se na svoje boty.", "He looks at his boots for a long time.": "Dlouho se dívá na svoje boty."
  });
  const WHO = { ridic: ["bus driver", "řidič autobusu"], sedlak: ["farmer", "sedlák"] };
  for (const [id, [name, role]] of Object.entries(WHO)) Object.assign(NPCS[id], { name, role });
  const MO = {
    divozenka: ["Wild woman", "The wild woman points her finger at you!", "Divoženka na tebe ukazuje prstem!", "The wild woman vanished into the wheat.", "Divoženka zmizela v pšenici."],
    klekanice: ["Bell hag", "The bell hag is ringing: it's late!", "Klekánice zvoní: je pozdě!", "The bell hag followed her bell away.", "Klekánice odešla za zvonem."],
    ohnivec: ["Fiery man", "The fiery man is waiting for a polite word!", "Ohnivec čeká na slušné slovo!", "The fiery man said thank you and went out.", "Ohnivec poděkoval a zhasl."],
    polednice: ["Lady Midday", "Lady Midday raises her sickle. The bell begins to strike!", "Polednice zvedá srp. Zvon začíná bít! (musíš vydržet 12 úderů)", "Twelve! Noon is over.", "Dvanáct! Poledne skončilo."]
  };
  for (const [id, [n, i1, i2, w1, w2]] of Object.entries(MO)) Object.assign(MON[id], { name: n, intro: [i1, i2], win: [w1, w2] });
  MON.polednice.enrage = ["The sun burns!", "Slunce pálí: teď udeří silněji!"];
  Object.assign(TOPICS, { vy: { cz: "being polite", en: "zdvořilost" }, roz: { cz: "commands", en: "rozkaz" }, cas: { cz: "telling the time", en: "kolik je hodin" }, kon: { cz: "would, could, should", en: "podmiňovací způsob" } });

  LESSONS.push(
    { cz: "Commands", en: "Rozkaz", cards: [
      { h: "Jen holé sloveso", p: `Rozkaz je nejkratší anglický tvar: sloveso bez <b>to</b> a bez osoby. Pro jednoho i pro všechny, tykání i vykání.`, ex: [["Wait!", "Počkej! Počkejte!"], ["Come here!", "Pojď sem! Pojďte sem!"]] },
      { h: "Zákaz: don't", p: `Před sloveso dej <b>don't</b>. I před <i>be</i>!`, ex: [["Don't go there!", "Nechoď tam!"], ["Don't be afraid!", "Neboj se!"], ["Don't touch it!", "Nesahej na to!"]] },
      { h: "Pojďme: let's", p: `<b>let's</b> + holé sloveso. Zápor je <b>let's not</b>.`, ex: [["Let's go home!", "Pojďme domů!"], ["Let's not wait.", "Nečekejme."]] },
      { h: "Rozkaz bez hrubosti", p: `Holý rozkaz zní cizím lidem ostře. <b>please</b> pomůže, ale lepší je otázka: <b>Could you…, please?</b>`, t: [["", "zní to"], ["Close the door!", "jako rozkaz"], ["Close the door, please.", "v pořádku"], ["Could you close the door, please?", "slušně"]] }],
      check: { q: "Neboj se!", o: ["Don't be afraid!", "Not be afraid!", "Don't afraid!"], a: "Don't be afraid!", rule: `Zákaz = don't + sloveso, a sloveso je tady be: <span class="cz">Don't be afraid!</span>` } },
    { cz: "Telling the time", en: "Kolik je hodin", cards: [
      { h: "It's three o'clock", p: `Vždycky začni <b>It's</b>, i když je hodin víc. <b>o'clock</b> jen u celých hodin.`, ex: [["What time is it?", "Kolik je hodin?"], ["It's three o'clock.", "Jsou tři hodiny."]] },
      { h: "Půl se dívá zpátky", p: `Čeština jmenuje hodinu, která přijde. Angličtina tu, která byla: <b>half past five</b> je půl hodiny <i>po</i> páté. Půl <i>šesté</i>!`, t: [["", "anglicky", "česky"], ["5:15", "quarter past five", "čtvrt na šest"], ["5:30", "half past five", "půl šesté"], ["5:45", "quarter to six", "tři čtvrtě na šest"]] },
      { h: "at, on, in", p: `Od nejmenšího k největšímu.`, t: [["", "příklad"], ["at – hodina", "at six, at noon, at night"], ["on – den", "on Monday, on 24 December"], ["in – část dne, měsíc, rok", "in the morning, in May, in 2026"]] },
      { h: "am a pm", p: `Dvanáctihodinový čas: <b>am</b> je od půlnoci do poledne, <b>pm</b> od poledne do půlnoci. V řeči spíš <i>in the evening</i>.`, ex: [["The bus leaves at 6 pm.", "Autobus jede v 18:00."], ["At six in the evening.", "V šest večer."]] }],
      check: { q: "Je půl šesté.", o: ["It's half past five.", "It's half past six.", "It's half six o'clock."], a: "It's half past five.", rule: `Půl hodiny po páté: <span class="cz">half past five</span>.` } },
    { cz: "Would, could, should", en: "Zdvořile: podmiňovací způsob", cards: [
      { h: "would = bych, bys, by", p: `Jedno slovo pro všechny osoby. Zkracuje se na <b>'d</b>.`, ex: [["I would like a tea.", "{Chtěl~Chtěla} bych čaj."], ["That would be nice.", "To by bylo hezké."], ["She'd like to come.", "Chtěla by přijít."]] },
      { h: "Could you…?", p: `Nejběžnější slušná prosba. Po <b>could</b> je sloveso bez <b>to</b>.`, ex: [["Could you help me, please?", "Mohl byste mi pomoct?"], ["Could I have some water?", "Mohl bych dostat vodu?"]] },
      { h: "should = měl bys", p: `Rada, ne příkaz.`, ex: [["You should rest.", "Měl by sis odpočinout."], ["You shouldn't go there.", "Neměl bys tam chodit."]] },
      { h: "Kdyby: if + minulý čas", p: `Po <b>if</b> nikdy není <b>would</b>. Minulý čas stačí, i když mluvíš o teď.`, ex: [["If I had time, I would help you.", "Kdybych měl čas, pomohl bych ti."], ["If I were you, I'd go home.", "Na tvém místě bych šel domů."]] }],
      check: { q: "Mohla byste mi pomoct?", o: ["Could you help me?", "Could you to help me?", "You could help me?"], a: "Could you help me?", rule: `could + podmět + sloveso bez to: <span class="cz">Could you help me?</span>` } });

  const BANK = {
    vy: [
      ["___ a coffee, please.", "Dal bych si kávu.", "I'd like", ["I want", "I like", "Give me"], `Slušně si řekneš ${cz("I'd like")}. I want zní jako dítě.`], ["___, where is the station?", "Promiňte, kde je nádraží?", "Excuse me", ["I'm sorry", "Please", "Pardon you"], `Oslovení cizího člověka: ${cz("Excuse me")}.`],
      ["___ I open the window?", "Můžu otevřít okno?", "May", ["Do", "Am", "Will to"], `Slušné dovolení: ${cz("May I…?")}`], ["Here you ___.", "Tady máte. Prosím.", "are", ["have", "is", "please"], `Když něco podáváš: ${cz("Here you are.")}`],
      ["Thank you! – You're ___.", "Děkuju! – Není zač.", "welcome", ["please", "nothing", "thanks"], `Odpověď na děkuju: ${cz("You're welcome.")}`], ["Good morning, ___ Harper.", "Dobré ráno, paní Harperová.", "Mrs", ["Mr", "Lady", "the Mrs"], `Paní s příjmením: ${cz("Mrs")}, bez členu.`],
      ["___ you like some tea?", "Dáte si čaj?", "Would", ["Do", "Are", "Will to"], `Nabídka: ${cz("Would you like…?")}`], ["No, ___.", "Ne, děkuju.", "thank you", ["please", "thank", "you're welcome"], `Odmítnutí: ${cz("No, thank you.")}`],
      ["B:Can I have some water please", "Můžu dostat vodu, prosím?", "want", null, `Prosba: ${cz("Can I have…, please?")}`, "?"], ["B:Nice to meet you", "Těší mě.", "me", null, `Při seznámení: ${cz("Nice to meet you.")}`]],
    roz: [
      ["___ here!", "Pojď sem!", "Come", ["Go", "To come", "Comes"], `Ke mně → ${cz("come")}. Rozkaz je bez to.`], ["___ touch it!", "Nesahej na to!", "Don't", ["Not", "No", "Doesn't"], `Zákaz: ${cz("Don't")} + sloveso.`],
      ["Don't ___ afraid!", "Neboj se!", "be", ["are", "is", "to be"], `Po don't je základní tvar: ${cz("be")}.`], ["___ go home!", "Pojďme domů!", "Let's", ["Let", "We", "Lets to"], `Pojďme = ${cz("let's")}.`],
      ["___ quiet, please.", "Buďte zticha, prosím.", "Be", ["Are", "Is", "Being"], `Rozkaz od být: ${cz("Be")}.`], ["Please ___ down.", "Posaďte se, prosím.", "sit", ["sits", "to sit", "sitting"], `Holé sloveso: ${cz("sit down")}.`],
      ["Let's ___ wait.", "Nečekejme.", "not", ["don't", "no", "aren't"], `Zápor: ${cz("let's not")}.`], ["___ me that sword!", "Dej mi ten meč!", "Give", ["Gives", "To give", "Giving"], `Holé sloveso: ${cz("Give me")}.`],
      ["Don't ___ the door!", "Neotvírej ty dveře!", "open", ["opens", "opening", "to open"], `Po don't je základní tvar: ${cz("open")}.`], ["___ up! It's late.", "Vstávej! Je pozdě.", "Get", ["Gets", "Got", "To get"], `Holé sloveso: ${cz("Get up")}.`],
      ["B:Close the door please", "Zavřete dveře, prosím.", "closes", null, `Holé sloveso: ${cz("close")}.`, ".", ["Please close the door."]], ["B:Don't go there", "Nechoď tam!", "not", null, `Zákaz = ${cz("don't")}.`, "!"]],
    kon: [
      ["I ___ like a coffee.", "Dal bych si kávu.", "would", ["will", "am", "want"], `bych → ${cz("would")}.`], ["Could you ___ me?", "Mohl byste mi pomoct?", "help", ["to help", "helping", "helped"], `Po could je sloveso bez to: ${cz("help")}.`],
      ["You ___ rest.", "Měl by sis odpočinout.", "should", ["would", "must to", "shall to"], `Rada: ${cz("should")}.`], ["You ___ go there.", "Neměl bys tam chodit.", "shouldn't", ["don't should", "not should", "wouldn't to"], `Zápor: ${cz("shouldn't")}.`],
      ["If I ___ time, I would help.", "Kdybych měl čas, pomohl bych.", "had", ["would have", "have", "will have"], `Po if není would: ${cz("if I had")}.`], ["If I were you, I ___ go home.", "Na tvém místě bych šel domů.", "would", ["will", "had", "am"], `Druhá část věty: ${cz("would")}.`],
      ["That ___ be nice.", "To by bylo hezké.", "would", ["will", "is", "should to"], `by → ${cz("would")}.`], ["She'd like ___ English.", "Chtěla by mluvit anglicky.", "to speak", ["speak", "speaking", "speaks"], `would like + ${cz("to")}: to speak.`],
      ["___ I have some water?", "Mohl bych dostat vodu?", "Could", ["Would", "Should to", "Am"], `Prosba o něco: ${cz("Could I have…?")}`], ["What would you ___?", "Co byste si dal?", "like", ["to like", "liking", "likes"], `Po would je základní tvar: ${cz("like")}.`],
      ["B:Could you speak more slowly", "Mohl byste mluvit pomaleji?", "to", null, `Po could je sloveso bez to: ${cz("speak")}.`, "?"], ["B:I would like some soup", "Dal bych si polévku.", "will", null, `bych → ${cz("would")}.`]],
    cas: [
      ["I'll come ___ three.", "Přijdu ve tři.", "at", ["in", "on", "to"], `Hodina → ${cz("at")}.`], ["I'll come ___ Monday.", "Přijdu v pondělí.", "on", ["in", "at", "to"], `Den → ${cz("on")}.`], ["I get up early ___ the morning.", "Ráno vstávám brzy.", "in", ["at", "on", "by"], `Část dne → ${cz("in the morning")}.`],
      ["Who walks here ___ night?", "Kdo tu chodí v noci?", "at", ["in", "on", "to"], `Výjimka: ${cz("at night")}.`], ["___ three o'clock.", "Jsou tři hodiny.", "It's", ["They're", "There are", "Is"], `Čas je vždycky ${cz("it's")}.`], ["What ___ is it?", "Kolik je hodin?", "time", ["hour", "clock", "o'clock"], `Kolik je hodin = ${cz("What time is it?")}`],
      ["We met ___ May.", "Potkali jsme se v květnu.", "in", ["at", "on", "to"], `Měsíc → ${cz("in")}.`], ["B:What time does the bus leave", "V kolik jede autobus?", "leaves", null, `does už má -s: ${cz("leave")}.`, "?"], ["B:See you at noon", "Uvidíme se v poledne.", "on", null, `V poledne = ${cz("at noon")}.`]]
  };
  const NUM = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  for (const k in BANK) QGEN[k] = () => bankQ(k, BANK[k]);
  const words = QGEN.cas;
  QGEN.cas = () => {
    if (Math.random() < .5) return words();
    const h = 1 + (Math.random() * 11 | 0), m = pick([15, 30, 30, 45]), say = (hh, mm) => mm === 45 ? `quarter to ${NUM[hh + 1]}` : `${mm === 30 ? "half" : "quarter"} past ${NUM[hh]}`, a = say(h, m);
    const wrong = m === 30 ? [say(h + 1, 30), `half to ${NUM[h + 1]}`, say(h, 15)] : m === 15 ? [say(h + 1, 15), say(h, 45), say(h, 30)] : [`quarter past ${NUM[h + 1]}`, `quarter to ${NUM[h]}`, say(h, 30)];
    return mc("cas", "It's ___.", `🕐 ${h}:${m}`, a, shuffle([a, ...wrong]), m === 45 ? `Do celé hodiny zbývá čtvrt: ${cz(a)}.` : `Počítá se od hodiny, která <i>byla</i>: ${cz(a)}.`);
  };
}
