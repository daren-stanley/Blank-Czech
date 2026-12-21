/* Vzpomínky – which language is being learned, and the names the player chose.
   LANG "cs": an English speaker learns Czech (the original). LANG "en": a Czech speaker learns English.
   Each has its own save. Changing LANG reloads the page.
   t(en, cs)  – text in the player's own language     tl(cs, en) – text in the language being learned
   X(s)       – fills in chosen names and genders. Markup in any game text:
     {A~B}    hero is he ~ she     {p?A~B}  the adult is he ~ she
     {d?A~B}  the adult's name has a Czech possessive form ~ it has none */
"use strict";
const LANG_KEY = "vzp_lang";
let LANG = "cs", LANG_SET = false;
try { const l = localStorage.getItem(LANG_KEY); if (l === "cs" || l === "en") { LANG = l; LANG_SET = true; } } catch (e) {}
const EN = LANG === "en";
const t = (en, cs) => EN ? cs : en;
const tl = (cs, en) => EN ? en : cs;
const money = n => EN ? `£${n}` : `${n} Kč`;
const NEXT = tl("Dál ▶", "Next ▶"), BACK = tl("‹ Zpět", "‹ Back"), DONE = tl("Konec ✓", "The end ✓");
function setLang(l) {
  try { localStorage.setItem(LANG_KEY, l); } catch (e) {}
  if (l !== LANG) location.reload();
}

/* ---------- names ---------- */
const DEFAULT_NAMES = EN ? { h: "Adam", hg: "m", hv: "", p: "Claire", pg: "f", c: "Annie" } : { h: "Daren", hg: "m", hv: "", p: "Klára", pg: "f", c: "Anička" };
const cleanName = s => String(s == null ? "" : s).replace(/[^\p{L}\p{M} '’-]/gu, "").replace(/'/g, "’").replace(/\s+/g, " ").trim().slice(0, 14);
function fixNames(n) {
  const d = DEFAULT_NAMES; n = n || {};
  return { h: cleanName(n.h) || d.h, hg: n.hg === "f" ? "f" : "m", hv: cleanName(n.hv), p: cleanName(n.p) || d.p, pg: n.pg === "m" ? "m" : "f", c: cleanName(n.c) || d.c };
}
/* calling someone (vocative) */
function vocative(n, g) {
  const end = (cut, add) => n.slice(0, n.length - cut) + add;
  if (/a$/i.test(n)) return end(1, "o");
  if (g === "f" || /[eéiíyýoóuúůáě]$/i.test(n)) return n; // Lucie, Jiří, Karen
  if (/[^aeiouyáéíóúůý]ek$/i.test(n)) return end(2, "ku");
  if (/něk$/i.test(n)) return end(3, "ňku");
  if (/(k|h|g|ch)$/i.test(n)) return n + "u";
  if (/(kar|pav)el$/i.test(n)) return end(2, "le");
  if (/[iue]l$/i.test(n)) return n + "i"; // Daniel, Samuel
  if (/[bdfhkpt]r$/i.test(n)) return end(1, "ře"); // Petr
  if (/[šžčřcjďťňsxz]$/i.test(n)) return n + "i";
  return n + "e";
}
const accusative = n => /a$/i.test(n) ? n.slice(0, -1) + "u" : /[eě]$/i.test(n) ? n.slice(0, -1) + "i" : n;
/* X's: [masculine, feminine], or null when the name has no such form */
function possessive(n, g) {
  if (g === "m") {
    if (/[eéiíyý]$/i.test(n)) return null;
    let s = /[ao]$/i.test(n) ? n.slice(0, -1) : /[^aeiouyáéíóúůý]ek$/i.test(n) ? n.slice(0, -2) + "k" : /(kar|pav)el$/i.test(n) ? n.slice(0, -2) + "l" : n;
    return [s + "ův", s + "ova"];
  }
  if (/[eě]$/i.test(n)) { const s = n.slice(0, -1); return /i$/i.test(s) ? [s + "in", s + "ina"] : [s + "in", s + "ina"]; }
  if (!/a$/i.test(n)) return null;
  let s = n.slice(0, -1);
  s = s.replace(/ch$/i, "š").replace(/k$/i, "č").replace(/[hg]$/i, "ž").replace(/r$/i, "ř");
  return [s + "in", s + "ina"];
}

let NAME_MAP = {}, NAME_RE = null;
/* the English version is set in an English village, so the villagers have English names there */
const EN_PLACE = { "Horáková": "Harper", "Horákové": "Harper", "Nováková": "Newman", "Novákové": "Newman", "Pepíku": "Joe", "Pepík": "Joe", "Karle": "Charlie", "Karel": "Charlie",
  "Marie": "Mary", "Hanko": "Hannah", "Hanka": "Hannah", "Vávra": "Walker", "Lhota": "Lindley", "Lhoty": "Lindley", "Lhotě": "Lindley" };
function setNames(n) {
  const N = S.names = fixNames(n), ps = possessive(N.p, N.pg) || [N.p, N.p];
  NAME_MAP = Object.assign({}, EN ? EN_PLACE : {}, {
    "Darene": N.hv || vocative(N.h, N.hg), "Daren": N.h, "Kláro": vocative(N.p, N.pg), "Klára": N.p, "Klářina": ps[1], "Klářin": ps[0], "klářin": ps[0],
    "Aničko": vocative(N.c, "f"), "Aničku": accusative(N.c), "Anička": N.c });
  NAME_RE = new RegExp("(?<!\\p{L})(" + Object.keys(NAME_MAP).sort((a, b) => b.length - a.length).join("|") + ")(?!\\p{L})", "gu");
}
const heroName = () => S.names.h;
const COND = /\{(?:([pd])\?)?([^{}~]*)~([^{}~]*)\}/g;
function X(s) {
  if (s == null || !S || !S.names) return s;
  s = String(s);
  if (s.includes("{@")) {
    s = s.replace(/\{@ps\}/g, S.names.p + "s"); // X's husband / wife, right and wrong (a name without a possessive form goes after the noun)
    const ps = possessive(S.names.p, S.names.pg), f = S.names.hg === "f" ? 1 : 0, w = ["manžel", "manželka"];
    s = s.replace(/\{@of\}/g, ps ? `${ps[f]} ${w[f]}` : `${w[f]} ${S.names.p}`).replace(/\{@ofx\}/g, ps ? `${ps[1 - f]} ${w[f]}` : `${["manžela", "manželku"][f]} ${S.names.p}`);
  }
  if (s.includes("~")) s = s.replace(COND, (m, c, a, b) => (c === "p" ? S.names.pg === "m" : c === "d" ? !!possessive(S.names.p, S.names.pg) : S.names.hg === "m") ? a : b);
  return NAME_RE ? s.replace(NAME_RE, m => NAME_MAP[m]) : s;
}

/* ---------- lines in the English version ----------
   Game text is written [Czech|English|word=meaning · …]. When English is being learned the two sides swap. */
const EN_CHUNK = {};   // normKey(Czech) -> [English, Czech] where a straight swap would not make sense
const EN_TEXT = {};    // text outside the brackets: English -> Czech
const noParen = s => s.replace(/\s*\([^)]*\)/g, "").trim();
function flipGloss(gl, en) {
  if (!gl) return "";
  const hay = " " + normKey(en) + " ", out = [];
  for (const p of gl.split(" · ")) {
    const i = p.indexOf("="); if (i < 0) continue;
    const w = noParen(p.slice(0, i)), e = noParen(p.slice(i + 1)).split(/[,:;–]/)[0].replace(/[!?]/g, "").trim();
    // only pairs whose English really is in this phrase
    if (e && hay.includes(" " + normKey(e) + " ") && !w.includes("…")) out.push(`${e}=${w}`);
  }
  return out.length > 1 || (out.length && normKey(out[0].split("=")[0]) !== normKey(en)) ? out.join(" · ") : "";
}
const enSide = s => s.replace(/U Lípy/g, "Linden Tree").replace(/crowns/g, "pounds").replace(/crown\b/g, "pound");
const czSide = s => s.replace(/korun(?!\p{L})/gu, "liber").replace(/koruny(?!\p{L})/gu, "libry").replace(/koruna(?!\p{L})/gu, "libra");
/* one phrase, as it should appear: {cz: in the language being learned, en: in the player's own, gl} */
function chunk(czs, en, gl) {
  if (!EN) return { cz: X(czs), en: X(en), gl: X(gl || "") };
  const o = EN_CHUNK[normKey(czs)];
  czs = X(czs); en = X(en); gl = X(gl || "");
  const e = o ? o[0] : noParen(enSide(en)) || en, c = o ? o[1] : czSide(noParen(czs) || czs);
  return { cz: X(e), en: X(c), gl: o ? "" : X(flipGloss(czSide(enSide(gl)), e)) };
}
const plainText = s => { if (!EN) return X(s); const k = s.trim(); return X(EN_TEXT[k] ? s.replace(k, EN_TEXT[k]) : s); };

/* questions: in the English version the replies are different exercises (js/en.js), found by the first right Czech reply */
const EN_ASK = {};
function adaptStep(st) {
  if (!st || !(st.ask || st.listen) || st._ready) return st;
  let o = st.o;
  if (EN && st.ask && !st.x) {
    const ok = st.o.filter(q => q.ok), e = EN_ASK[ok[0].t];
    if (e) o = [...ok.map((q, i) => Object.assign({}, q, { t: e.ok[i] || e.ok[0] })), ...e.no.map(([tx, re, rc, rule]) => ({ t: tx, react: `[${rc}|${re}]`, rule }))];
    else console.error("No English replies for: " + ok[0].t);
  }
  o = o.map(q => Object.assign({}, q, { t: X(q.t) }, q.rule ? { rule: X(q.rule) } : {}));
  const good = o.filter(q => q.ok).map(q => normKey(q.t)), seen = new Set();
  // some names look the same in every form: drop a "wrong" reply that is really right
  o = o.filter(q => { const k = q.t; if (seen.has(k) || (!q.ok && good.includes(normKey(k)))) return false; seen.add(k); return true; });
  return Object.assign({}, st, { o, _ready: true });
}
