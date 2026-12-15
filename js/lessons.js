/* Vzpomínky – memoria crystal lessons, one per crystal, in order. Grammar-first: the rule and the why.
   A card: {h: heading, p: HTML, t: table rows [[...]], ex: [[Czech, English], ...]}.
   check: one question to finish the lesson; a wrong pick shows the rule and you try again. */
"use strict";
const LESSONS = [
  { cz: "Ty a vy", en: "Two kinds of 'you'", cards: [
    { h: "Two words for 'you'", p: `Czech splits 'you' in two. <b>ty</b> is for one person you're close to: family, friends, children, animals. <b>vy</b> is for a stranger, an older person, anyone serving you – and for any group of people.` },
    { h: "The verb changes too", p: `With <b>ty</b> verbs end in <b>-š</b> (or <i>jsi</i>); with <b>vy</b> they end in <b>-te</b>. That ending alone tells people which one you meant, so the pronoun is usually dropped.`,
      t: [["", "ty", "vy"], ["být", "jsi", "jste"], ["mít", "máš", "máte"], ["jmenovat se", "jmenuješ se", "jmenujete se"]] },
    { h: "Greetings follow the same split", p: `Hello and goodbye change with the person.`,
      ex: [["Ahoj! Jak se máš?", "Hi! How are you? (ty)"], ["Dobrý den! Jak se máte?", "Hello! How are you? (vy)"], ["Na shledanou!", "Goodbye! (vy)"]] },
    { h: "Who switches to ty?", p: `Start with <b>vy</b> for any adult you don't know. Switching to ty (<i>tykání</i>) is offered by the older person, or the woman – so with a partner's grandmother, wait until she offers.` }],
    check: { q: "To the shopkeeper: How are you?", o: ["Jak se máte?", "Jak se máš?", "Jak se mám?"], a: "Jak se máte?",
      rule: `A shopkeeper gets <b>vy</b>, so the verb ends in -te: <span class="cz">Jak se máte?</span>` } },

  { cz: "Být a mít", en: "To be and to have", cards: [
    { h: "Být – to be", p: `The most irregular verb, and the one you'll use most. Who and where things are.`,
      t: [["já jsem", "my jsme"], ["ty jsi", "vy jste"], ["on / ona je", "oni jsou"]], ex: [["Jsem doma.", "I'm at home."], ["Karel je v lese.", "Karel is in the forest."]] },
    { h: "Mít – to have", p: `Completely regular: the stem <b>má-</b> plus the endings you'll meet on every -at verb.`,
      t: [["já mám", "my máme"], ["ty máš", "vy máte"], ["on / ona má", "oni mají"]] },
    { h: "Czech <i>has</i> hunger", p: `Where English says 'I am hungry', Czech says 'I have hunger': <b>mít hlad</b>, <b>mít žízeň</b> (thirst), <b>mít čas</b> (time).`,
      ex: [["Mám hlad.", "I'm hungry."], ["Máte žízeň?", "Are you thirsty?"]] },
    { h: "No: just add ne-", p: `Put <b>ne</b> straight on the front of the verb, written as one word.`,
      ex: [["Nejsem doma.", "I'm not at home."], ["Nemám čas.", "I haven't got time."]] }],
    check: { q: "I'm not hungry.", o: ["Nemám hlad.", "Nejsem hlad.", "Nemáš hlad."], a: "Nemám hlad.",
      rule: `Hunger goes with mít, and ne- joins the verb: <span class="cz">Nemám hlad.</span>` } },

  { cz: "Rod", en: "Noun gender", cards: [
    { h: "Every noun is m, f or n", p: `Every Czech noun is masculine, feminine or neuter – even tables and windows. The words around it must match, so gender comes first.` },
    { h: "Look at the ending", p: `The last letter usually tells you.`,
      t: [["ends in", "gender", "'the'"], ["a consonant", "masculine", "ten les"], ["-a", "feminine", "ta voda"], ["-o", "neuter", "to okno"], ["-e", "mostly neuter", "to moře"]] },
    { h: "The exceptions", p: `Some -e nouns are feminine (<i>ta kaple, ta restaurace</i>) and some consonant nouns are too (<i>ta noc, ta postel</i>). That's why you learn every noun with ten / ta / to.` },
    { h: "Adjectives copy the gender", p: `Hard adjectives end in <b>-ý</b> (m), <b>-á</b> (f), <b>-é</b> (n).`,
      ex: [["velký les", "a big forest"], ["velká voda", "big water"], ["velké okno", "a big window"]] }],
    check: { q: "___ voda je studená. (The water is cold.)", o: ["Ta", "Ten", "To"], a: "Ta",
      rule: `voda ends in -a → feminine → <span class="cz">ta voda</span>, and studená matches it.` } },

  { cz: "Slovesa", en: "Present-tense verbs", cards: [
    { h: "Three big families", p: `Most verbs follow the ending of their infinitive. Learn three patterns and you can conjugate hundreds.`,
      t: [["", "-at", "-it / -et", "-ovat"], ["já", "dělám", "mluvím", "pracuju"], ["ty", "děláš", "mluvíš", "pracuješ"], ["on / ona", "dělá", "mluví", "pracuje"], ["my", "děláme", "mluvíme", "pracujeme"], ["vy", "děláte", "mluvíte", "pracujete"], ["oni", "dělají", "mluví", "pracují"]] },
    { h: "-ovat swaps -ova- for -u-", p: `pracovat → <b>pracu</b>ju. You'll also see <i>pracuji</i>: that's the written form; <i>pracuju</i> is what people say. Both are right.` },
    { h: "The ending is the subject", p: `Because each person has its own ending, Czech drops the pronoun: <span class="cz">Mluvím česky</span> already means 'I speak Czech'. Use já, ty… only for emphasis.` },
    { h: "Irregulars to learn by heart", p: `být and mít you know. chtít (to want) is the next one you'll need.`,
      t: [["já chci", "my chceme"], ["ty chceš", "vy chcete"], ["on / ona chce", "oni chtějí"]] }],
    check: { q: "My ___ česky. (We speak Czech.)", o: ["mluvíme", "mluvím", "mluví"], a: "mluvíme",
      rule: `mluvit is an -it verb; my → -íme: <span class="cz">mluvíme</span>.` } },

  { cz: "Akuzativ", en: "The object case – ordering", cards: [
    { h: "Nouns change when you want them", p: `Czech has seven cases. The <b>accusative</b> is the 'object' case: the thing you have, want, buy or order. It's the one that gets you fed.`,
      ex: [["Dám si kávu.", "I'll have a coffee."], ["Chci polévku.", "I want soup."]] },
    { h: "Feminine: -a becomes -u", p: `Only feminine nouns change much. <b>-a → -u</b>, and soft <b>-e → -i</b>.`,
      t: [["who it is", "the object"], ["káva", "kávu"], ["polévka", "polévku"], ["restaurace", "restauraci"]] },
    { h: "Things don't change", p: `Masculine <i>things</i> and all neuter nouns stay as they are: <span class="cz">Dám si čaj. Dám si pivo.</span> But masculine <i>living beings</i> add <b>-a</b>: pes → <span class="cz">Mám psa</span>, bratr → <span class="cz">Mám bratra</span>.` },
    { h: "Adjectives and 'one' follow", p: `Feminine -á becomes <b>-ou</b>, and jedna becomes <b>jednu</b>. Neuter and masculine things stay put.`,
      ex: [["Jednu studenou vodu, prosím.", "One cold water, please."], ["Jeden čaj a jedno pivo.", "One tea and one beer."]] }],
    check: { q: "I'll have soup.", o: ["Dám si polévku.", "Dám si polévka.", "Dám si polévky."], a: "Dám si polévku.",
      rule: `polévka is feminine, and the thing you order goes in the accusative: -a → -u, <span class="cz">polévku</span>.` } },

  { cz: "Vokativ", en: "Calling someone", cards: [
    { h: "Names change when you call them", p: `When you speak <i>to</i> someone, their name takes the <b>vocative</b>. It's why the villagers say <span class="cz">Darene</span>.` },
    { h: "Men's names", p: `Most add <b>-e</b>. A final -k, -h, -ch or -g takes <b>-u</b>. A soft ending (-š, -ž, -c, -j…) takes <b>-i</b>. A loose -e- in the last syllable drops out.`,
      t: [["name", "calling him"], ["Daren", "Darene!"], ["Petr", "Petře!"], ["Karel", "Karle!"], ["Pepík", "Pepíku!"], ["Tomáš", "Tomáši!"]] },
    { h: "Women's names", p: `<b>-a → -o</b>. Surnames in <b>-ová</b> don't change, because they work like adjectives.`,
      t: [["name", "calling her"], ["Jana", "Jano!"], ["babička", "babičko!"], ["paní Horáková", "paní Horáková!"]] },
    { h: "Polite titles change too", p: `pan Horák → <span class="cz">pane Horáku!</span> It sounds formal to English ears, but leaving it out sounds odd to Czech ones.` }],
    check: { q: "Call Karel over.", o: ["Karle!", "Karlo!", "Karlu!"], a: "Karle!",
      rule: `Men's names add -e, and Karel drops its loose -e-: <span class="cz">Karle!</span>` } }
];
