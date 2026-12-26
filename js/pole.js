/* Vzpomínky – v3.1 chapter 2, part 2: the bus driver, the fields at noon, the walk home. Three lessons, four monsters, their questions.
   The story scenes are sealed in story/scenes4.dat, the memories in story/ch2.dat. */
"use strict";

/* ---------- people ---------- */
Object.assign(NPCS, {
  ridic: { name: "řidič", role: "bus driver · say vy", first: [{ s: "[Dobrý den|Hello]!" }],
    again: [["[Autobus jede v pět|The bus leaves at five|jede=goes (jet · on) · v pět=at five (v + accusative)]."], ["[Jízdní řád nikdy nelže|The timetable never lies|jízdní řád=timetable · nikdy=never · nelže=doesn't lie (lhát · on)]."], ["[Za pět minut jedu|I'm leaving in five minutes|za pět minut=in five minutes (za + accusative) · jedu=I'm going (jet · já)]. [Říkám to celý den|I've been saying that all day|říkám=I say · celý den=all day]."]] },
  sedlak: { name: "sedlák", role: "farmer · say vy", first: [{ s: "[Dobrý den|Hello]!" }], again: [["[Dobrý den|Hello]!"]],
    againFn: () => S.flags.f_boss ? [["[Sněží|It's snowing]! [Konečně|At last]!"], ["[Teď můžu jít domů|Now I can go home|teď=now · můžu=I can (moct · já) · jít domů=to go home]. [Děkuju|Thank you]!"]]
      : [["[Mluvte slušně|Speak politely|mluvte=speak! (to vy) · slušně=politely]. [A říkejte jí vy|And say vy to her|říkejte=say! (to vy) · jí=to her (dative)]."], ["[Stojí na křižovatce|She's standing at the crossroads|stojí=stands (stát · ona) · na křižovatce=at the crossroads (locative: křižovatka → křižovatce)]."]] }
});
Object.assign(SPK, { polednice: { name: tl("Polednice", "Lady Midday"), role: t("the Lady of Noon · say vy", "paní poledne"), mon: "polednice" } });
Object.assign(SCENE_SRC, { field_arrive: tl("Pole", "The fields"), field_pre: tl("Polednice", "Lady Midday"), field_win: tl("Polednice", "Lady Midday"), home_evening: tl("Lhota", "Lindley") });

const THINGS = ["f_klobouk", "f_vidle", "f_dzban"], thingsN = () => THINGS.filter(k => S.flags[k]).length;

/* ---------- Klára, from the square to the linden ---------- */
const klaraQ1 = NPCS.klara.quest;
function stepsPlan() {
  return [
    { s: "[Slyšíš to|Can you hear that|slyšíš=you hear (slyšet · ty) · to=it]? [Zvoní poledne|It's striking noon|zvoní=rings (zvonit) · poledne=noon (neuter)]. [Ale na poli je léto|But in the fields it's summer|na poli=in the field (locative: pole → poli) · léto=summer (neuter)]." },
    { ask: "[Řidič tě viděl naposledy|The driver was the last to see you|řidič=driver · tě=you (ty, as the object) · viděl=saw (vidět, past, he) · naposledy=last, for the last time]. [Zeptáš se ho|Will you ask him|zeptáš se=you'll ask (zeptat se · ty) · ho=him (genitive)]?", o: [
      { t: "Ano, zeptám se ho.", ok: true },
      { t: "Ano, zeptám se on.", react: "[On|He]? [Hm|Hm]…", rule: `${C("zeptat se")} (to ask) takes the genitive: ${C("on")} → ${C("ho")}. You ask <i>of</i> somebody.` },
      { t: "Ano, zeptáš se ho.", react: "[Já|Me]? [Ne, ty|No, you]!", rule: `${C("-ám")} = I (${C("zeptám se")}), ${C("-áš")} = you (${C("zeptáš se")}).` }] },
    { s: "[{p?Přivezl~Přivezla} jsem ti učebnici|I brought you your textbook|{p?přivezl~přivezla} jsem=I brought (přivézt, past, {p?man~woman} speaking) · ti=you (ty, dative) · učebnici=textbook (accusative: učebnice → učebnici)]. [Byla pod postelí|It was under the bed|byla=it was (feminine) · pod postelí=under the bed (pod + instrumental)]." },
    { s: "A Czech textbook, soft with use. Every margin is full of your handwriting. Between two pages, something cold is humming." },
    { do: "fPlan" }];
}
function stepsReport() {
  return [
    { ask: "[Tak co|So]? [Co říkala|What did she say|co=what · říkala=said (říkat, past, she)]?", o: [
      { t: "Že jsem {šel~šla} za světlem.", ok: true },
      { t: "Že jsem {šel~šla} za světlo.", react: "[Za světlo|For a light (wrong form)]? [Hm|Hm]…", rule: `Following or going after something: ${C("za")} + instrumental, ${C("světlo → za světlem")}.` },
      { t: "Že jsem {šla~šel} za světlem.", react: "[{Šla~Šel}|(a {woman~man} says that)]? [Kdo|Who]?", rule: `The past matches who did it. A {man~woman} says ${C("{šel~šla} jsem")}.` }] },
    { ask: "[A kdo tě našel|And who found you|a=and · kdo=who · tě=you (ty, as the object) · našel=found (najít, past, he)]?", o: [
      { t: "Našel mě myslivec.", ok: true },
      { t: "Našel já myslivec.", react: "[Já|I]? [Ne, ty|No, you]!", rule: `The one who is found is the object: ${C("já")} → ${C("mě")}.` },
      { t: "Našla mě myslivec.", react: "[Našla|Found (she)]? [Myslivec je muž|The forester is a man|je=is · muž=man]!", rule: `${C("myslivec")} is masculine, so ${C("našel")}. ${C("našla")} is for a woman.` }] },
    { s: "[Tak jdeme za myslivcem|Then we're going to see the forester|tak=so, then · jdeme=we're going (jít · my) · za myslivcem=to see the forester (za + instrumental: myslivec → myslivcem)]. [Domů, do Lhoty|Home, to Lhota|domů=home (movement) · do Lhoty=to Lhota (do + genitive)]." },
    { s: "[Počkáme na tebe u lípy|We'll wait for you by the linden|počkáme=we'll wait (počkat · my) · na tebe=for you (na + accusative) · u lípy=by the linden (u + genitive: lípa → lípy)]." },
    { do: "fHome" }];
}
function stepsClues() {
  return [
    { ask: "[Tak od rybníka|So, from the pond|tak=so · od rybníka=from the pond (od + genitive: rybník → rybníka)]. [Bojíš se|Are you afraid|bojíš se=you're afraid (bát se · ty)]?", o: [
      { t: "Trochu. Ale nejsem {sám~sama}.", ok: true },
      { t: "Trochu. Ale nemám {sám~sama}.", react: "[Co nemáš|What haven't you got|co=what · nemáš=you don't have]?", rule: `You <i>are</i> alone, so být: ${C("nejsem {sám~sama}")}. ${C("nemám")} = I don't have.` },
      { t: "Trochu. Ale nejsem {sama~sám}.", react: "[{Sama~Sám}|Alone ({feminine~masculine})]? [Hm|Hm]…", rule: `Alone matches you like an adjective: a man is ${C("sám")}, a woman ${C("sama")}.` }] },
    { s: "[To nejsi|You're not|to nejsi=that you're not (být · ty)]. [Pojďme domů|Let's go home|pojďme=let's go (jít · my) · domů=home (movement)]. [Babička vaří|Grandma's cooking|babička=grandma · vaří=cooks (vařit · ona)]." },
    { do: "fEvening" }];
}
NPCS.klara.quest = () => {
  const F = S.flags;
  if (!F.m_ani) return klaraQ1();
  if (F.f_done) return null;
  if (!F.f_plan) return stepsPlan();
  if (F.f_home) return F.f_photo && F.f_trace ? stepsClues()
    : !F.f_photo ? [{ s: "[Zeptej se paní Horákové|Ask Mrs Horáková|zeptej se=ask! (to ty) · paní Horákové=Mrs Horáková (genitive: -á → -é)]. [Prý má fotku|She has a photo, they say|prý=so they say · má=has (mít · ona) · fotku=photo (accusative: fotka → fotku)]." }]
    : [{ s: "[Myslivec stojí u lesa|The forester is standing by the forest|stojí=stands (stát · on) · u lesa=by the forest (u + genitive)]. [Něco nám neřekl|There's something he didn't tell us|něco=something · nám=us (dative) · neřekl=didn't say (říct, past, he)]." }];
  if (F.f_boss) return stepsReport();
  if (!F.f_driver) return [{ s: "[Řidič stojí na zastávce|The driver is standing at the stop|řidič=driver · stojí=stands (stát · on) · na zastávce=at the stop (locative: zastávka → zastávce)]. [Zeptej se ho|Ask him|zeptej se=ask! (to ty) · ho=him (genitive)]." }];
  return [{ s: "[Kdo chodí na pole v poledne|Who goes to the fields at noon|kdo=who · chodí=goes (chodit · on) · na pole=to the field (accusative) · v poledne=at noon]? [Nikdo|Nobody]. [Vrať se, prosím|Come back, please|vrať se=come back! (to ty)]." }];
};
const klaraAgain1 = NPCS.klara.againFn;
NPCS.klara.againFn = () => S.flags.f_done ? [["[Dáš si čaj|Would you like some tea|dáš si=you'll have (dát si · ty) · čaj=tea (masculine)]? [Bez cukru, vím|No sugar, I know|bez cukru=without sugar (bez + genitive) · vím=I know]. [Ne|No]. [S jedním|With one|s jedním=with one (s + instrumental)]."], ["[Zítra se podíváme na rybník|Tomorrow we'll look at the pond|zítra=tomorrow · se podíváme=we'll look (podívat se · my) · na rybník=at the pond (accusative)]. [Spolu|Together]."]] : klaraAgain1();
const anickaAgain1 = NPCS.anicka.again;
NPCS.anicka.againFn = () => S.flags.f_done ? [["[Koník už spí|The little horse is asleep already|koník=little horse · už=already · spí=sleeps (spát · on)]."], ["[Přečteš mi pohádku|Will you read me a story|přečteš=you'll read (přečíst · ty) · mi=to me · pohádku=fairy tale (accusative: pohádka → pohádku)]? [Tu o rybníku|The one about the pond|tu=that one (feminine accusative) · o rybníku=about the pond (o + locative)]!"]]
  : S.flags.f_home ? [["[Kde je babička|Where's Grandma|kde=where · babička=grandma]?"], ["[Mám studené nohy|My feet are cold|mám=I have · studené=cold (plural) · nohy=legs, feet]."]] : anickaAgain1;

/* ---------- the driver: what time was it? ---------- */
NPCS.ridic.quest = () => {
  const F = S.flags; if (!F.f_plan || F.f_driver) return null;
  return [
    { ask: "[Vás znám|I know you|vás=you (vy, as the object) · znám=I know (znát · já)]! [Vy jste ta rukavice|You're the glove|vy=you · jste=are (být · vy) · ta rukavice=that glove (feminine)]! [V kolik jste {přijel~přijela}|What time did you arrive|v kolik=at what time · jste {přijel~přijela}=you arrived (přijet, past, vy to one {man~woman})]?", o: [
      { t: "V šest večer.", ok: true },
      { t: "Na šest večer.", react: "[Na šest|For six]? [Hm|Hm]…", rule: `At a time: ${C("v")} + accusative, ${C("v šest")}. ${C("na šest")} is 'for six', like a table booking.` },
      { t: "V šesti večer.", react: "[V šesti|In six]? [V šesti čem|In six what|čem=what (locative)]?", rule: `Clock times keep the plain number: ${C("v šest")}. ${C("v šesti")} would be 'in six (houses, bags…)'.` }] },
    { s: "[Přesně|Exactly]! [V jízdním řádu je osmnáct nula nula|In the timetable it's 18:00|v jízdním řádu=in the timetable (locative) · osmnáct nula nula=eighteen zero zero]. [{Vystoupil~Vystoupila} jste u lesa|You got off by the forest|{vystoupil~vystoupila} jste=you got off (vystoupit, past, vy) · u lesa=by the forest (u + genitive)]." },
    { ask: "[Ve čtvrt na sedm jsem jel zpátky|At quarter past six I drove back|ve čtvrt na sedm=at 6:15 (a quarter towards seven) · jel jsem=I drove (jet, past, man speaking) · zpátky=back]. [Rozumíte|Do you understand|rozumíte=you understand (rozumět · vy)]? [Kolik to bylo|What time was that|kolik=how much, what time · to bylo=it was (neuter)]?", o: [
      { t: "Šest patnáct.", ok: true },
      { t: "Sedm patnáct.", react: "[To už jsem byl doma|By then I was at home|už=already · byl jsem=I was · doma=at home]!", rule: `Czech looks ahead: ${C("čtvrt na sedm")} is a quarter of the way <i>to</i> seven = 6:15.` },
      { t: "Šest čtyřicet pět.", react: "[To je pozdě|That's late|to je=that is · pozdě=late]!", rule: `6:45 is ${C("tři čtvrtě na sedm")}, three quarters of the way to seven. ${C("čtvrt na sedm")} = 6:15.` }] },
    { s: "[Nikdo tam nebyl|Nobody was there|nikdo=nobody · tam=there · nebyl=wasn't (a double negative)]. [Jen světlo na poli|Only a light in the field|jen=only · světlo=light (neuter) · na poli=in the field (locative)]. [Zelené|A green one|zelené=green (neuter, matches světlo)]." },
    { s: "[Tohle leželo u cesty|This was lying by the road|tohle=this · leželo=was lying (ležet, past, neuter) · u cesty=by the road (u + genitive: cesta → cesty)]. [Je to studené|It's cold|je to=it is · studené=cold (neuter)]. [Je to vaše|Is it yours|vaše=yours (vy, neuter)]?" },
    { s: "[Když musíte na pole, mluvte slušně|If you must go to the fields, speak politely|když=when, if · musíte=you must (muset · vy) · na pole=to the field (accusative) · mluvte=speak! (to vy) · slušně=politely]. [Ona to má ráda|She likes that|ona=she · to=it · má ráda=likes]." },
    { do: "fDriver" }];
};

/* ---------- the farmer under the tree ---------- */
const THING_LINE = {
  f_klobouk: "[Klobouk je na západě|The hat is in the west|klobouk=hat (masculine) · na západě=in the west (locative: západ → západě)].",
  f_vidle: "[Vidle jsou na jihovýchodě|The pitchfork is in the south-east|vidle=pitchfork (always plural) · jsou=are · na jihovýchodě=in the south-east (locative)].",
  f_dzban: "[Džbán je na jihozápadě|The jug is in the south-west|džbán=jug (masculine) · na jihozápadě=in the south-west (locative)]." };
NPCS.sedlak.quest = () => {
  const F = S.flags;
  if (!F.f_job) return [
    { s: "[Psst|Shh]! [Pojďte sem|Come here|pojďte=come! (to vy) · sem=here (movement)]! [Do stínu|Into the shade|do stínu=into the shade (do + genitive: stín → stínu)]!" },
    { s: "[V poledne nikdo nepracuje|Nobody works at noon|v poledne=at noon · nikdo=nobody · nepracuje=doesn't work (a double negative)]. [Ona to nedovolí|She won't allow it|ona=she · nedovolí=won't allow (dovolit · ona)]." },
    { ask: "[Nechal jsem na poli klobouk, vidle a džbán|I left my hat, pitchfork and jug in the field|nechal jsem=I left (nechat, past, man speaking) · na poli=in the field · klobouk=hat · vidle=pitchfork (always plural) · džbán=jug]. [Přinesete mi je|Will you bring them to me|přinesete=you'll bring (přinést · vy) · mi=to me (dative) · je=them]?", o: [
      { t: "Ano, přinesu vám je.", ok: true },
      { t: "Ano, přinesu ti je.", react: "[My si tykáme|Are we on first-name terms|tykat si=to say ty to each other]?", rule: `He's a stranger, so vy: <i>to you</i> = ${C("vám")}. ${C("ti")} is for people you call ty.` },
      { t: "Ano, přinesu vás je.", react: "[Mě|Me]? [Já jsem těžký|I'm heavy|těžký=heavy (masculine)]!", rule: `Bringing something <i>to</i> someone takes the dative: ${C("vám")}. ${C("vás")} is the one being carried!` }] },
    { s: "[Děkuju|Thank you]! [Pozor na divoženky|Watch out for the wild women|pozor na=watch out for (+ accusative) · divoženky=wild women of the fields (plural)]. [Rády rozkazují|They love giving orders|rády=gladly (feminine plural) · rozkazují=they give orders (rozkazovat · ony)]!" },
    { do: "fJob" }];
  if (F.f_things) return null;
  if (thingsN() < 3) return [{ s: "[Ještě ne|Not yet|ještě=yet · ne=not]! " + THINGS.filter(k => !F[k]).map(k => THING_LINE[k]).join(" ") }];
  return [
    { ask: "[Máte všechno|Have you got everything|máte=you have (mít · vy) · všechno=everything]? [Dejte mi ten klobouk, prosím|Give me the hat, please|dejte=give! (to vy) · mi=me (dative) · ten klobouk=the hat]!", o: [
      { t: "Tady ho máte.", ok: true },
      { t: "Tady ji máte.", react: "[Ji|Her]? [Klobouk není ona|A hat isn't a she|není=isn't · ona=she]!", rule: `${C("klobouk")} is masculine: ${C("ho")}. ${C("ji")} is for feminine things.` },
      { t: "Tady ho máš.", react: "[Vy mi tykáte|You're saying ty to me|tykat=to say ty to someone]?", rule: `To a stranger, vy: ${C("Tady ho máte")}.` }] },
    { ask: "[Výborně|Excellent]! [A kde jsou vidle|And where's the pitchfork|kde=where · jsou=are · vidle=pitchfork (always plural)]?", o: [
      { t: "Tady je máte.", ok: true },
      { t: "Tady ho máte.", react: "[To je klobouk|That's the hat|to je=that is · klobouk=hat]!", rule: `${C("vidle")} is always plural, like scissors, so 'it' is <i>them</i>: ${C("je")}.` },
      { t: "Tady je mám.", react: "[Vy je máte|You've got them]. [A já|And me]?", rule: `Handing over: ${C("Tady je máte")} (here you have them). ${C("mám")} = I have.` }] },
    { s: "[Ona se bude ptát|She will ask questions|ona=she · se bude ptát=will ask (ptát se, future)]. [Odpovídejte slušně|Answer politely|odpovídejte=answer, keep answering! (to vy) · slušně=politely]. [Až do konce zvonění|Until the bell stops ringing|až do=until (+ genitive) · konce=end (konec → konce) · zvonění=ringing]." },
    { ask: "[Zkusíme to|Let's try it|zkusíme=we'll try (zkusit · my) · to=it]. [Já jsem ona|I'm her|já=I · jsem=am · ona=she]. [Chcete pomoc|You want help|chcete=you want (chtít · vy) · pomoc=help (feminine)]. [Co řeknete|What do you say|co=what · řeknete=you'll say (říct · vy)]?", o: [
      { t: "Mohla byste mi pomoct?", ok: true },
      { t: "Můžeš mi pomoct?", react: "[To je konec|That's the end of you|to je=that is · konec=end]!", rule: `${C("Můžeš")} is ty and blunt. To her: ${C("Mohla byste…?")} = Could you…?` },
      { t: "Mohl byste mi pomoct?", react: "[Ona není pán|She isn't a gentleman|není=isn't · pán=gentleman]!", rule: `The past form matches her: a woman ${C("mohla byste")}, a man ${C("mohl byste")}.` }] },
    { s: "[Výborně|Excellent]! [Tohle bylo ve džbánu|This was in the jug|tohle=this · bylo=was (být, past, neuter) · ve džbánu=in the jug (locative)]. [Svítí to|It's glowing|svítí=it shines · to=it]!" },
    { do: "fThings" }];
};

/* ---------- Lhota in the evening: the photograph and the forester ---------- */
const horQ1 = NPCS.horakova.quest;
NPCS.horakova.quest = () => {
  if (!S.flags.f_home || S.flags.f_photo) return horQ1();
  return [
    { s: "[Dobrý večer, Darene|Good evening, Daren|Darene=Daren (vocative)]! [Podívejte se|Look|podívejte se=look! (to vy)]. [Fotila jsem náves|I took a photo of the green|fotila jsem=I photographed (fotit, past, woman speaking) · náves=village green (the accusative looks the same)]." },
    { s: "[Bylo to dvacátého prosince|It was the twentieth of December|bylo to=it was · dvacátého=twentieth (dates take the genitive) · prosince=December (prosinec → prosince)]. [V deset večer|At ten in the evening|v deset=at ten · večer=in the evening]." },
    { ask: "[Co vidíte pod lípou|What can you see under the linden|co=what · vidíte=you see (vidět · vy) · pod lípou=under the linden (pod + instrumental: lípa → lípou)]?", o: [
      { t: "Nikoho nevidím.", ok: true },
      { t: "Nikoho vidím.", react: "[Koho|Whom|koho=whom]?", rule: `Czech doubles the negative: ${C("nikoho")} (nobody) needs ${C("<b>ne</b>vidím")} too.` },
      { t: "Nikdo nevidím.", react: "[Nikdo|Nobody (as the subject)]? [Hm|Hm]…", rule: `Nobody is the one you don't see, the object: ${C("nikdo → nikoho")}.` }] },
    { s: "[Přesně|Exactly]. [V deset tam nikdo neležel|At ten nobody was lying there|v deset=at ten · nikdo=nobody · tam=there · neležel=wasn't lying (ležet, past)]. [A teď se podívejte na rybník|And now look at the pond|teď=now · na rybník=at the pond (na + accusative)]." },
    { s: "In the photograph the pond is black. Right in the middle of it, a long way down, there is a small green light." },
    { ask: "[Co to je|What is it]? [Já to nevím|I don't know|já=I · to=it · nevím=I don't know (vědět · já)].", o: [
      { t: "Já taky ne. Je to pod vodou.", ok: true },
      { t: "Já taky ne. Je to pod voda.", react: "[Pod voda|Under water (wrong form)]? [Hm|Hm]…", rule: `Where something is, ${C("pod")} takes the instrumental: ${C("voda → pod vodou")}.` },
      { t: "Já taky. Je to pod vodou.", react: "[Vy to víte|You do know|to=it · víte=you know (vědět · vy)]?", rule: `Agreeing with a 'no': ${C("Já taky ne")} (neither do I). ${C("Já taky")} agrees with a 'yes'.` }] },
    { s: "[Zeptejte se myslivce|Ask the forester|zeptejte se=ask! (to vy) · myslivce=forester (genitive: myslivec → myslivce)]. [Neumí lhát|He can't lie|neumí=doesn't know how to (umět · on) · lhát=to lie]." },
    { do: "fPhoto" }];
};
const mysQ2 = NPCS.myslivec.quest;
NPCS.myslivec.quest = () => {
  const F = S.flags; if (!F.f_home || F.f_trace) return mysQ2();
  const said = "[Našel jsem vás v lese|I found you in the forest|našel jsem=I found (najít, past, man speaking) · vás=you (vy, as the object) · v lese=in the forest (locative)]. [Opravdu|Really]!";
  if (!F.f_photo) return [{ s: "[Dobrý večer|Good evening]. " + said }, { s: "He looks at his boots." }];
  return [
    { ask: "[Dobrý večer|Good evening]. " + said, o: [
      { t: "Promiňte, to není pravda.", ok: true },
      { t: "Promiň, to není pravda.", react: "[Promiň|Sorry (informal)]? [Hm|Hm]…", rule: `Even when you catch him out, he gets vy: ${C("promiňte")}.` },
      { t: "Promiňte, to není pravdu.", react: "[Pravdu|Truth (object form)]? [Hm|Hm]…", rule: `After ${C("je / není")} the noun keeps its plain form: ${C("to není pravda")}.` }] },
    { s: "He looks at his boots for a long time." },
    { s: "[Dobře|All right]. [{Ležel~Ležela} jste pod lípou|You were lying under the linden|{ležel~ležela} jste=you were lying (ležet, past, vy) · pod lípou=under the linden (pod + instrumental)]. [V pět ráno|At five in the morning|v pět=at five · ráno=in the morning]. [Úplně {mokrý~mokrá}|Soaking wet|úplně=completely · {mokrý~mokrá}=wet ({masculine~feminine})]." },
    { ask: "[Lhal jsem|I lied|lhal jsem=I lied (lhát, past, man speaking)]. [Bál jsem se|I was afraid|bál jsem se=I was afraid (bát se, past, man speaking)]. [Byly tam stopy|There were footprints|byly=were (být, past, feminine plural) · tam=there · stopy=footprints (feminine plural)].", o: [
      { t: "Odkud a kam vedly?", ok: true },
      { t: "Odkud a kam vedla?", react: "[Vedla|Led (one)]? [Bylo jich moc|There were lots of them|bylo jich moc=there were many of them]!", rule: `Several footprints: feminine plural, ${C("stopy vedly")}. ${C("vedla")} is for one.` },
      { t: "Odkud a kam vede?", react: "[Teď nikam|Now, nowhere|teď=now · nikam=nowhere (movement)]. [To bylo před Vánoci|That was before Christmas|to bylo=that was · před Vánoci=before Christmas (instrumental)]!", rule: `He's talking about then, so past: ${C("vedly")}. ${C("vede")} is present, and one.` }] },
    { s: "[Od rybníka k lípě|From the pond to the linden|od rybníka=from the pond (od + genitive) · k lípě=to the linden (k + dative: lípa → lípě)]. [A od lípy k rybníku|And from the linden to the pond|od lípy=from the linden (genitive) · k rybníku=to the pond (dative)]." },
    { ask: "[Nebyly vaše|They weren't yours|nebyly=weren't · vaše=yours (vy, plural)]. [Vy jste nikam {nešel~nešla}|You didn't walk anywhere|nikam=nowhere (movement) · {nešel~nešla} jste=you didn't go (jít, past, vy)].", o: [
      { t: "Protože jsem {spal~spala}.", ok: true },
      { t: "Protože {spal~spala}.", react: "[Kdo|Who]?", rule: `In the past, 'I' needs ${C("jsem")}: ${C("{spal~spala} jsem")}. Without it: {he~she} slept.` },
      { t: "Protože jsem spím.", react: "[Teď|Now]? [Ha|Ha]!", rule: `Past = the -l form + ${C("jsem")}: ${C("{spal~spala} jsem")}. ${C("spím")} = I'm asleep now.` }] },
    { s: "[Každá stopa byla plná vody|Every footprint was full of water|každá=every (feminine) · stopa=footprint (feminine) · byla=was · plná vody=full of water (plný + genitive: voda → vody)]. [Mrzlo|It was freezing|mrzlo=it was freezing (mrznout, past, ono)]. [Ale ta voda nezmrzla|But that water didn't freeze|ale=but · ta voda=that water · nezmrzla=didn't freeze (zmrznout, past, feminine)]." },
    { do: "fTrace" }];
};

/* ---------- actions ---------- */
const crystalSoon = n => { if (S.crystals === n && S.items.krystal) setTimeout(() => { if (!W.paused) useCrystal(); }, 700); };
Object.assign(ACT, {
  fPlan: () => { S.flags.f_plan = true; addTo("krystal", 1); S.xp += 15; gift("💎 +1 · ⭐ +15"); D.after = () => crystalSoon(9); },
  fDriver: () => { S.flags.f_driver = true; addTo("krystal", 1); S.xp += 25; gift("💎 +1 · ⭐ +25"); D.after = () => crystalSoon(10); },
  fArrive: () => { S.flags.f_arrive = true; W.fade = 1.4; loadMap(MAPS.pole); S.xp += 15; gift(t("⭐ +15 · Somebody is calling from under the tree", "⭐ +15 · Někdo volá zpod stromu")); },
  fJob: () => { S.flags.f_job = true; gift(t("🎩 Three things are lying in the wheat", "🎩 V pšenici leží tři věci")); },
  fFound: () => { S.xp += 5; gift(`🌾 ${thingsN()}/3 · ⭐ +5${thingsN() === 3 ? t(" · Back to the farmer", " · Zpátky k sedlákovi") : ""}`, 2600); },
  fThings: () => { S.flags.f_things = true; addTo("krystal", 1); S.kc += 45; S.xp += 30; gift(`💎 +1 · 💰 +${money(45)} · ⭐ +30`); D.after = () => crystalSoon(11); },
  fBoss: () => { S.flags.f_boss = true; S.xp += 60; addTo("lektvar", 2); addTo("napoveda", 2); bumpStreak(); save(); W.fade = 1.6; loadMap(MAPS.pole); hud(); gift("🔔 ✓ · ⭐ +60 · 🧪 +2 · 💡 +2", 4200); },
  fHome: () => { S.flags.f_home = true; S.xp += 10; gift(t("🌙 It's getting late. Walk home to Lhota", "🌙 Stmívá se. Jdi domů do Lhoty")); D.after = () => loadMap(MAPS.mesto); },
  fPhoto: () => { S.flags.f_photo = true; S.xp += 25; gift("📷 ✓ · ⭐ +25"); },
  fTrace: () => { S.flags.f_trace = true; S.xp += 25; gift("👣 ✓ · ⭐ +25"); },
  fEvening: () => { D.after = () => runScene("home_evening"); },
  fDone: () => { S.flags.f_done = true; S.xp += 80; S.kc += 60; addTo("lektvar", 2); addTo("kouzlo", 1); loadMap(MAPS.village); gift(`⭐ +80 · 💰 +${money(60)} · 🧪 +2 · 🔮 +1`, 4200); }
});

/* ---------- the farmer's things, as little pictures ---------- */
const FPIC = {};
function fieldPic(kind) {
  if (FPIC[kind]) return FPIC[kind];
  const { Buf, RAMP, tone, mix, INK } = A16, b = new Buf(24, 24);
  if (kind === "hat") { b.ball(12, 11, 6, 6, RAMP.straw); for (let x = 1; x < 23; x++) for (let y = 0; y < 5; y++) if (((x - 11.5) / 11) ** 2 + ((y - 2) / 2.6) ** 2 < 1) b.set(x, 13 + y, tone(RAMP.straw, .9 - y * .13 - x * .012, x, y)); b.rect(6, 11, 12, 2, i => RAMP.red[3 - (i > 7)]); }
  if (kind === "fork") { for (let i = 0; i < 15; i++) { b.set(3 + i, 21 - i, RAMP.wood[5]); b.set(4 + i, 21 - i, RAMP.wood[3]); } for (const [x, y] of [[13, 3], [16, 5], [18, 8]]) for (let k = 0; k < 6; k++) b.set(x + k * .6 + 1, y - k * .3 + 1, RAMP.iron[5 - (k > 3)]); for (let k = 0; k < 7; k++) b.set(14 + k * .8, 4 + k * .8, RAMP.iron[4]); }
  if (kind === "jug") { b.ball(12, 14, 7, 7.5, RAMP.red); b.rect(8, 3, 8, 6, (i, j) => tone(RAMP.red, .9 - i * .09, i, j)); b.rect(7, 2, 10, 2, i => RAMP.red[5 - (i >> 2)]); for (let a = 0; a < 12; a++) b.set(18 + Math.sin(a / 11 * 3.1) * 3, 6 + a * .7, RAMP.red[2]); b.rect(6, 13, 12, 2, (i, j) => RAMP.white[4 - (i > 8)]); }
  return (FPIC[kind] = b.outline());
}

/* ---------- monsters ---------- */
const winterField = () => W.map && W.map.id === "pole" && !S.flags.f_boss ? "field" : W.map && W.map.id === "forest" ? "forest" : "park";
Object.assign(MON, {
  divozenka: { name: "Divoženka", en: "wild woman of the wheat", topic: "roz", hp: 6, atk: 11, kc: [16, 24], xp: 34, get where() { return winterField(); },
    intro: ["Divoženka na tebe ukazuje prstem!", "The wild woman points her finger at you!"], win: ["Divoženka zmizela v pšenici.", "The wild woman vanished into the wheat."] },
  klekanice: { name: "Klekánice", en: "evening bell hag", topic: "cas", hp: 6, atk: 11, kc: [17, 25], xp: 36, get where() { return winterField(); },
    intro: ["Klekánice zvoní: je pozdě!", "The bell hag is ringing: it's late!"], win: ["Klekánice odešla za zvonem.", "The bell hag followed her bell away."] },
  ohnivec: { name: "Ohnivec", en: "the fiery man", topic: "kon", hp: 7, atk: 12, kc: [19, 28], xp: 40, get where() { return winterField(); },
    intro: ["Ohnivec čeká na slušné slovo!", "The fiery man is waiting for a polite word!"], win: ["Ohnivec poděkoval a zhasl.", "The fiery man said thank you and went out."] },
  polednice: { name: "Polednice", en: "the Lady of Noon", topic: "bossmix2", hp: 12, atk: 10, rage: 3, bell: true, kc: [80, 80], xp: 110, boss: true, where: "field", pre: "field_pre", post: "field_win",
    intro: ["Polednice zvedá srp. Zvon začíná bít!", "The Lady of Noon raises her sickle. The bell begins to strike! (12 strokes to hold out)"], win: ["Dvanáct! Poledne skončilo.", "Twelve! Noon is over."],
    enrage: ["Slunce pálí!", "The sun burns: she hits harder now!"] }
});
Object.assign(TOPICS, { vy: { cz: "ty a vy", en: "ty or vy" }, roz: { cz: "rozkaz", en: "commands" }, cas: { cz: "kolik je hodin", en: "telling the time" }, kon: { cz: "zdvořilost", en: "would & could" } });
MIXES.bossmix2 = ["vy", "vy", "roz", "roz", "cas", "kon", "kon", "ot", "kam", "min"];

/* a bank row: [sentence, English, right, wrong ones, rule]; "B:" = put the tiles in order: [sentence, English, spare tile, null, rule, end mark, other right orders] */
function bankQ(topic, bank) {
  const [s, en, a, wrong, rule, end, more] = pick(bank).map(q => typeof q === "string" ? X(q) : Array.isArray(q) ? q.map(X) : q);
  if (wrong) return mc(topic, s, en, a, shuffle([a, ...wrong]), rule);
  const full = s.slice(2) + (end || ".");
  return { topic, kind: "build", tiles: shuffle([...s.slice(2).split(" "), a]), ok: [full, ...(more || [])], full, en, rule };
}
const VYQ = [
  ["Paní Horáková, ___ kávu?", "Mrs Horáková, do you want coffee?", "chcete", ["chceš", "chce", "chci"], `An older neighbour gets vy: ${cz("chcete")} (-te).`],
  ["Pepíku, ___ hlad?", "Pepík, are you hungry?", "máš", ["máte", "má", "mám"], `A child gets ty: ${cz("máš")} (-š).`],
  ["Aničko, kam ___?", "Anička, where are you going?", "jdeš", ["jdete", "jde", "jdu"], `Your own daughter gets ty: ${cz("jdeš")}.`],
  ["Pane řidiči, odkud ___?", "Driver, where are you from?", "jste", ["jsi", "je", "jsou"], `A stranger at work gets vy: ${cz("jste")}.`],
  ["Aničko a Pepíku, kde ___?", "Anička and Pepík, where are you?", "jste", ["jsi", "jsou", "je"], `Two people are always vy, even two children: ${cz("jste")}.`],
  ["___, pane doktore!", "Hello, doctor!", "Dobrý den", ["Ahoj", "Čau", "Nazdar"], `The greeting follows too: a doctor gets ${cz("Dobrý den")}.`],
  ["Děkuju ___, paní učitelko.", "Thank you. (to a teacher)", "vám", ["ti", "vás", "tě"], `děkovat takes the dative, and she gets vy: ${cz("vám")}.`],
  ["Děkuju ___, babičko.", "Thank you, Grandma.", "ti", ["vám", "tě", "vás"], `Family gets ty, and děkovat takes the dative: ${cz("ti")}.`],
  ["Karle, to je ___ meč?", "Karel, is that your sword?", "tvůj", ["váš", "tvoje", "můj"], `Karel gets ty, and meč is masculine: ${cz("tvůj")}.`],
  ["Paní starostko, to je ___ klíč?", "Mayor, is that your key?", "váš", ["tvůj", "vaše", "náš"], `A mayor gets vy, and klíč is masculine: ${cz("váš")}.`],
  ["B:Co si přejete", "What would you like? (to a customer)", "přeješ", null, `A customer gets vy: ${cz("přejete")}.`, "?"],
  ["B:Jak se máš", "How are you? (to a child)", "máte", null, `A child gets ty: ${cz("máš")}.`, "?"]];
const ROZ = [
  ["Aničko, ___ sem!", "Anička, come here!", "pojď", ["pojďte", "jdeš", "jít"], `To ty: ${cz("pojď")}. To vy: pojďte.`],
  ["Pane řidiči, ___!", "Driver, wait!", "počkejte", ["počkej", "počkáte", "počkat"], `vy adds -te: ${cz("počkejte")}. počkáte = you will wait.`],
  ["Pepíku, ___ mi!", "Pepík, help me!", "pomoz", ["pomozte", "pomůže", "pomoct"], `pomoct is irregular: ${cz("pomoz")} (ty), pomozte (vy).`],
  ["Prosím vás, ___ pomalu.", "Speak slowly, please. (vy)", "mluvte", ["mluv", "mluvíte", "mluvit"], `mluví → mluv → vy: ${cz("mluvte")}. mluvíte = you speak.`],
  ["Babičko, ___ si!", "Grandma, sit down!", "sedni", ["sedněte", "sedíš", "sednout"], `Family gets ty: ${cz("sedni si")}.`],
  ["Paní Horáková, ___ si!", "Mrs Horáková, sit down!", "sedněte", ["sedni", "sedíte", "sednout"], `vy: -i becomes -ěte: sedni → ${cz("sedněte")}.`],
  ["Děti, ___ dveře!", "Children, close the door!", "zavřete", ["zavři", "zavřou", "zavřít"], `Several people are vy: zavři → ${cz("zavřete")}.`],
  ["Aničko, ___ okno!", "Anička, open the window!", "otevři", ["otevřete", "otevře", "otevřít"], `Two consonants need help, so -i: ${cz("otevři")}.`],
  ["Aničko, ___ na to!", "Anička, don't touch that!", "nesahej", ["nesahejte", "nesahá", "sahej"], `A ban is ne- + the command: ${cz("nesahej")} (ty).`],
  ["___ domů!", "Let's go home!", "Pojďme", ["Pojďte", "Pojď", "Jdete"], `Let's = -me: ${cz("Pojďme")}.`],
  ["Karle, ___ mi ten meč!", "Karel, give me that sword!", "dej", ["dejte", "dá", "dát"], `dají → ${cz("dej")} (ty), dejte (vy).`],
  ["___ se, paní Nováková!", "Don't be afraid, Mrs Nováková!", "Nebojte", ["Neboj", "Nebojíte", "Nebát"], `bát se → neboj se (ty), ${cz("nebojte se")} (vy).`],
  ["B:Počkejte chvíli", "Wait a moment! (vy)", "počkej", null, `vy → ${cz("počkejte")}.`, "!", ["Chvíli počkejte!"]],
  ["B:Pojď domů", "Come home! (ty)", "pojďte", null, `ty → ${cz("pojď")}.`, "!"],
  ["B:Zavřete ty dveře", "Close that door! (vy)", "zavři", null, `vy → ${cz("zavřete")}.`, "!", ["Ty dveře zavřete!"]]];
const KON = [
  ["{Chtěl~Chtěla} ___ kávu, prosím.", "I'd like a coffee, please.", "bych", ["bys", "by", "byste"], `I would → ${cz("bych")}. {chtěl~chtěla} bych is the polite chci.`],
  ["Pane, ___ mi pomoct?", "Sir, could you help me?", "mohl byste", ["mohl bys", "mohla byste", "mohl bych"], `vy to a man: ${cz("mohl byste")}.`],
  ["Paní Horáková, ___ mi pomoct?", "Mrs Horáková, could you help me?", "mohla byste", ["mohl byste", "mohla bys", "mohla bych"], `vy to a woman: ${cz("mohla byste")}. The past form matches her.`],
  ["Pepíku, ___ počkat?", "Pepík, could you wait?", "mohl bys", ["mohl byste", "mohla bys", "mohl by"], `ty → ${cz("bys")}, and Pepík is a boy: mohl.`],
  ["Aničko, ___ zavřít dveře?", "Anička, could you close the door?", "mohla bys", ["mohl bys", "mohla byste", "mohla by"], `ty to a girl: ${cz("mohla bys")}.`],
  ["Co byste ___, paní Nováková?", "What would you like, Mrs Nováková?", "chtěla", ["chtěl", "chcete", "chtít"], `One woman, vy: ${cz("chtěla byste")}, singular and feminine.`],
  ["Karel ___ čaj.", "Karel would like tea.", "by chtěl", ["bych chtěl", "by chtěla", "byste chtěl"], `he, she, it, they → ${cz("by")}. Karel → chtěl.`],
  ["Chtěli ___ dvě polévky.", "We'd like two soups.", "bychom", ["byste", "by", "bych"], `we would → ${cz("bychom")}.`],
  ["To ___ hezké.", "That would be nice.", "by bylo", ["bude", "bylo", "by byl"], `to is neuter: ${cz("to by bylo")}. bude = will be.`],
  ["{Chtěl~Chtěla} bych ___ česky.", "I'd like to speak Czech.", "mluvit", ["mluvím", "mluvil", "mluv"], `After {chtěl~chtěla} bych comes the infinitive: ${cz("mluvit")}.`],
  ["B:{Chtěl~Chtěla} bych polévku", "I'd like soup.", "bys", null, `I would → ${cz("bych")}, in second place.`, ".", ["Polévku bych {chtěl~chtěla}."]],
  ["B:Mohl byste mluvit pomaleji", "Could you speak more slowly? (vy, to a man)", "bys", null, `vy → ${cz("byste")}.`, "?"]];
const CASQ = [
  ["___ tři hodiny.", "It's three o'clock.", "Jsou", ["Je", "Jsem", "Jste"], `2, 3 and 4 are plural: ${cz("jsou tři hodiny")}. 5 and up: je pět hodin.`],
  ["Je pět ___.", "It's five o'clock.", "hodin", ["hodiny", "hodina", "hodinu"], `5 and up → genitive plural: ${cz("pět hodin")}.`],
  ["Je ___ hodina.", "It's one o'clock.", "jedna", ["jeden", "jedno", "jednu"], `hodina is feminine: ${cz("jedna hodina")}.`],
  ["Přijdu ve ___.", "I'll come at two.", "dvě", ["dva", "dvou", "druhé"], `hodina is feminine, so ${cz("ve dvě")}, never ve dva.`],
  ["Přijdu v ___.", "I'll come at one.", "jednu", ["jedna", "jedné", "jeden"], `At = v + accusative: jedna → ${cz("v jednu")}.`],
  ["Vlak jede ___.", "The train goes at noon.", "v poledne", ["na poledne", "do poledne", "poledne"], `At noon = ${cz("v poledne")}. do poledne = until noon.`],
  ["Kdo chodí ven ___?", "Who goes out at night?", "v noci", ["v noc", "noci", "na noc"], `At night = ${cz("v noci")} (locative: noc → noci).`],
  ["Přijedu ___ pondělí.", "I'll arrive on Monday.", "v", ["na", "do", "za"], `On a day = v + accusative: ${cz("v pondělí")}.`],
  ["Přijedu ve ___.", "I'll arrive on Wednesday.", "středu", ["středa", "středě", "středy"], `On a day = v + accusative: středa → ${cz("ve středu")}.`],
  ["V ___ jede autobus?", "What time does the bus go?", "kolik", ["kdy", "jaký", "hodin"], `What time = ${cz("v kolik")}. kdy = when, without v.`],
  ["Dobrou noc! Je deset ___.", "Good night! It's ten in the evening.", "večer", ["ráno", "odpoledne", "poledne"], `10 pm = ${cz("deset večer")}. ráno = in the morning.`],
  ["B:Kolik je hodin", "What time is it?", "hodiny", null, `After kolik → genitive plural: ${cz("hodin")}.`, "?"],
  ["B:Autobus jede v šest", "The bus goes at six.", "na", null, `At six = ${cz("v šest")}.`, ".", ["V šest jede autobus."]]];
const H_NOM = ["", "jednu", "dvě", "tři", "čtyři", "pět", "šest", "sedm", "osm", "devět", "deset", "jedenáct", "dvanáct"];
const H_ORD = ["", "jedné", "druhé", "třetí", "čtvrté", "páté", "šesté", "sedmé", "osmé", "deváté", "desáté", "jedenácté", "dvanácté"];
function qCas() {
  if (Math.random() < .5) return bankQ("cas", CASQ);
  const h = 1 + (Math.random() * 11 | 0), n = h + 1, m = pick([15, 30, 30, 45]); // the clock: Czech counts towards the next hour
  const say = (hh, mm) => mm === 30 ? `půl ${H_ORD[hh]}` : `${mm === 15 ? "čtvrt" : "tři čtvrtě"} na ${H_NOM[hh]}`, a = say(n, m);
  const wrong = m === 30 ? [say(h, 30), `půl ${H_NOM[h]}`, `půl ${H_NOM[n]}`] : [say(h, m), say(n, m === 15 ? 45 : 15), say(n, 30)];
  return mc("cas", "Je ___.", `🕐 ${h}:${m}`, a, shuffle([a, ...wrong]), m === 30 ? `Half of the way to ${n}: ${cz(a)}. Czech names the hour that's coming.` : `${m === 15 ? "A quarter" : "Three quarters"} of the way to ${n}: ${cz(a)}.`);
}
Object.assign(QGEN, { vy: () => bankQ("vy", VYQ), roz: () => bankQ("roz", ROZ), kon: () => bankQ("kon", KON), cas: qCas });

/* ---------- lessons 10 to 12 ---------- */
LESSONS.push(
  { cz: "Rozkaz", en: "Telling people what to do", cards: [
    { h: "Take the ending off", p: `Start from the <b>oni</b> form and cut the ending: that's the command for <b>ty</b>. For <b>vy</b>, add <b>-te</b>. (Long <i>-ají</i> turns into <i>-ej</i>.)`,
      t: [["", "ty", "vy"], ["mluví", "mluv!", "mluvte!"], ["počkají", "počkej!", "počkejte!"], ["pracují", "pracuj!", "pracujte!"]] },
    { h: "Hard to say? Add -i", p: `If what's left ends in two consonants, nobody could pronounce it. So <b>-i</b> for ty, and <b>-ete / -ěte</b> for vy.`,
      t: [["", "ty", "vy"], ["open", "otevři!", "otevřete!"], ["close", "zavři!", "zavřete!"], ["sit down", "sedni si!", "sedněte si!"]] },
    { h: "The ones you hear all day", p: `The most common commands are irregular. Learn them as pairs.`,
      t: [["", "ty", "vy"], ["come", "pojď!", "pojďte!"], ["go", "jdi!", "jděte!"], ["help", "pomoz!", "pomozte!"], ["be", "buď!", "buďte!"], ["eat", "jez!", "jezte!"]] },
    { h: "Don't! and Let's!", p: `Put <b>ne-</b> in front to forbid something. Czech then likes the 'in general' twin of the verb: <i>jdi</i>, but <i>nechoď</i>. And <b>-me</b> means let's.`,
      ex: [["Nechoďte tam!", "Don't go there! (vy)"], ["Neboj se!", "Don't be afraid! (ty)"], ["Pojďme domů!", "Let's go home!"]] }],
    check: { q: "To a policeman: Wait!", o: ["Počkejte!", "Počkej!", "Počkáte!"], a: "Počkejte!", rule: `A policeman gets vy, so -te: <span class="cz">Počkejte!</span> <span class="cz">Počkáte</span> = you will wait.` } },
  { cz: "Kolik je hodin?", en: "Telling the time", cards: [
    { h: "Counting hours", p: `<b>hodina</b> follows the number, like koruna: one is singular, 2 to 4 plural with <b>jsou</b>, from 5 on genitive plural with <b>je</b>.`,
      ex: [["Je jedna hodina.", "It's one o'clock."], ["Jsou tři hodiny.", "It's three o'clock."], ["Je pět hodin.", "It's five o'clock."]] },
    { h: "At what time? V kolik?", p: `<b>v</b> + accusative (<b>ve</b> before dvě, tři, čtyři). You usually leave out the word hodin.`,
      t: [["at one", "v jednu"], ["at two", "ve dvě"], ["at five", "v pět"], ["at noon", "v poledne"], ["at midnight", "o půlnoci"]] },
    { h: "Halves look ahead", p: `Czech names the hour you're heading <i>for</i>. <b>půl šesté</b> is 'half of the sixth hour' = <b>5:30</b>. Mix this up and you'll be an hour late.`,
      t: [["5:15", "čtvrt na šest"], ["5:30", "půl šesté"], ["5:45", "tři čtvrtě na šest"]] },
    { h: "Timetables and people", p: `On paper the day has 24 hours. People say the small number and the part of the day.`,
      ex: [["Vlak jede v osmnáct hodin.", "The train goes at 18:00."], ["Přijdu v šest večer.", "I'll come at six in the evening."], ["Přijedu v pondělí ráno.", "I'll arrive on Monday morning."]] }],
    check: { q: "It's 5:30.", o: ["Je půl šesté.", "Je půl páté.", "Je půl pět."], a: "Je půl šesté.", rule: `Half of the way to six: <span class="cz">půl šesté</span>.` } },
  { cz: "Zdvořilost", en: "Would and could", cards: [
    { h: "Chci is what children say", p: `<i>Chci kávu</i> is correct, and sounds like a four-year-old. Grown-ups wrap it up: the past form + <b>bych</b>.`,
      ex: [["Chci kávu.", "I want coffee."], ["{Chtěl~Chtěla} bych kávu.", "I'd like a coffee."]] },
    { h: "Only one word changes", p: `The verb is the past form you already know. The person sits in the little word: <b>bych, bys, by…</b>`,
      t: [["já", "bych"], ["ty", "bys"], ["on / ona", "by"], ["my", "bychom"], ["vy", "byste"], ["oni", "by"]] },
    { h: "Could you…?", p: `<b>mohl / mohla</b> + bys or byste. The past form matches the person you ask. With vy to <i>one</i> person it stays singular.`,
      ex: [["Mohl byste mi pomoct?", "Could you help me? (to a man)"], ["Mohla byste mi pomoct?", "Could you help me? (to a woman)"], ["Mohl bys počkat?", "Could you wait? (to a boy)"]] },
    { h: "Second place again", p: `<b>bych</b> behaves like <i>jsem</i> in the past: it can't start a sentence, it sits right after the first idea.`,
      ex: [["Kávu bych {chtěl~chtěla} hned.", "I'd like the coffee right away."], ["To by bylo hezké.", "That would be nice."]] }],
    check: { q: "To Mrs Horáková: Could you help me?", o: ["Mohla byste mi pomoct?", "Mohla bys mi pomoct?", "Mohl byste mi pomoct?"], a: "Mohla byste mi pomoct?", rule: `vy → byste, and she's a woman → mohla: <span class="cz">Mohla byste mi pomoct?</span>` } });

/* ---------- quests page, journal pictures, phrase list ---------- */
function poleQuestsHtml(row) {
  const F = S.flags, use = t("Use the crystal first: Menu → Vzpomínky", "Nejdřív použij krystal: Menu → Memories"), list = [
    { ico: "📖", cz: tl("učebnice", "the textbook"), en: t("the textbook", "učebnice"), what: t("Talk to Klára by the fountain", "U kašny na tebe někdo čeká"), flag: "f_plan" }];
  if (F.f_plan) list.push({ ico: "🚌", cz: tl("řidič", "the driver"), en: t("the driver", "řidič"), what: t("He's at the bus stop, north of the square", "Stojí na zastávce severně od náměstí"), flag: "f_driver" });
  if (F.f_driver) list.push({ ico: "🌾", cz: tl("do polí", "to the fields"), en: t("to the fields", "do polí"), what: F.c11 ? t("Go south through the park", "Jdi na jih přes park") : use, flag: "f_arrive" });
  if (F.f_arrive) list.push({ ico: "🎩", cz: tl("klobouk, vidle a džbán", "hat, pitchfork and jug"), en: t("hat, pitchfork and jug", "klobouk, vidle a džbán"), what: F.f_job ? t(`Find them in the wheat: ${thingsN()}/3, then back to the farmer`, `Najdi je v pšenici: ${thingsN()}/3, pak zpátky k sedlákovi`) : t("Talk to the farmer under the tree", "Promluv se sedlákem pod stromem"), flag: "f_things" });
  if (F.f_things) list.push({ ico: "🔔", cz: tl("poledne", "noon"), en: t("noon", "poledne"), what: F.c12 ? t("Somebody is standing at the crossroads", "Na křižovatce někdo stojí") : use, flag: "f_boss" });
  if (F.f_boss) list.push({ ico: "🏡", cz: tl("domů", "home"), en: t("home", "domů"), what: t("Tell Klára on the square what you heard", "Vrať se na náměstí a řekni, co víš"), flag: "f_home" });
  if (F.f_home) list.push({ ico: "📷", cz: tl("fotka", "a photo"), en: t("a photo", "fotka"), what: t("Ask paní Horáková in Lhota", "Zeptej se paní Horákové ve Lhotě"), flag: "f_photo" },
    { ico: "👣", cz: tl("myslivec", "the forester"), en: t("the forester", "myslivec"), what: F.f_photo ? t("Ask him again, by the forest road", "Zeptej se ho znovu, u lesní cesty") : t("See paní Horáková's photo first", "Nejdřív se podívej na fotku paní Horákové"), flag: "f_trace" });
  if (F.f_photo && F.f_trace) list.push({ ico: "🌙", cz: tl("u lípy", "by the linden"), en: t("by the linden", "u lípy"), what: t("Klára and Anička are waiting", "Klára a Anička čekají"), flag: "f_done" });
  const done = (cs, en) => `<div class="stat"><span>📖 ${tl(cs, en)}</span><b>${t("done", "hotovo")} ✓</b></div>`;
  return `${done("Kapitola 1", "Chapter 1")}${done("Městečko", "The market town")}<div class="lbl">${t("Kapitola 2 · the fields", "Chapter 2 · pole")}</div>${list.map(row).join("")}<div class="msg">${F.f_done ? t("Chapter 2 is done. Chapter 3 is still to come.", "Kapitola 2 je hotová. Kapitola 3 teprve přijde.") : t("Tired? The waitress in the café restores your ❤ for 15 Kč.", "Unavení? Servírka v kavárně doplní ❤ za £15.")}</div>`;
}
Object.assign(TOWN_DOODLE, { f_plan: () => ANI.face("klara").cv, f_driver: () => ANI.face("ridic").cv, f_arrive: () => A16.wheat(2, false).cv, f_things: () => ANI.face("sedlak").cv, f_boss: () => MONART.big("polednice", 0).cv, f_trace: () => ANI.face("myslivec", "hm").cv, f_done: () => ANI.face("rybar").cv });
function poleDict() {
  addDict([stepsPlan, stepsReport, stepsClues, NPCS.klara.quest, NPCS.klara.againFn].map(String).join("\n"), NPCS.klara.name);
  addDict(String(NPCS.anicka.againFn), NPCS.anicka.name); addDict(String(NPCS.ridic.quest), NPCS.ridic.name);
  addDict(String(NPCS.sedlak.quest) + String(NPCS.sedlak.againFn) + JSON.stringify(THING_LINE), NPCS.sedlak.name);
  addDict(String(NPCS.horakova.quest), NPCS.horakova.name); addDict(String(NPCS.myslivec.quest), NPCS.myslivec.name);
}
