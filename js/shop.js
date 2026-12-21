/* Vzpomínky – the village shop. Every purchase is asked for in Czech: what you ask for goes in the accusative. */
"use strict";
const N1 = ["nula", "jedna", "dvě", "tři", "čtyři", "pět", "šest", "sedm", "osm", "devět", "deset", "jedenáct", "dvanáct", "třináct", "čtrnáct", "patnáct", "šestnáct", "sedmnáct", "osmnáct", "devatenáct"];
const N10 = ["", "", "dvacet", "třicet", "čtyřicet", "padesát", "šedesát", "sedmdesát", "osmdesát", "devadesát"];
const numCz = n => n < 20 ? N1[n] : N10[n / 10 | 0] + (n % 10 ? " " + N1[n % 10] : "");
/* koruna is feminine: 1 koruna, 2–4 koruny, 5+ korun (and 21, 31… korun) */
function korun(n) {
  const last = n % 10, teen = n % 100 >= 10 && n % 100 < 20;
  if (n === 1) return ["koruna", "crown"];
  if (last >= 2 && last <= 4 && !teen && (n < 10 || n > 20)) return ["koruny", "crowns (after 2, 3, 4: plural)"];
  return ["korun", "crowns (after 5 and up: genitive plural)"];
}
/* English number words, for the English version */
const E1 = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const E10 = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const numEn = n => n < 20 ? E1[n] : E10[n / 10 | 0] + (n % 10 ? "-" + E1[n % 10] : "");
const numWord = n => EN ? numEn(n) : numCz(n);
function priceLine(n) {
  const w = numCz(n), [k, kg] = korun(n);
  if (EN) return `[To bude ${w} ${k}|That'll be ${numEn(n)} ${n === 1 ? "pound" : "pounds"}|to bude=that'll be · ${w}=${numEn(n)}].`;
  return `[To bude ${w} ${k}|That'll be ${n} crowns|to bude=that will be · ${w}=${n} · ${k}=${kg}].`;
}

const GOODS = [
  { id: "lektvar", cz: "lektvar", acc: "lektvar", en: "health potion", g: "m", ico: "🧪", what: "Heals 15 ❤ – in battle or from your bag", price: () => 12 },
  { id: "napoveda", cz: "nápověda", acc: "nápovědu", en: "hint scroll", g: "f", ico: "💡", what: "In battle: takes away wrong answers", price: () => 8 },
  { id: "kouzlo", cz: "kouzlo", acc: "kouzlo", en: "translation charm", g: "n", ico: "🔮", what: "In a conversation: shows all the English", price: () => 15 },
  { id: "krystal", cz: "krystal", acc: "krystal", en: "memoria crystal", g: "m", ico: "💎", what: "A grammar lesson and a lost memory", price: () => 25 + 10 * (S.bought.krystal || 0),
    left: () => Math.max(0, 5 - (S.bought.krystal || 0)) }
];
const ONE = { m: "jeden", f: "jednu", n: "jedno" };

/* the three replies for asking for one of an item: right, and two plausible mistakes with their rules */
function askOptions(it) {
  if (EN) return askOptionsEn(it);
  const right = { t: `${cap(ONE[it.g])} ${it.acc}, prosím.`, ok: true };
  const R = {
    m: [{ t: `Jednu ${it.cz}, prosím.`, react: "[Jednu|One (feminine)]? [Hm|Hm]…",
          rule: `${C(it.cz)} ends in a consonant → masculine: ${C("jeden " + it.cz)}. Masculine things don't change when you ask for them.` },
        it.id === "krystal"
          ? { t: "Jeden krystala, prosím.", react: "[Krystala|Crystal-a]? [Krystal není pes|A crystal isn't a dog|není=isn't · pes=dog]!",
              rule: `Only living beings add -a (pes → ${C("psa")}). A crystal is a thing: ${C("jeden krystal")}.` }
          : { t: `Jedno ${it.cz}, prosím.`, react: "[Jedno|One (neuter)]? [Hm|Hm]…", rule: `${C("jedno")} is for neuter nouns. ${C(it.cz)} is masculine: ${C("jeden " + it.cz)}.` }],
    f: [{ t: `Jedna ${it.cz}, prosím.`, react: "[Jedna co|One what]?", rule: `What you ask for goes in the accusative: feminine -a → -u, ${C("jednu " + it.acc)}.` },
        { t: `Jeden ${it.cz}, prosím.`, react: "[Jeden|One (masculine)]? [Hm|Hm]…", rule: `${C(it.cz)} ends in -a → feminine, and as the object: ${C("jednu " + it.acc)}.` }],
    n: [{ t: `Jeden ${it.cz}, prosím.`, react: "[Jeden|One (masculine)]? [Hm|Hm]…", rule: `${C(it.cz)} ends in -o → neuter: ${C("jedno " + it.cz)}. Neuter nouns don't change as the object.` },
        { t: "Jednu kouzlu, prosím.", react: "[Kouzlu|Kouzlu]? [Cože|What]?", rule: `Only feminine nouns take -u. ${C(it.cz)} is neuter and stays: ${C("jedno " + it.cz)}.` }]
  };
  return [right, ...R[it.g]];
}

let shopItem = null;
function shopSteps() {
  return [{ ask: "[Dobrý den|Hello]! [Co si přejete|What would you like|co=what · si přejete=you wish (přát si · vy)]?", o: [
    { t: "Chci nakoupit.", ok: true, then: [{ do: "shop" }] },
    { t: "Nic, děkuju.", ok: true, then: [{ s: "[Na shledanou|Goodbye]!" }] },
    { t: "Chceš nakoupit.", react: "[Já|Me]? [Já tady prodávám|I sell things here|prodávám=I sell (prodávat · já)]!", rule: `chtít: ${C("chci")} = I want, ${C("chceš")} = you want (ty).` }] }];
}
NPCS.prodavacka.quest = () => {
  if (!S.flags.forestOpen) return null;
  if (S.flags.shopOpen) return shopSteps();
  return [
    { s: "[Dobrý den|Hello]! [Obchod je otevřený|The shop is open|obchod=shop (masculine) · je=is · otevřený=open (masculine, matches obchod)]!" },
    { ask: "[Máte peníze|Have you got money|máte=you have (mít · vy) · peníze=money (always plural)]?", o: [
      { t: "Ano, mám.", ok: true },
      { t: "Ano, máte.", react: "[Já|Me]? [Ne|No], [vy|you]!", rule: `${C("mám")} = I have. ${C("máte")} = you have (vy).` },
      { t: "Ano, jsem.", react: "[Jste co|You are what]?", rule: `Having money is mít: ${C("Ano, mám.")}` }] },
    { s: "[Mám lektvary, nápovědy, kouzla a krystaly|I've got potions, hints, charms and crystals|lektvary=potions · nápovědy=hints · kouzla=charms · krystaly=crystals (all plural)]." },
    { do: "shopOpen" }];
};
ACT.shopOpen = () => { S.flags.shopOpen = true; save(); D.after = openShop; };
ACT.shop = () => { D.after = openShop; };
ACT.buy = () => buyItem();

function openShop() {
  W.paused = true; hideGloss();
  drawShop(); $("shop").classList.remove("hidden"); sfx("open");
}
function closeShop() {
  $("shop").classList.add("hidden"); W.paused = false; save(); hud();
  setTimeout(() => speak(tl("Na shledanou!", "Goodbye!")), 50);
}
function shopPortrait(x) { x.drawImage(charSprite("prodavacka", NPCS.prodavacka.look, "down", false), 0, 0); }
function drawShop() {
  const el = $("shop");
  el.innerHTML = `<div class="tHead"><canvas id="shopFace" width="16" height="16"></canvas><div><div id="sName">${tl("Obchod", "The shop")}</div><div class="lEn">${t("the village shop · tap something to ask for it", "obchod · klepni na věc a řekni si o ni")}</div></div></div>
    <div class="sPurse">💰 <b>${money(S.kc)}</b></div>
    ${GOODS.map(it => { const p = it.price(), left = it.left ? it.left() : 9; return `
      <button class="box sItem" data-id="${it.id}" ${left ? "" : "disabled"}>
        <span class="sIco">${it.ico}</span>
        <span class="sTxt"><b>${esc(it.cz)}</b> <small>· ${esc(it.en)}</small><small class="sWhat">${esc(it.what)}${it.left ? ` · ${t(left + " left", "zbývá " + left)}` : ""}</small></span>
        <span class="sPrice ${S.kc < p ? "dear" : ""}">${left ? money(p) : "–"}<small>máš ${S.items[it.id] || 0}</small></span>
      </button>`; }).join("")}
    <button class="box mBtn primary" id="sBye">${tl("Na shledanou!", "Goodbye!")}<small>${t("Leave the shop", "Odejít z obchodu")}</small></button>`;
  const fc = $("shopFace").getContext("2d"); fc.imageSmoothingEnabled = false; shopPortrait(fc);
  el.querySelectorAll(".sItem").forEach(b => b.onclick = () => askFor(GOODS.find(g => g.id === b.dataset.id)));
  $("sBye").onclick = () => { sfx("blip"); closeShop(); };
}
const GOODS_GENDER = { m: "ten", f: "ta", n: "to" };

/* ask for it in Czech, hear the price, pay */
function askFor(it) {
  shopItem = it; sfx("blip");
  const p = it.price(), pv = NPCS.prodavacka;
  const then = [{ s: priceLine(p) }];
  if (S.kc < p) then.push({ s: "[Nemáte dost peněz|You haven't got enough money|nemáte=you don't have (vy) · dost=enough · peněz=money (genitive after dost)]. [Přijďte zase|Come back again|přijďte=come (to vy) · zase=again]!" });
  else {
    if (Math.random() < 0.5) then[0] = { ask: priceLine(p), o: [
      { t: "Tady máte.", ok: true },
      { t: "Tady máš.", react: "[Vy mi tykáte|You're saying ty to me|tykat=to say ty to someone]?", rule: `A shopkeeper gets vy: ${C("Tady máte")} – here you are.` },
      { t: "Tady mám.", react: "[Co máte|What have you got]?", rule: `Handing something over: ${C("Tady máte")} – literally 'here you have'. ${C("mám")} is 'I have'.` }] };
    then.push({ do: "buy" }, { s: "[Děkuju|Thank you]! [Ještě něco|Anything else|ještě=still, more · něco=something]?" });
  }
  W.paused = true;
  $("shop").classList.add("hidden"); // the conversation happens in the village, not over the list
  startTalk({ name: pv.name, role: pv.role, portrait: shopPortrait, id: "prodavacka" }, [
    { ask: "[Co si přejete|What would you like|co=what · si přejete=you wish (přát si · vy)]?", x: EN, o: askOptions(it).map(o => o.ok ? { ...o, then } : o) }
  ], () => { W.paused = true; drawShop(); $("shop").classList.remove("hidden"); });
}
function buyItem() {
  const it = shopItem, p = it.price();
  if (!it || S.kc < p) return;
  S.kc -= p; S.items[it.id] = (S.items[it.id] || 0) + 1; S.bought[it.id] = (S.bought[it.id] || 0) + 1;
  save(); hud(); sfx("coin");
  setTimeout(() => toast(`${it.ico} +1 ${it.cz} · −${money(p)}`), 100);
}
function shopKey(k) {
  if ($("shop").classList.contains("hidden")) return false;
  if (k === "B") closeShop();
  return true;
}
