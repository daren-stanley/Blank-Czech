/* Vzpomínky – anime character study: conversation busts (96 x 104) and village sprites (24 x 37).
   Shapes are cut to hard pixels and cel shaded: base, one shadow, one shine. Our own designs. */
"use strict";
const ANI = (() => {
const { Buf, hx, mix } = A16, INK = hx("#231630"), WHITE = [255, 255, 255];
const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
/* cut a path to a hard pixel mask; w = stroke width (fill if missing); flip mirrors about x = m */
function mask(b, d, o = {}) {
  cv.width = b.w; cv.height = b.h; if (o.flip) { cx.translate(2 * o.flip, 0); cx.scale(-1, 1); } cx.translate(o.dx || 0, o.dy || 0);
  const p = new Path2D(d); cx.lineCap = cx.lineJoin = "round"; if (o.w) { cx.lineWidth = o.w; cx.stroke(p); } else cx.fill(p, "evenodd");
  const a = cx.getImageData(0, 0, b.w, b.h).data, m = new Uint8Array(b.w * b.h); for (let i = 0; i < m.length; i++) m[i] = a[i * 4 + 3] > 118 ? 1 : 0; return m;
}
function put(b, m, c, clip, line) {
  const W = b.w; for (let y = 0; y < b.h; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!m[i] || clip && !clip[i]) continue;
    const e = line && (!x || !m[i - 1] || x === W - 1 || !m[i + 1] || !y || !m[i - W] || y < b.h - 1 && !m[i + W]); b.set(x, y, e ? line : c); } return m;
}
const tones = h => { const c = hx(h), warm = c[0] > 190 && c[1] > 120 && c[2] < 130, dark = c[0] + c[1] + c[2] < 230 && c[2] > c[0]; // yellow shades to orange, black shines blue
  return { d: warm ? mix(c, [90, 20, 40], .72) : mix(c, [34, 14, 60], .72), s: warm ? mix(c, [205, 60, 30], .42) : mix(c, [62, 26, 110], .36), c, l: mix(c, [255, 240, 200], .34), h: dark ? mix(c, [140, 170, 255], .62) : mix(c, [255, 236, 196], .56) }; };
const grid = (b, g, X, Y, K, flip) => g.forEach((r, y) => [...r].forEach((c, x) => { if (K[c]) b.set(X + (flip ? r.length - 1 - x : x), Y + y, K[c]); }));

/* ---------- eyes ---------- */
const EYE = {
  big: ["...LLLLLL...", ".LLLLLLLLLL.", "LLLwDDDDwLLL", "LLwDDDDDDwL.", ".LWDDPPDDWL.", "..WDPPPPDW..", "..WMPPPPMW..", "..WMMPPMMW..", "..WMIIIIMW..", "..wIIBBIIw..", "...IBBBBI...", "....llll...."],
  sharp: ["LL..........", "LLLLLL......", ".LLLLLLLLL..", "..LwDDDDwLL.", "..LWDPPDWLL.", "...WMPPMW...", "...WMIIMW...", "...wIBBIw...", "....llll...."],
  calm: ["............", "..LLLLLLL...", ".LLLLLLLLLL.", ".LwDDDDDwLL.", "..WDPPPDW...", "..WMPPPMW...", "..WMIIIMW...", "...wIBIw....", "....llll...."],
  shut: ["............", "............", "............", "............", "...LLLLL....", ".LLLLLLLLL..", "LLL.....LLL.", "LL.......LL.", "............"]
};
function eyes(b, kind, iris, dy, fem) {
  const i = tones(iris), K = { L: INK, W: hx("#ffffff"), w: hx("#c9c4e4"), D: mix(i.d, i.s, .35), P: mix(i.d, INK, .5), M: i.c, I: i.l, B: i.h, l: hx("#a4605c") };
  const g = EYE[kind], y = 45 + dy + (kind === "big" ? 0 : 2);
  grid(b, g, 32, y, K); grid(b, g, 53, y, K, true);
  if (kind !== "shut") { const h = kind === "big" ? [[3, 3], [4, 3], [3, 4], [4, 4], [3, 5], [7, 8], [8, 8], [7, 9]] : [[4, 4], [4, 5], [7, 6]]; for (const X of [32, 53]) for (const [x, yy] of h) b.set(X + x + (X > 40 && kind !== "big" ? 0 : 0), y + yy, WHITE); }
  if (fem) for (const [x, yy] of [[-1, 0], [-2, -1], [-1, 2], [-2, 2]]) { b.set(32 + x, y + 1 + yy, INK); b.set(64 - x, y + 1 + yy, INK); }
}

/* ---------- the cast ---------- */
const TOUSLE = "M27 60 L22 46 Q17 32 25 20 L18 18 Q27 11 35 10 L33 4 Q45 4 52 9 L60 2 Q61 7 61 10 Q74 13 76 25 L82 25 Q78 31 77 37 Q77 50 69 60 L69 46 Q68 39 64 33 Q65 41 60 47 Q59 38 53 31 Q53 41 45 49 Q46 39 42 32 Q40 40 33 46 Q34 40 32 36 Q28 43 29 50 Z";
const CAST = {
  hero: { name: "Daren", role: "you", hair: "#8a4f2c", eye: "#2f7fe0", skin: "#fbd3ad", top: "#2f66c8", eyes: "big",
    front: TOUSLE, shine: "M27 27 L34 21 L38 25 L45 19 L51 24 L58 19 L63 24 L70 24 L70 27 L62 28 L58 24 L51 29 L45 24 L38 30 L34 26 Z", strands: "M42 32 Q43 24 49 17 M53 31 Q55 24 58 20 M64 33 Q66 28 66 24 M32 36 Q32 30 35 25", scarf: "#f0b93a" },
  hrdinka: { name: "Darena", role: "you, if you pick she", hair: "#8a4f2c", eye: "#2f7fe0", skin: "#fdd9b8", top: "#2f66c8", eyes: "big", fem: 1,
    back: "M22 34 Q14 60 18 88 Q22 96 27 104 L70 104 Q78 94 79 84 Q83 58 75 32 Z", front: TOUSLE, shine: "M27 27 L34 21 L38 25 L45 19 L51 24 L58 19 L63 24 L70 24 L70 27 L62 28 L58 24 L51 29 L45 24 L38 30 L34 26 Z", strands: "M42 32 Q43 24 49 17 M53 31 Q55 24 58 20 M64 33 Q66 28 66 24", locks: "M26 48 Q20 66 25 88 Q31 80 30 64 Q31 56 29 48 Z", scarf: "#f0b93a" },
  karel: { name: "Karel", role: "trainer", hair: "#3a3450", eye: "#1f9e6a", skin: "#f0bd90", top: "#2f8f50", eyes: "sharp", wide: 3, brow: 3,
    front: "M27 56 L23 40 L13 38 L21 30 L11 21 L24 20 L20 7 L34 14 L38 1 L46 11 L57 0 L60 12 L73 5 L72 18 L85 16 L77 27 L86 35 L74 39 L69 56 L68 40 Q48 33 29 40 Z", shine: "M27 26 L33 20 L36 25 L42 17 L47 23 L55 15 L58 22 L67 17 L68 22 L58 27 L55 21 L47 29 L42 23 L36 30 L33 25 Z", strands: "M34 14 L38 25 M46 11 L47 22 M60 12 L56 24 M72 18 L64 26", band: "#d83a3a", after: "M47 32 Q45 42 38 47 Q41 40 40 32 Z M57 32 Q58 40 54 45 Q53 38 51 32 Z", gi: 1, scar: 1 },
  prodavacka: { name: "prodavačka", role: "shopkeeper", hair: "#6e3a34", eye: "#b8642a", skin: "#fdd7b6", top: "#f2c548", eyes: "big", fem: 1,
    back: "M21 34 Q12 62 17 94 L28 104 L69 104 L80 94 Q85 60 76 32 Z", front: "M26 62 Q17 36 25 21 Q33 7 49 7 Q67 7 74 21 Q80 36 71 62 Q71 52 69 44 Q61 40 57 27 Q47 41 30 44 Q28 54 26 62 Z", shine: "M27 28 L33 21 L38 24 L45 17 L52 21 L60 17 L69 25 L69 28 L60 22 L52 26 L45 22 L38 29 L33 26 Z", strands: "M57 27 Q54 20 48 15 M38 38 Q46 30 50 22", locks: "M27 50 Q19 68 24 92 Q31 84 30 66 Q31 58 30 50 Z", ribbon: "#e8485a", apron: 1 },
  pepik: { name: "Pepík", role: "village boy", hair: "#f2b83a", eye: "#3a8a4a", skin: "#ffdcb8", top: "#e04a3a", eyes: "big", kid: 1, fang: 1,
    front: "M26 58 L21 46 L15 44 L20 36 L12 30 L22 26 L17 15 L30 17 L33 7 L42 12 Q44 3 54 0 Q51 6 54 11 L66 7 L67 17 L80 15 L75 26 L85 31 L77 36 L82 45 L75 46 L70 58 L69 46 L63 35 L60 46 L53 34 L47 47 L42 34 L36 46 L33 36 L29 48 Z", shine: "M28 28 L34 22 L38 27 L45 20 L51 26 L58 20 L63 27 L69 24 L69 28 L63 32 L58 25 L51 31 L45 25 L38 32 L34 27 Z", strands: "M42 34 L45 22 M53 34 L52 24 M63 35 L62 24", freck: 1, stripe: 1 },
  horakova: { name: "paní Horáková", role: "older neighbour", hair: "#c9c6da", eye: "#5a6ac0", skin: "#f8cda6", top: "#3f6f9c", eyes: "calm", age: 1, fem: 1,
    front: "M29 46 Q27 26 48 22 Q69 26 68 46 Q62 42 50 30 Q42 40 29 46 Z", shine: "M33 34 L40 28 L46 28 L40 34 Z M56 29 L62 33 L62 36 Z", hood: "#d8443c", shawl: "#4f8a5c" },
  hostinsky: { name: "hostinský", role: "innkeeper", hair: "#6a3c26", eye: "#7a4a24", skin: "#f3b98a", top: "#f4efe6", eyes: "calm", wide: 6, brow: 3,
    front: "M25 52 Q18 34 24 22 Q32 8 52 6 Q72 8 77 24 Q80 36 72 52 L70 40 Q69 31 60 27 Q46 32 34 26 Q29 32 28 40 Z", shine: "M29 22 L38 15 L50 14 L62 16 L60 19 L50 17 L40 19 L31 26 Z", strands: "M34 26 Q42 16 56 12 M47 29 Q56 22 64 18", tash: "#4a2618", apron: 2, burly: 1 },
  rybar: { name: "rybář", role: "angler", hair: "#d9d9e6", eye: "#3a78a8", skin: "#eeb48a", top: "#6f8a4a", eyes: "calm", wide: 3, age: 1,
    front: "M26 54 Q23 42 26 30 L70 30 Q73 42 70 54 L68 42 Q60 34 48 35 Q36 34 29 42 Z", strands: "", beard: "#eceaf4", hat: "#8f8a3e", vest: "#4d5a38" },
  myslivec: { name: "myslivec", role: "forester", hair: "#8a5226", eye: "#4a9a3a", skin: "#eeb588", top: "#4d7a3a", eyes: "sharp", wide: 3, brow: 3,
    front: "M25 56 L21 44 Q23 34 27 30 L70 30 Q74 36 75 44 L70 56 L68 43 L62 36 L57 43 L51 35 L43 44 L40 35 L33 43 L31 38 Z", strands: "M43 44 L45 34 M57 43 L58 34", beard: "#8a5226", hat: "#2f6a40", feather: 1, vest: "#6a4a2a" }
};

/* ---------- a conversation bust ---------- */
const memo = {};
function bust(id, mood = "ok") {
  const key = id + mood; if (memo[key]) return memo[key];
  const p = CAST[id], b = new Buf(96, 112), dy = p.kid ? 6 : 4, H = tones(p.hair), S = tones(p.skin), T = tones(p.top), w = p.wide || 0;
  S.s = mix(S.c, [214, 84, 96], .36); S.d = mix(S.c, [110, 30, 60], .66);
  const at = (d, c, o = {}, clip, line) => put(b, mask(b, d, Object.assign({ dy }, o)), c, clip, line);
  const both = (d, c, o = {}, clip, line) => { at(d, c, o, clip, line); at(d, c, Object.assign({ flip: 48 }, o), clip, line); };
  if (p.back) { const m = at(p.back, H.s, {}, null, H.d); at("M30 60 Q24 80 28 108 M68 60 Q73 80 69 108 M22 60 Q19 80 23 98 M76 60 Q79 80 75 98", H.d, { w: 1.2 }, m); }
  if (p.band) { at("M72 38 Q84 42 90 54 L84 54 Q80 48 72 44 Z M72 40 Q80 50 81 66 L76 62 Q75 52 70 44 Z", hx(p.band), {}, null, tones(p.band).d); }
  /* shoulders, neck */
  const sw = p.kid ? 23 : p.burly ? 41 : p.fem ? 29 : 34, sy = p.kid ? 84 : 81;
  const body = at(`M${48 - sw} 116 Q${48 - sw} ${sy + 7} ${48 - sw * .66} ${sy + 2} L39 ${sy - 4} L57 ${sy - 4} L${48 + sw * .66} ${sy + 2} Q${48 + sw} ${sy + 7} ${48 + sw} 116 Z`, T.c, {}, null, T.d);
  at(`M${48 + sw * .35} ${sy} L${48 + sw * .5} 116 L96 116 L96 ${sy} Z M${48 - sw * .72} 116 L${48 - sw * .62} 94 L${48 - sw * .55} 116 Z`, T.s, {}, body);
  at(`M${48 - sw * .8} ${sy + 9} Q${48 - sw * .6} ${sy + 4} 38 ${sy + 1}`, T.l, { w: 1.4 }, body);
  if (p.stripe) at("M10 97 H86 V101 H10 Z", hx("#fff2dc"), {}, body);
  if (p.vest) { const V = tones(p.vest); both(`M${48 - sw} 116 L${48 - sw * .72} ${sy + 3} L39 ${sy - 2} L43 116 Z`, V.c, {}, body, V.d); both("M22 101 H34 V108 H22 Z", V.s, {}, body, V.d); }
  if (p.gi) { both("M36 78 L41 78 L52 104 L46 106 Z", hx("#f6efe0"), {}, null, T.d); at("M41 79 L55 79 L48 95 Z", S.c); at("M50 79 L55 79 L48 95 Z", S.s); }
  const nk = at("M41 64 L55 64 L56 80 Q48 87 40 80 Z", S.c, {}, null, S.d); at("M40 64 H56 V74 Q48 81 40 73 Z", S.s, {}, nk);
  if (p.scarf) { const C = tones(p.scarf); at("M34 80 Q48 89 62 80 L64 87 Q48 97 32 87 Z", C.c, {}, null, C.d); at("M50 92 Q60 90 63 84 L64 87 Q56 94 50 93 Z M38 84 L41 90 M46 86 L47 92", C.s, {}); at("M54 90 L64 88 L69 104 L60 107 Z", C.c, {}, null, C.d); at("M62 91 L66 104 L63 105 Z", C.s); at("M36 83 Q42 87 48 87", C.h, { w: 1.2 }); }
  else if (!p.gi && !p.shawl) both("M39 77 L48 87 L39 93 L33 81 Z", p.stripe ? T.c : p.vest ? hx("#efe6cf") : T.l, {}, null, T.d);
  if (p.apron) { const A = hx(p.apron === 2 ? "#5a3a2c" : "#fff6ea"), D = p.apron === 2 ? hx("#2e1a1a") : hx("#a08aa8"); at("M31 97 H65 V120 H31 Z", A, {}, body, D); both("M28 82 L33 81 L36 98 L31 98 Z", A, {}, body, D); }
  if (p.shawl) { const C = tones(p.shawl); at("M14 116 Q18 86 38 79 L48 96 L58 79 Q78 86 82 116 Z", C.c, {}, null, C.d); at("M48 96 L58 79 Q78 86 82 116 L58 116 Z", C.s, {}); at("M48 96 L48 116 M24 98 L30 116 M70 98 L66 116", C.d, { w: 1 }); at("M22 96 Q28 86 37 83", C.l, { w: 1.4 }); }
  /* head */
  if (!p.hood) at("M27 26 H69 V50 H27 Z", H.d), both("M30 46 Q24 43 24 50 Q25 57 31 59 Z", S.c, {}, null, S.d), both("M28 49 L28 54", S.s, { w: 1.4 });
  const j = w * .55, face = at(`M29 34 L28.5 50 Q29 58 ${33 - j * .5} 63 Q${40 - w} ${71 + w * .3} ${46 - j * .4} 73.5 Q48 74.5 ${50 + j * .4} 73.5 Q${56 + w} ${71 + w * .3} ${63 + j * .5} 63 Q67 58 67.5 50 L67 34 Q48 14 29 34 Z`, S.c, {}, null, S.d);
  at("M64 44 Q63 60 53 71 L70 70 L70 40 Z", S.s, {}, face); at(p.front, S.s, { dy: dy + 3 }, face);
  if (p.hat) at("M20 30 H76 V41 Q48 46 20 41 Z", S.s, {}, face);
  /* cheeks, nose, mouth */
  const pink = mix(S.c, [240, 70, 90], mood === "happy" ? .5 : .3);
  if (p.fem || p.kid || p.eyes === "big" || mood === "happy") for (const X of [33, 58]) for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) if ((i + k) % 2 === 0 || mood === "happy") b.set(X + i, 59 + dy + k, pink);
  if (p.freck) for (const [x, y] of [[36, 58], [39, 59], [42, 58], [54, 58], [57, 59], [60, 58]]) b.set(x, y + dy, hx("#d8865a"));
  b.set(48, 60 + dy, S.s); b.set(49, 61 + dy, S.d); b.set(48, 61 + dy, S.s);
  if (p.age) { both("M34 60 Q37 62 40 61", S.s, { w: 1 }); both("M41 64 Q39 67 39 69", S.s, { w: 1 }); }
  if (p.beard) { const B = tones(p.beard); const bm = at("M28 48 Q31 58 38 61 Q48 58 58 61 Q65 58 68 48 Q70 66 63 74 L58 78 L54 84 L48 88 L43 83 L37 79 Q26 68 28 48 Z", B.c, {}, null, B.d); at("M58 61 Q65 58 68 48 Q70 66 63 74 L58 78 L54 84 L48 88 Q59 74 58 61 Z", B.s, {}, bm); at("M36 70 L40 78 M44 74 L46 82 M53 73 L52 81 M60 68 L57 75", B.d, { w: 1 }, bm); at("M33 62 Q35 69 39 72", B.h, { w: 1.4 }, bm); }
  const my = 66 + dy, open = mood === "happy";
  if (open) { const m = at("M41 64.5 Q48 66 55 64.5 Q54 72 48 72 Q42 72 41 64.5 Z", hx("#8c2338"), {}, null, hx("#4a1228")); at("M42 65 Q48 67 54 65 L53 67 Q48 68 43 67 Z", WHITE, {}, m); at("M44 70 Q48 68 52 70 L52 72 L44 72 Z", hx("#f07a80"), {}, m); }
  else if (mood === "hm") { at("M44 67.5 Q46 65.5 48 67.5 Q50 69.5 52 67", INK, { w: 1.2 }); }
  else if (p.fang) { at("M42 65 Q48 70 54 65", INK, { w: 1.3 }); b.set(52, my, WHITE); b.set(52, my + 1, WHITE); }
  else at(p.eyes === "sharp" ? "M44 67 L52 66" : "M43.5 66 Q48 69 52.5 66", INK, { w: 1.2 });
  if (p.tash) { const B = tones(p.tash); const m = at("M48 62 Q42 60 38 65 Q34 69 30 65 Q32 73 40 71 Q46 70 48 66 Q50 70 56 71 Q64 73 66 65 Q62 69 58 65 Q54 60 48 62 Z", B.c, {}, null, B.d); at("M39 66 Q43 62 47 64 M57 65 Q53 62 50 64", B.l, { w: 1 }, m); }
  eyes(b, mood === "happy" ? "shut" : p.eyes, p.eye, dy, p.fem && mood !== "happy" && !p.age);
  if (p.scar) { at("M62 57 L58 64", S.d, { w: 1.1 }); at("M58 59 L62 62", S.d, { w: 1 }); }
  /* hair */
  if (p.hood) { const C = tones(p.hood); const hm = at("M48 3 Q18 4 18 38 Q18 58 28 68 Q36 78 48 81 Q60 78 68 68 Q78 58 78 38 Q78 4 48 3 Z M48 21 Q68 23 67 46 Q67 62 60 68 Q54 74 48 74 Q42 74 36 68 Q29 62 29 46 Q28 23 48 21 Z", C.c, {}, null, C.d); at("M58 3 Q74 14 70 40 Q71 62 56 78 L84 74 L84 0 Z", C.s, {}, hm); for (const [x, y] of [[26, 22], [36, 11], [50, 9], [63, 15], [22, 38], [73, 32], [25, 54], [72, 50], [44, 16]]) { b.set(x, y + dy, hx("#fff2dc")); b.set(x + 1, y + dy, hx("#fff2dc")); b.set(x, y + 1 + dy, hx("#fff2dc")); b.set(x + 1, y + 1 + dy, hx("#f0c0a8")); } both("M48 80 L36 77 L31 90 L42 92 Z", C.c, {}, null, C.d); at("M44 77 H52 V84 H44 Z", C.l, {}, null, C.d); }
  if (p.locks) { both(p.locks, H.c, {}, null, H.d); both("M25 60 Q24 72 26 82", H.l, { w: 1.2 }); }
  const fm = at(p.front, H.c, {}, null, H.d);
  at("M58 0 L67 13 L62 21 L70 32 L64 44 L66 62 L90 62 L90 0 Z M22 46 L30 34 L31 62 L20 62 Z", H.s, {}, fm); if (p.shine) at(p.shine, H.h, {}, fm); if (p.strands) at(p.strands, H.d, { w: 1 }, fm);
  put(b, mask(b, p.front, { dy, w: 1 }), H.d, fm);
  if (p.band) { const C = tones(p.band); at("M25 34 Q48 26 71 34 L71 42 Q48 34 26 42 Z", C.c, {}, null, C.d); at("M56 30.5 Q66 32 70 35 L70 41 Q64 38 56 37 Z", C.s); at("M30 35 Q38 32 46 31.5", C.h, { w: 1.2 }); at(p.after, H.c, {}, null, H.d); }
  if (p.ribbon) { const C = tones(p.ribbon); at("M66 14 L82 4 L84 20 Z M66 14 L79 28 L64 27 Z", C.c, {}, null, C.d); at("M70 15 L81 10 L82 18 Z", C.s); at("M63 10 H69 V18 H63 Z", C.l, {}, null, C.d); }
  if (p.hat) { const C = tones(p.hat); const cr = at(p.feather ? "M26 32 Q26 10 36 6 Q46 10 54 4 Q68 6 70 32 Z" : "M25 32 Q26 6 48 5 Q70 6 71 32 Z", C.c, {}, null, C.d); at("M58 3 Q64 16 60 34 H80 V3 Z", C.s, {}, cr); at("M31 22 Q32 13 38 10", C.h, { w: 1.6 }); at("M26 25 Q48 30 70 25 L70 31 Q48 36 26 31 Z", hx(p.feather ? "#7a3a24" : "#5a4a24"), {}, null, C.d); const br = at("M9 36 Q24 25 48 30 Q72 25 87 36 Q70 42 48 40 Q26 42 9 36 Z", C.c, {}, null, C.d); at("M9 37 Q26 40 48 37 Q70 40 87 37 L80 44 H16 Z", C.s, {}, br); if (p.feather) { at("M66 28 Q68 10 84 0 Q86 14 70 30 Z", hx("#e8503a"), {}, null, hx("#6a1a28")); at("M68 28 Q72 14 82 4", hx("#ffc09a"), { w: 1 }); } else { at("M58 27 L62 23 M60 28 L65 26", hx("#e8485a"), { w: 1.4 }); b.set(62, 27, hx("#ffe27a")); } }
  /* brows sit over the fringe, the way manga draws them */
  const bw = p.brow || (p.fem ? 1.3 : 1.9), bc = p.age ? mix(H.c, H.d, .3) : H.d, u = p.kid ? 1 : 0;
  if (mood === "hm") { at(`M33 ${41 + u} Q38 ${39 + u} 43 ${43 + u}`, bc, { w: bw }); at(`M53 ${40 + u} Q58 ${36 + u} 64 ${40 + u}`, bc, { w: bw }); }
  else if (mood === "happy") both(`M33 ${43 + u} Q38 ${38 + u} 43 ${41 + u}`, bc, { w: bw });
  else both(p.eyes === "sharp" ? "M32 42 L43 45" : `M33 ${43 + u} Q38 ${40 + u} 43 ${42 + u}`, bc, { w: bw });
  if (mood === "hm") { const m = at("M79 38 Q72 50 79 53 Q86 50 79 38 Z", hx("#9adcff"), {}, null, hx("#2f6ab0")); b.set(77, 48 + dy, WHITE); b.set(77, 49 + dy, WHITE); b.set(78, 50 + dy, WHITE); }
  /* dark line round the outside only */
  b.outline(.9);
  return memo[key] = b;
}

/* ---------- village sprites: 24 x 37, big head, big eyes ---------- */
const HAIR = { // [front, side]
  hero: ["M4 17 L3 11 L1 9 L4 7 L3 4 L7 4 L9 1 L12 3 L16 0 L16 3 L20 4 L20 7 L23 9 L20 11 L20 17 L18 13 L17 9 L15 13 L12.5 9 L10 13 L8.5 9 L6 13 Z", "M8 18 L4 17 L4 13 L1 11 L4 8 L3 4 L7 4 L9 1 L12 3 L17 1 L17 4 L21 6 L20 9 L21 13 L17 10 L15 14 L13 11 L12 16 L10 15 Z"],
  karel: ["M4 16 L3 11 L0 10 L3 7 L0 3 L5 4 L5 0 L9 3 L12 -1 L14 3 L19 0 L19 4 L24 3 L21 7 L24 10 L20 11 L20 16 L18 11 L12 9 L6 11 Z"],
  prodavacka: ["M4 19 Q2 10 5 5 Q8 1 12 1 Q17 1 19 5 Q22 10 20 19 L18 12 L14 7 L11 11 L6 12 Z"],
  pepik: ["M4 16 L1 14 L3 11 L0 8 L4 7 L3 3 L7 4 L9 1 L12 3 L14 -1 L15 3 L19 2 L20 6 L24 8 L21 11 L23 14 L20 16 L18 10 L16 13 L14 9 L12 13 L10 9 L8 13 L6 10 Z", "M8 17 L4 16 L1 14 L3 11 L0 8 L4 7 L3 3 L7 4 L9 1 L12 3 L14 -1 L16 3 L20 3 L20 7 L23 10 L19 9 L18 13 L15 9 L14 14 L12 11 L11 16 Z"],
  horakova: ["M6 12 Q6 7 12 6 Q18 7 18 12 L12.5 8 Z"],
  hostinsky: ["M4 15 Q2 7 6 4 Q12 0 18 4 Q22 7 20 15 L18 9 Q12 9 7 7 L5 10 Z"],
  rybar: ["M4 16 L4 9 H20 L20 16 L18 11 H6 Z"], myslivec: ["M4 17 L3 9 H21 L20 17 L18 11 L15 13 L12 10 L9 13 L6 11 Z"]
};
HAIR.hrdinka = HAIR.hero;
function sprite(id, dir = "down") {
  const p = CAST[id], b = new Buf(26, 38), side = dir === "left" || dir === "right", H = tones(p.hair), S = tones(p.skin), T = tones(p.top), P = tones(id === "pepik" ? "#3a5aa8" : id === "hostinsky" ? "#5a4030" : "#3c3f5c"), k = p.kid ? 4 : 0;
  S.s = mix(S.c, [214, 84, 96], .34); S.d = mix(S.c, [110, 30, 60], .62);
  const at = (d, c, o, clip, line) => put(b, mask(b, d, Object.assign({ dx: 1, dy: 2 + k }, o)), c, clip, line), px = (x, y, c) => b.set(x + 1, y + 2 + k, c);
  const f = side ? 0 : 1, B = (y, x0, x1, c, s, l) => { for (let x = x0; x <= x1; x++) px(x, y, x === x0 && l ? l : x >= x1 - 1 ? s : c); };
  if (p.back) at("M4 10 Q1 20 4 27 L20 27 Q23 20 20 10 Z", H.s, {}, null, H.d);
  /* legs, body, arms */
  const sk = p.fem && id !== "hrdinka", end = p.kid ? 30 : 34, bd = p.burly ? 1 : 0;
  if (sk) for (let y = 26; y < 33; y++) { const w = 4 + (y - 26) * .5 | 0; B(y, 12 - w, 11 + w, tones(id === "horakova" ? "#4f8a5c" : "#3a62b8").c, tones(id === "horakova" ? "#4f8a5c" : "#3a62b8").s, tones(id === "horakova" ? "#4f8a5c" : "#3a62b8").l); }
  else for (let y = 27; y < end - 1; y++) { if (side) B(y, 9, 14, P.c, P.s); else { B(y, 8 - bd, 11, P.c, P.s, P.l); B(y, 12, 15 + bd, P.c, P.s); if (y > 27) { px(11, y, P.d); px(12, y, P.d); } } }
  const bt = tones("#6a3f28"); if (side) for (const y of [end - 2, end - 1]) B(y, 9, 15, bt.c, bt.s, bt.l); else for (const y of [end - 2, end - 1]) { B(y, 7, 10, bt.c, bt.s, bt.l); B(y, 13, 16, bt.c, bt.s, bt.l); }
  for (let y = 19; y < 28; y++) { const w = y === 19 ? 3 : 4 + bd; if (side) B(y, 9, 14, T.c, T.s, T.l); else B(y, 12 - w, 11 + w, T.c, T.s, T.l); }
  if (side) { for (let y = 20; y < 26; y++) { px(11, y, T.l); px(12, y, T.s); px(10, y, T.d); } px(11, 26, S.c); px(12, 26, S.s); }
  else for (let y = 20; y < 26; y++) for (const [x, c] of [[6 - bd, T.l], [5 - bd, T.c], [17 + bd, T.s], [18 + bd, T.s]]) px(x, y, y > 24 ? (x < 12 ? S.c : S.s) : c), px(x === 6 - bd ? 7 - bd : 16 + bd, y, T.d);
  if (!sk) { B(26, side ? 9 : 8 - bd, side ? 14 : 15 + bd, hx("#6a4426"), hx("#472a20")); if (!side) px(12, 26, hx("#ffd25a")); }
  if (p.stripe) B(23, 8, 15, hx("#fff2dc"), hx("#d8c4c8"));
  if (p.vest && !side) for (let y = 20; y < 26; y++) for (const x of [8, 9, 14, 15]) px(x, y, tones(p.vest)[x > 12 ? "s" : "c"]);
  if (p.apron && !side) for (let y = 21; y < (sk ? 32 : 30); y++) B(y, 9, 14, hx(p.apron === 2 ? "#6a4432" : "#fff6ea"), hx(p.apron === 2 ? "#4a2c28" : "#cfc0d4"));
  if (p.gi && !side) { for (let i = 0; i < 4; i++) { px(9 + i, 19 + i, hx("#f6efe0")); px(14 - i, 19 + i, hx("#f6efe0")); } px(11, 19, S.c); px(12, 19, S.s); }
  if (p.shawl) { const C = tones(p.top); for (let y = 19; y < 24; y++) B(y, 7 - (y > 20), 16 + (y > 20), C.c, C.s, C.l); }
  /* head */
  const fc = side ? at("M7 8 L7 16 Q10 20 15 20 L19 17 L20 13 L19 8 Z", S.c) : at("M5 9 L5 15 Q7 19 12 20 Q17 19 19 15 L19 9 Z", S.c);
  at(side ? "M7 14 Q10 20 15 20 L8 21 Z" : "M19 11 Q18 17 12 21 L20 20 Z", S.s, {}, fc); at(HAIR[id][side ? 1 : 0] || HAIR[id][0], S.s, { dy: 3 + k }, fc);
  if (p.beard) { const C = tones(p.beard); at("M5 13 L8 16 Q12 15 16 16 L19 13 L18 19 L12 23 L6 19 Z", C.c); at("M16 16 L19 13 L18 19 L12 23 Z", C.s); for (let x = 11; x < 13; x++) px(x, 18, S.d); }
  const I = tones(p.eye), eye = (x, m) => { // 3 x 5: lash, pupil, iris, glow
    const small = p.eyes !== "big", c = m ? [2, 1, 0] : [0, 1, 2], y = small ? 13 : 12;
    for (const i of c) px(x + i, y, INK); px(x + c[0], y + 1, small ? S.c : INK);
    px(x + 1, y + 1, WHITE); px(x + c[2], y + 1, I.d); px(x + 1, y + 2, I.d); px(x + c[2], y + 2, I.d); px(x + 1, y + 3, I.c); px(x + c[2], y + 3, I.c); if (!small) { px(x + c[0], y + 2, WHITE); px(x + 1, y + 4, I.h); px(x + c[2], y + 4, I.l); } };
  if (side) { eye(15, true); px(18, 17, hx("#f49a90")); px(17, 18, S.d); }
  else { eye(6); eye(15, true); if (p.eyes === "big" || p.fem) { px(6, 17, hx("#f49a90")); px(17, 17, hx("#f08a88")); } if (!p.beard && !p.tash) { px(11, 18, S.d); px(12, 18, S.d); } }
  if (p.tash) { const C = tones(p.tash); for (let x = 8; x < 16; x++) px(x, 17 + (x < 9 || x > 14), x < 12 ? C.c : C.d); px(11, 16, C.c); px(12, 16, C.c); }
  if (p.hood) { const C = tones(p.hood); const m = at("M12 0 Q2 1 2 11 Q3 18 12 21 Q21 18 22 11 Q22 1 12 0 Z M12 6 Q18 7 18.5 12 Q18 18 12 19.5 Q6 18 5.5 12 Q6 7 12 6 Z", C.c); at("M16 1 Q20 8 19 14 Q17 19 13 21 L24 20 L24 0 Z", C.s, {}, m); for (const [x, y] of [[6, 4], [11, 2], [16, 4], [4, 9], [20, 10]]) px(x, y, hx("#fff2dc")); at("M12 20 L8 20 L7 24 L11 23 Z M12 20 L16 20 L17 24 L13 23 Z", C.c, {}, null, C.d); }
  const hm = at(HAIR[id][side ? 1 : 0] || HAIR[id][0], H.c); at(side ? "M1 8 L7 11 L6 18 L0 18 Z" : "M16 0 L19 5 L17 9 L19 20 H26 V0 Z", H.s, {}, hm); if (!p.hood) { at("M5 8 L8 5 L11 7 L14 4 L17 6 L14 6 L11 9 L8 7 Z", p.hat ? H.c : H.l, {}, hm); if (!p.hat) { px(8, 5, H.h); px(9, 5, H.h); px(13, 5, H.h); } }
  if (p.band) { const C = tones(p.band); for (let x = 5; x < 19; x++) { const y = 9 - (x > 7 && x < 16); px(x, y, x > 15 ? C.s : C.c); px(x, y + 1, x > 13 ? C.d : C.s); } at("M19 9 L24 13 L22 14 L19 11 Z", C.c); }
  if (p.ribbon) { const C = tones(p.ribbon); at("M17 3 L22 0 L22 6 Z", C.c); at("M17 3 L20 8 L16 6 Z", C.s); }
  if (p.scarf) { const C = tones(p.scarf); for (let x = side ? 9 : 8; x < (side ? 16 : 16); x++) { px(x, 19, x > 13 ? C.s : C.c); px(x, 20, x > 11 ? C.s : C.c); } if (side) { px(8, 20, C.c); px(7, 21, C.c); px(6, 21, C.s); px(8, 21, C.s); } else for (let y = 21; y < 25; y++) { px(14, y, C.c); px(15, y, C.s); } }
  if (p.hat) { const C = tones(p.hat); const m = at("M5 9 Q5 0 12 0 Q19 0 19 9 Z", C.c); at("M15 0 Q17 5 15 9 H20 V0 Z", C.s, {}, m); at("M7 5 Q7 2 10 2", C.h, { w: 1 }); at("M5 6 H19 V8 H5 Z", hx("#5a3324")); const r = at("M0 10 Q4 7 12 8 Q20 7 24 10 Q18 12 12 11.5 Q6 12 0 10 Z", C.c); at("M0 11 Q12 10 24 11 L20 13 H4 Z", C.s, {}, r); if (p.feather) { at("M18 7 Q18 1 23 -2 Q23 4 20 8 Z", hx("#f2604a")); } }
  if (dir === "left") { const o = new Buf(b.w, b.h); o.draw(b, 0, 0, true); return o.outline(.9); }
  return b.outline(.9);
}
return { CAST, bust, sprite };
})();
