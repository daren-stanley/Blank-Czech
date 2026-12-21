/* Vzpomínky – the English version (a Czech speaker learning English).
   The conversations are shared with the Czech version: lang.js swaps the two languages line by line.
   What cannot be swapped is here: the replies you choose from (each wrong one is a typical Czech speaker's mistake,
   with the rule in Czech), people's names, and a few lines that talk about the Czech language itself. */
"use strict";
if (EN) {
  /* right Czech reply -> the English exercise. no: [wrong reply, what they say back in English, …and in Czech, the rule] */
  const HM = ["Hm…", "Hm…"];
  Object.assign(EN_ASK, {
    "Dobrý den!": { ok: ["Hello!"], no: [
      ["Goodbye!", "Are you leaving already?", "Už jdete?", `${C("Goodbye")} je na rozloučenou. Pozdrav při setkání: ${C("Hello")}. Hodí se pro každého.`],
      ["Good night!", "But it's morning!", "Ale je ráno!", `${C("Good night")} se říká jen před spaním. Večer na pozdrav: ${C("Good evening")}.`]] },
    "Mám se dobře, děkuju. A vy?": { ok: ["I'm fine, thank you. And you?"], no: [
      ["I have me fine, thank you. And you?", "You have what?", "Co máte?", `Česky <i>se máme</i>, anglicky <b>jsme</b>: ${C("I'm fine")} (I am).`],
      ["I'm fine, please. And you?", "Please what?", "Prosím co?", `${C("please")} = prosím, ${C("thank you")} = děkuju. Tady děkuješ.`]] },
    "Ano, jsem {nový~nová}.": { ok: ["Yes, I am."], no: [
      ["Yes, I'm.", "You're what?", "Co jste?", `V krátké odpovědi se ${C("I am")} nestahuje: ${C("Yes, I am.")}`],
      ["Yes, I is.", ...HM, `Po ${C("I")} je vždycky ${C("am")}. ${C("is")} patří k he / she / it.`]] },
    "Jmenuju se Daren.": { ok: ["My name is Daren."], no: [
      ["I name is Daren.", "Your name is Daren?", "Jmenujete se Daren?", `Doslova „moje jméno je“: ${C("My name is…")} ${C("I")} = já, ${C("my")} = můj, moje.`],
      ["My name Daren.", ...HM, `Anglická věta potřebuje sloveso: ${C("My name <b>is</b> Daren.")}`]] },
    "Ahoj! Jmenuju se Daren.": { ok: ["Hi! I'm Daren."], no: [
      ["Hi! Me Daren.", "Me Joe!", "Já Pepík!", `${C("I")} = já (kdo?), ${C("me")} = mě, mně. Představ se: ${C("I'm Daren.")}`],
      ["Hi! I Daren.", ...HM, `Chybí sloveso „jsem“: ${C("I <b>am</b> Daren")}, zkráceně ${C("I'm Daren")}.`]] },
    "Ne, nemám.": { ok: ["No, I haven't."], no: [
      ["No, I'm not.", "You're not what?", "Co nejste?", `Otázka začíná ${C("Have you got…")}, odpověď se točí kolem stejného slova: ${C("No, I haven't.")}`],
      ["No, I haven't got it a.", ...HM, `Stačí krátká odpověď: ${C("No, I haven't.")} (I have not)`]] },
    "Ano, mám hlad.": { ok: ["Yes, I'm hungry."], no: [
      ["Yes, I have hunger.", "You have what?", "Co máte?", `Česky hlad <i>máme</i>, anglicky <b>jsme hladoví</b>: ${C("I'm hungry")}. Stejně tak ${C("I'm thirsty")} – mám žízeň.`],
      ["Yes, I'm Hungary.", "The country?", "Ta země?", `${C("hungry")} = hladový. ${C("Hungary")} je Maďarsko.`]] },
    "Chléb, prosím.": { ok: ["Some bread, please."], no: [
      ["A bread, please.", ...HM, `${C("bread")} je nepočitatelné, nedává se k němu ${C("a")}. Říká se ${C("some bread")} nebo ${C("a loaf of bread")} (bochník).`],
      ["Some bread, thank you.", "You haven't got anything yet!", "Ještě nic nemáte!", `Když si o něco říkáš: ${C("please")}. ${C("Thank you")} přijde, až to dostaneš.`]] },
    "Já jsem Daren.": { ok: ["I'm Daren."], no: [
      ["You're Daren.", "Me? I'm Charlie!", "Já? Já jsem Karel!", `${C("I'm")} = já jsem, ${C("you're")} = ty jsi / vy jste.`],
      ["I be Daren.", ...HM, `${C("be")} je infinitiv (být). „Jsem“ je ${C("am")}: ${C("I am")} = ${C("I'm")}.`]] },
    "Ano, jsem {silný~silná}!": { ok: ["Yes, I am!"], no: [
      ["Yes, I have!", "You have what?", "Co máš?", `Otázka je ${C("<b>Are</b> you strong?")}, odpověď má stejné sloveso být: ${C("Yes, I <b>am</b>.")}`],
      ["Yes, you are!", "I know. And you?", "Já vím. A ty?", `Mluvíš o sobě: ${C("I am")}. ${C("you are")} = ty jsi.`]] },
    "Ano, rozumím.": { ok: ["Yes, I do.", "No, I don't."], no: [
      ["Yes, I am.", "You are what?", "Co jste?", `Otázka začíná ${C("<b>Do</b> you…?")}, odpověď proto taky: ${C("Yes, I <b>do</b>.")} / ${C("No, I <b>don't</b>.")}`]] },
    "Ano, chci!": { ok: ["Yes, I do!", "No, thanks."], no: [
      ["Yes, I want!", "You want what?", "Co chceš?", `${C("want")} nemůže stát samo. Na ${C("Do you want…?")} se odpovídá ${C("Yes, I do")}.`]] },
    "Ano, mám meč.": { ok: ["Yes, I've got a sword."], no: [
      ["Yes, I've got sword.", ...HM, `Před jednou počitatelnou věcí musí být člen: ${C("<b>a</b> sword")}. Čeština ho nemá, proto se na něj zapomíná.`],
      ["Yes, I've got an sword.", ...HM, `${C("an")} se dává jen před samohlásku (an apple). ${C("sword")} začíná souhláskou: ${C("a sword")}.`]] },
    "Ano, mám tři houby.": { ok: ["Yes, I've got three mushrooms."], no: [
      ["Yes, I've got three mushroom.", ...HM, `Množné číslo má koncovku ${C("-s")}: one mushroom, three mushroom${C("s")}.`],
      ["Yes, I've got tree mushrooms.", "Mushrooms from a tree?", "Houby ze stromu?", `${C("three")} = tři, ${C("tree")} = strom. U th dej jazyk mezi zuby.`]] },
    "Ano, přinesu.": { ok: ["Yes, I will."], no: [
      ["Yes, I bring.", "When?", "Kdy?", `Slib do budoucna potřebuje ${C("will")}. Na ${C("Will you…?")} odpovíš ${C("Yes, I will.")}`],
      ["Yes, I want.", ...HM, `${C("will")} = budu, ${C("want")} = chci. Ptal se, jestli to uděláš: ${C("Yes, I will.")}`]] },
    "Ano, prosím.": { ok: ["Yes, please.", "No, thank you."], no: [
      ["Yes, thank you please.", ...HM, `Přijímáš nabídku: ${C("Yes, please.")} Odmítáš: ${C("No, thank you.")}`]] },
    "Chci nakoupit.": { ok: ["I'd like to buy something.", "Nothing, thank you."], no: [
      ["I like to buy something.", "That's nice. What do you like?", "To je hezké. Co máte {rád~ráda}?", `${C("I like")} = mám rád, ${C("I'd like")} (I would like) = chtěl bych. V obchodě vždycky ${C("I'd like")}.`]] },
    "Ano, mám.": { ok: ["Yes, I have."], no: [
      ["Yes, I've.", "You've what?", "Co máte?", `V krátké odpovědi se nestahuje: ${C("Yes, I have.")}`],
      ["Yes, I am.", "You are money?", "Vy jste peníze?", `Otázka je ${C("<b>Have</b> you got…?")}, odpověď proto ${C("Yes, I <b>have</b>.")}`]] },
    "Tady máte.": { ok: ["Here you are."], no: [
      ["Here you have.", "I have what?", "Co mám?", `„Tady máte“ se nepřekládá doslova. Když něco podáváš: ${C("Here you are.")}`],
      ["Please.", "Please what?", "Prosím co?", `České „prosím“ při podávání není ${C("please")}, ale ${C("Here you are.")}`]] },
    "Ano, je výborné.": { ok: ["Yes, they're delicious."], no: [
      ["Yes, it's delicious.", "Which one?", "Které?", `${C("biscuits")} jsou množné číslo: ${C("they're")} (they are). České „cukroví“ je jednotné, to plete.`],
      ["Yes, their delicious.", ...HM, `${C("they're")} = ony jsou, ${C("their")} = jejich. Znějí stejně, píšou se jinak.`]] },
    "Vezmu tři plechovky.": { ok: ["I'll take three tins."], no: [
      ["I take three tins.", "Every day?", "Každý den?", `Když se právě rozhodneš, použij ${C("I'll")} (I will): ${C("I'll take…")} ${C("I take")} znamená, že to děláš pravidelně.`],
      ["I'll take three tin.", ...HM, `Po čísle od dvou výš přidej ${C("-s")}: three tin${C("s")}.`]] },
    "Ano, pomůžu.": { ok: ["Yes, of course I will."], no: [
      ["Yes, of course I help.", "When?", "Kdy?", `Na ${C("<b>Will</b> you help me?")} odpovíš ${C("I <b>will</b>")}. Je to slib do budoucna.`],
      ["Yes, of course you will.", "Me? I'm asking you!", "Já? Ptám se vás!", `Mluvíš o sobě: ${C("I will")}. ${C("you will")} = ty budeš / vy budete.`]] },
    "Já nesu vršek.": { ok: ["I'm carrying the top."], no: [
      ["I carrying the top.", ...HM, `Přítomný průběhový čas = ${C("am / is / are")} + ${C("-ing")}. Chybí „am“: ${C("I<b>'m</b> carrying")}.`],
      ["I'm carry the top.", ...HM, `Po ${C("I'm")} musí být ${C("-ing")}: ${C("I'm carry<b>ing</b>")}. Děje se to právě teď.`]] },
    "Počkej, Pepíku!": { ok: ["Wait, Joe!"], no: [
      ["You wait, Joe!", "Why are you angry?", "Proč se zlobíš?", `Rozkaz je bez osoby, jen sloveso: ${C("Wait!")} S ${C("you")} zní naštvaně.`],
      ["Waiting, Joe!", "Who's waiting?", "Kdo čeká?", `Rozkazovací způsob je základní tvar slovesa: ${C("Wait!")} Jméno se v angličtině neskloňuje.`]] },
    "Chci živého kapra, prosím.": { ok: ["I'd like a live carp, please."], no: [
      ["I like a live carp, please.", "Me too! Do you want one?", "Já taky! Chcete jednoho?", `${C("I like")} = mám rád. Když si o něco říkáš: ${C("I'd like")} = chtěl bych.`],
      ["I'd like live carp a, please.", ...HM, `Člen stojí <b>před</b> přídavným jménem: ${C("a live carp")}.`]] },
    "Potřebuju majonézu.": { ok: ["I need some mayonnaise."], no: [
      ["I need a mayonnaise.", ...HM, `Majonéza je nepočitatelná (jako water, bread), bez ${C("a")}: ${C("some mayonnaise")}. Nebo ${C("a jar of mayonnaise")} – sklenice.`],
      ["I needs some mayonnaise.", ...HM, `${C("-s")} je jen u he / she / it: she need${C("s")}, ale ${C("I need")}.`]] },
    "Potřebuju mrkev.": { ok: ["I need some carrots."], no: [
      ["I need some carrot's.", ...HM, `Množné číslo je bez apostrofu: ${C("carrots")}. ${C("'s")} znamená „patřící někomu“.`],
      ["I need a carrots.", "One, or more?", "Jednu, nebo víc?", `${C("a")} je jen pro jednu: ${C("a carrot")}. Pro víc: ${C("some carrots")}.`]] },
    "Potřebuju šest vajec.": { ok: ["I need six eggs."], no: [
      ["I need sixteen eggs.", "Sixteen? That's a big salad!", "Šestnáct? To je velký salát!", `${C("six")} = 6, ${C("sixteen")} = 16, ${C("sixty")} = 60.`],
      ["I need six egg.", ...HM, `Více kusů → ${C("-s")}: six egg${C("s")}. Tvar je stejný po dvou i po šesti, bez českého „vajec“.`]] },
    "To je Anička, moje dcera.": { ok: ["That's Anička, my daughter."], no: [
      ["That's Anička, mine daughter.", ...HM, `Před podstatným jménem je ${C("my")}: ${C("my daughter")}. ${C("mine")} stojí samo: ${C("She's mine.")}`],
      ["That's Anička, my grandmother.", "She's very small for a grandmother!", "Na babičku je moc malá!", `${C("grandmother")} = babička, ${C("daughter")} = dcera. (gh se nevyslovuje.)`]] },
    "To je Klára, {p?můj manžel~moje manželka}.": { ok: ["That's Klára, my {p?husband~wife}."], no: [
      ["That's Klára, my {p?wife~husband}.", "Look again!", "Podívej se znovu!", `${C("wife")} = manželka, ${C("husband")} = manžel.`],
      ["That's Klára, I {p?husband~wife}.", ...HM, `${C("I")} = já, ${C("my")} = můj / moje: ${C("my {p?husband~wife}")}. ${C("my")} se podle rodu nemění.`]] },
    "Babičko!": { ok: ["Grandma!"], no: [
      ["The Grandma!", "Which one?", "Která?", `Když někoho voláš, člen se nedává: ${C("Grandma!")} A žádný pátý pád, slovo se nemění.`],
      ["Mrs Grandma!", "I'm family, not a lady from the shop!", "Já jsem rodina, ne paní z obchodu!", `${C("Mrs")} jen s příjmením: ${C("Mrs Newman")}. Rodině prostě ${C("Grandma")}.`]] },
    "Promiň, nerozumím. Můžeš mluvit pomaleji?": { ok: ["Sorry, I don't understand. Can you speak more slowly?"], no: [
      ["Sorry, I not understand. Can you speak more slowly?", ...HM, `Zápor v přítomném čase tvoří ${C("don't")}: ${C("I <b>don't</b> understand")}. Samotné not nestačí.`],
      ["Sorry, I don't understand. You can speak more slowly?", "Can I?", "Můžu?", `V otázce se slovosled otočí: ${C("<b>Can you</b> speak…?")}`]] },
    "Máš hlad? Pojď sem!": { ok: ["Are you hungry? Come here!"], no: [
      ["Have you hungry? Come here!", ...HM, `Hladový se „je“: ${C("<b>Are</b> you hungry?")}`],
      ["Are you hungry? Go here!", "Go or come?", "Jdi, nebo pojď?", `${C("come")} = směrem ke mně, ${C("go")} = pryč ode mě. Pojď sem: ${C("Come here!")}`]] },
    "Šikulka!": { ok: ["Well done!"], no: [
      ["Good done!", ...HM, `U slovesa stojí příslovce: ${C("well")} = dobře. ${C("good")} = dobrý. Pochvala: ${C("Well done!")}`],
      ["Good night!", "Not yet! I don't want to sleep!", "Ještě ne! Já nechci spát!", `${C("Good night")} je před spaním. Pochvala: ${C("Well done!")}`]] },
    "Dobrou noc, Aničko!": { ok: ["Good night, Anička!"], no: [
      ["Good evening, Anička!", "But I'm going to bed!", "Ale já už jdu spát!", `${C("Good evening")} je pozdrav při setkání večer. Před spaním: ${C("Good night")}.`],
      ["Good nights, Anička!", "How many nights?", "Kolik nocí?", `Jedna noc: ${C("Good night")}, bez ${C("-s")}.`]] },
    "Mám tě {rád~ráda}, Aničko.": { ok: ["I love you too, Anička."], no: [
      ["I love you to, Anička.", "To where?", "Kam?", `${C("too")} = taky (dvě o), ${C("to")} = do, k. Znějí stejně.`],
      ["I'm love you, Anička.", ...HM, `${C("love")} už sloveso je, ${C("am")} k němu nepatří: ${C("I love you.")}`]] },
    "Ano, půjdu.": { ok: ["Yes, I will."], no: [
      ["Yes, I'll.", "You'll what?", "Co uděláte?", `V krátké odpovědi se nestahuje: ${C("Yes, I will.")} Zápor ano: ${C("No, I won't.")}`],
      ["Yes, I going.", ...HM, `Na ${C("Will you…?")} odpovíš ${C("Yes, I will.")} A ${C("going")} by potřebovalo ${C("I'm")}.`]] },
    /* the restaurant */
    "Ne, nemám. Máte volný stůl?": { ok: ["No, I haven't. Have you got a free table?"], no: [
      ["No, I haven't. Have you got free table?", ...HM, `Jeden stůl → člen: ${C("<b>a</b> free table")}.`],
      ["No, I haven't. You have got a free table?", ...HM, `Otázka začíná slovesem: ${C("<b>Have you</b> got…?")}`]] },
    "Jsem tady {sám~sama}.": { ok: ["Just me, please."], no: [
      ["I'm lonely, please.", "Oh dear! Would you like a hug?", "Ale jejej! Chcete obejmout?", `${C("lonely")} = osamělý, smutný. O jeden stůl si řekneš ${C("Just me")} nebo ${C("I'm alone")}.`],
      ["Just I, please.", ...HM, `Po ${C("just")} se říká ${C("me")}: ${C("Just me.")}`]] },
    "U okna, prosím.": { ok: ["By the window, please.", "By the fire, please."], no: [
      ["On the window, please.", "On it? You'll fall!", "Na něm? Spadnete!", `${C("on")} = na (povrchu), ${C("by")} = u, vedle: ${C("by the window")}.`]] },
    "Velké, prosím.": { ok: ["A large one, please.", "A small one, please."], no: [
      ["A large, please.", "A large what?", "Velké co?", `Přídavné jméno nestojí samo, doplň ${C("one")}: ${C("a large <b>one</b>")} = velké (pivo).`]] },
    "Neperlivou, prosím.": { ok: ["Still, please.", "Sparkling, please."], no: [
      ["Without bubbles water, please.", ...HM, `Neperlivá = ${C("still")}, perlivá = ${C("sparkling")}.`]] },
    "Ano, s citronem.": { ok: ["Yes, with lemon, please.", "No lemon, thank you."], no: [
      ["Yes, with a lemon, please.", "A whole lemon?", "Celý citron?", `${C("a lemon")} je celý citron. Plátek v čaji je ${C("with lemon")}, bez členu.`]] },
    "Ano, s mlékem.": { ok: ["Yes, with milk, please.", "No milk, thank you."], no: [
      ["Yes, with a milk, please.", ...HM, `${C("milk")} je nepočitatelné, bez ${C("a")}: ${C("with milk")}.`]] },
    "Ano, s ledem.": { ok: ["Yes, with ice, please.", "No ice, thank you."], no: [
      ["Yes, with an ice, please.", "An ice cream in your drink?", "Zmrzlinu do pití?", `${C("ice")} je nepočitatelné: ${C("with ice")}. ${C("an ice")} je zmrzlina.`]] },
    "Ano, se skořicí.": { ok: ["Yes, with cinnamon, please.", "No cinnamon, thank you."], no: [
      ["Yes, with a cinnamon, please.", ...HM, `Koření je nepočitatelné: ${C("with cinnamon")}, bez členu.`]] },
    "Ano, chutná mi.": { ok: ["Yes, it's delicious."], no: [
      ["Yes, it likes me.", "The food likes you?", "To jídlo má rádo vás?", `V češtině „něco chutná mně“, v angličtině „já mám rád něco“: ${C("I like it")}, nebo ${C("It's delicious")}.`],
      ["Yes, I'm delicious.", "I hope nobody eats you!", "Snad vás nikdo nesní!", `${C("it's")} = to je (to jídlo). ${C("I'm")} = já jsem – to bys chutnal{~a} ty.`]] },
    "Ano, je to výborné!": { ok: ["Yes, it's excellent!"], no: [
      ["Yes, is excellent!", "What is?", "Co je?", `Podmět se v angličtině nevynechává: ${C("<b>It</b> is")} = ${C("It's")}. Čeština si vystačí s „je“.`],
      ["Yes, it's excellently!", ...HM, `Po ${C("is")} stojí přídavné jméno: ${C("excellent")}. ${C("excellently")} = výborně (jak?).`]] },
    "Ne, děkuju. Zaplatím, prosím.": { ok: ["No, thank you. Can I have the bill, please?"], no: [
      ["No, thank you. Can I have the bull, please?", "The bull is in the field!", "Býk je na louce!", `${C("bill")} = účet, ${C("bull")} = býk.`],
      ["No, please. Can I have the bill, thank you?", ...HM, `Odmítáš: ${C("No, thank you")}. Prosíš: ${C("please")}.`]] },
    "Ano, tady máte.": { ok: ["Yes, here you are."], no: [
      ["Yes, here you have.", "I have what?", "Co mám?", `Když něco podáváš: ${C("Here you are.")} Doslovný překlad nefunguje.`]] },
    "Ano, dám si pivo.": { ok: ["Yes, I'll have a beer.", "No, thank you."], no: [
      ["Yes, I'll give me a beer.", ...HM, `„Dám si“ není ${C("give")}, ale ${C("have")}: ${C("I'll have a beer.")}`]] },
    "Chci jíst.": { ok: ["I'd like to eat.", "I'd like to sleep."], no: [
      ["I'd like eat.", ...HM, `Po ${C("I'd like")} je sloveso s ${C("to")}: ${C("I'd like <b>to</b> eat.")}`]] },
    "Dobře, tady máte.": { ok: ["All right, here you are.", "No, thank you."], no: [
      ["All right, here you have.", "I have what?", "Co mám?", `Když něco podáváš: ${C("Here you are.")}`]] },
    "Ano, mám velký hlad!": { ok: ["Yes, I'm very hungry!"], no: [
      ["Yes, I have a big hungry!", ...HM, `${C("hungry")} je přídavné jméno: ${C("I'm hungry")}. Zesílíš ho slovem ${C("very")}: ${C("I'm very hungry")}.`],
      ["Yes, I'm very angry!", "Oh! What have I done?", "Jé! Co jsem udělal?", `${C("hungry")} = hladový, ${C("angry")} = naštvaný. Pozor na h na začátku.`]] }
  });

  /* lines that talk about Czech itself, or that sound odd when simply swapped */
  const OV = {
    "Příšery v lese mluví česky": ["The monsters in the forest speak English", "Příšery v lese mluví anglicky"],
    "Mluvíte krásně česky": ["You speak beautiful English", "Mluvíte krásně anglicky"],
    "za krásnou češtinu": ["for your beautiful English", "za krásnou angličtinu"],
    "Svíčková je tady výborná": ["The steak pie is excellent here", "Masový koláč je tady výborný"],
    "Mám rád guláš": ["I like roast beef", "Mám rád hovězí pečeni"],
    "Chci připravit celý její dům": ["This year she wants a real Czech Christmas, so I want to get her whole house ready", "Letos chce opravdové české Vánoce, tak jí chci připravit celý dům"],
    "Taky dobře": ["I'm fine too", "Taky dobře"], "Otevíráme brzy": ["We're opening soon", "Otevíráme brzy"],
    "Co nejdřív": ["What do you need first", "Co nejdřív"], "Upekla jsem ho včera": ["I baked them yesterday", "Upekla jsem ho včera"],
    "Cukroví vezmete tady": ["You can take the biscuits from here", "Cukroví vezmete tady"],
    "Je studená": ["It's cold", "Je studená"], "Tady je": ["Here's", "Tady je"],
    "Kde": ["Where", "Kde"],
    "Slyšel jsem o Štědrém dnu": ["I heard about Christmas Eve", "Slyšel jsem o Štědrém večeru"],
    "Haf haf": ["Woof woof", "Haf haf"],
    "Pojď spinkat": ["Time for bed", "Pojď spinkat"],
    "Představ si, že jsem v kuchyni": ["Imagine that I'm in the kitchen", "Představ si, že jsem v kuchyni"],
    "Jak mě zavoláš": ["What will you call out", "Jak mě zavoláš"],
    "Stůjte": ["Stop", "Stůjte"],
    "Lhota": ["Lindley", "Lindley (naše vesnice)"],
    "Kapra prodává pán na návsi": ["The man on the green sells carp", "Kapra prodává pán na návsi"],
    "Je Štědrý den": ["It's Christmas Eve", "Je Štědrý den"]
  };
  for (const [k, v] of Object.entries(OV)) EN_CHUNK[normKey(k)] = v;
  Object.assign(EN_TEXT, { "Something stirs, just out of reach…": "Něco se pohnulo, těsně mimo dosah…" });

  /* names and roles of the villagers, and what the monsters say */
  const WHO = {
    horakova: ["Mrs Harper", "starší sousedka"], pepik: ["Joe", "kluk z vesnice"], hostinsky: ["innkeeper", "hostinský"], prodavacka: ["shopkeeper", "prodavačka"],
    karel: ["Charlie", "trenér"], rybar: ["fisherman", "rybář"], myslivec: ["forester", "myslivec"], kocka: ["cat", "kočka"], pes: ["dog", "pes z hospody"],
    kaprar: ["carp seller", "prodavač kaprů"], babicka: ["Mrs Newman", null], cisnik: ["waiter", "číšník"], vavra: ["Mr Walker", "štamgast"]
  };
  for (const [id, [name, role]] of Object.entries(WHO)) { NPCS[id].name = name; if (role) NPCS[id].role = role; }
  const MO = {
    skritek: ["Goblin", "A goblin blocks your way!", "Skřítek ti zastoupil cestu!", "The goblin ran off into the forest.", "Skřítek utekl do lesa."],
    bludicka: ["Wisp", "A wisp is leading you to the bog…", "Bludička tě láká do bažiny…", "The wisp went out.", "Bludička zhasla."],
    hejkal: ["Howler", "The howler hoots loudly!", "Hejkal hlasitě houká!", "The howler vanished into the forest.", "Hejkal zmizel v lese."],
    kralovna: ["Queen of the Wisps", "The Queen raises her lantern!", "Královna bludiček zvedá lucernu!", "The lights went out. The road is clear.", "Světla zhasla. Cesta je volná."],
    panak: ["Straw dummy", "Fight the dummy!", "Bojuj s panákem! (trénink – nic ti neudělá)", "The dummy fell over!", "Panák spadl!"]
  };
  for (const [id, [n, i1, i2, w1, w2]] of Object.entries(MO)) Object.assign(MON[id], { name: n, intro: [i1, i2], win: [w1, w2] });
  MON.kralovna.enrage = ["The Queen is furious!", "Královna zuří: teď udeří silněji!"];

  /* the shop */
  const GO = {
    lektvar: ["potion", "lektvar", "Vyléčí 15 ❤ – v boji i z batohu"], napoveda: ["hint scroll", "nápověda", "V boji: ubere špatné odpovědi"],
    kouzlo: ["charm", "překladové kouzlo", "V rozhovoru: ukáže celou češtinu"], krystal: ["crystal", "krystal vzpomínek", "Lekce angličtiny a ztracená vzpomínka"]
  };
  for (const g of GOODS) [g.cz, g.en, g.what] = GO[g.id];
}
function askOptionsEn(it) {
  const n = it.cz, right = { t: `Can I have a ${n}, please?`, ok: true };
  const wrong = [
    { t: `Can I have ${n}, please?`, react: "[Hm|Hm]…", rule: `Jedna počitatelná věc potřebuje člen: ${C("<b>a</b> " + n)}.` },
    { t: `Can I have an ${n}, please?`, react: "[Hm|Hm]…", rule: `${C("an")} jen před samohláskou. ${C(n)} začíná souhláskou: ${C("a " + n)}.` },
    { t: `I can have a ${n}, please?`, react: "[Můžete|Can you]?", rule: `V otázce jde sloveso dopředu: ${C("<b>Can I</b> have…?")}` },
    { t: `I like a ${n}, please.`, react: "[To je hezké|That's nice]!", rule: `${C("I like")} = mám rád. Prosba: ${C("Can I have…?")} nebo ${C("I'd like…")}` }];
  return [right, ...shuffle(wrong).slice(0, 2)];
}
function orderOptionsEn(d) {
  return [{ t: `I'd like ${d.acc}, please.`, ok: true }, { t: `I'd like ${d.bad}, please.`, react: "[Prosím|Pardon]?", rule: d.why },
    pick([{ t: `I like ${d.acc}, please.`, react: "[To mě těší|I'm glad]! [A co si dáte|And what will you have]?", rule: `${C("I like")} = mám rád (obecně). Objednávka: ${C("I'd like")} = chtěl bych.` },
      { t: `I'm ${d.acc}, please.`, react: "[Těší mě|Pleased to meet you]! [Ha ha|Ha ha]!", rule: `${C("I'm")} = já jsem. Objednávka: ${C("I'd like…")} nebo ${C("I'll have…")}` }])];
}
