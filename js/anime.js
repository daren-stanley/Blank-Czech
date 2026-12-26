/* Vzpomínky – the people, anime style: conversation busts (96 x 104) and village sprites (26 x 40).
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
  hero: { hair: "#8a4f2c", eye: "#2f7fe0", skin: "#fbd3ad", top: "#2f66c8", eyes: "big",
    front: TOUSLE, shine: "M27 27 L34 21 L38 25 L45 19 L51 24 L58 19 L63 24 L70 24 L70 27 L62 28 L58 24 L51 29 L45 24 L38 30 L34 26 Z", strands: "M42 32 Q43 24 49 17 M53 31 Q55 24 58 20 M64 33 Q66 28 66 24 M32 36 Q32 30 35 25", scarf: "#f0b93a" },
  hrdinka: { hair: "#8a4f2c", eye: "#2f7fe0", skin: "#fdd9b8", top: "#2f66c8", eyes: "big", fem: 1,
    back: "M22 34 Q14 60 18 88 Q22 96 27 104 L70 104 Q78 94 79 84 Q83 58 75 32 Z", front: TOUSLE, shine: "M27 27 L34 21 L38 25 L45 19 L51 24 L58 19 L63 24 L70 24 L70 27 L62 28 L58 24 L51 29 L45 24 L38 30 L34 26 Z", strands: "M42 32 Q43 24 49 17 M53 31 Q55 24 58 20 M64 33 Q66 28 66 24", locks: "M26 48 Q20 66 25 88 Q31 80 30 64 Q31 56 29 48 Z", scarf: "#f0b93a" },
  karel: { hair: "#3a3450", eye: "#1f9e6a", skin: "#f0bd90", top: "#2f8f50", eyes: "sharp", wide: 3, brow: 3,
    front: "M27 56 L23 40 L13 38 L21 30 L11 21 L24 20 L20 7 L34 14 L38 1 L46 11 L57 0 L60 12 L73 5 L72 18 L85 16 L77 27 L86 35 L74 39 L69 56 L68 40 Q48 33 29 40 Z", shine: "M27 26 L33 20 L36 25 L42 17 L47 23 L55 15 L58 22 L67 17 L68 22 L58 27 L55 21 L47 29 L42 23 L36 30 L33 25 Z", strands: "M34 14 L38 25 M46 11 L47 22 M60 12 L56 24 M72 18 L64 26", band: "#d83a3a", after: "M47 32 Q45 42 38 47 Q41 40 40 32 Z M57 32 Q58 40 54 45 Q53 38 51 32 Z", gi: 1, scar: 1 },
  prodavacka: { hair: "#6e3a34", eye: "#b8642a", skin: "#fdd7b6", top: "#f2c548", eyes: "big", fem: 1,
    back: "M21 34 Q12 62 17 94 L28 104 L69 104 L80 94 Q85 60 76 32 Z", front: "M26 62 Q17 36 25 21 Q33 7 49 7 Q67 7 74 21 Q80 36 71 62 Q71 52 69 44 Q61 40 57 27 Q47 41 30 44 Q28 54 26 62 Z", shine: "M27 28 L33 21 L38 24 L45 17 L52 21 L60 17 L69 25 L69 28 L60 22 L52 26 L45 22 L38 29 L33 26 Z", strands: "M57 27 Q54 20 48 15 M38 38 Q46 30 50 22", locks: "M27 50 Q19 68 24 92 Q31 84 30 66 Q31 58 30 50 Z", ribbon: "#e8485a", apron: 1 },
  pepik: { hair: "#f2b83a", eye: "#3a8a4a", skin: "#ffdcb8", top: "#e04a3a", eyes: "big", kid: 1, fang: 1,
    front: "M26 58 L21 46 L15 44 L20 36 L12 30 L22 26 L17 15 L30 17 L33 7 L42 12 Q44 3 54 0 Q51 6 54 11 L66 7 L67 17 L80 15 L75 26 L85 31 L77 36 L82 45 L75 46 L70 58 L69 46 L63 35 L60 46 L53 34 L47 47 L42 34 L36 46 L33 36 L29 48 Z", shine: "M28 28 L34 22 L38 27 L45 20 L51 26 L58 20 L63 27 L69 24 L69 28 L63 32 L58 25 L51 31 L45 25 L38 32 L34 27 Z", strands: "M42 34 L45 22 M53 34 L52 24 M63 35 L62 24", freck: 1, stripe: 1 },
  horakova: { hair: "#c9c6da", eye: "#5a6ac0", skin: "#f8cda6", top: "#3f6f9c", eyes: "calm", age: 1, fem: 1,
    front: "M29 46 Q27 26 48 22 Q69 26 68 46 Q62 42 50 30 Q42 40 29 46 Z", shine: "M33 34 L40 28 L46 28 L40 34 Z M56 29 L62 33 L62 36 Z", hood: "#d8443c", shawl: "#4f8a5c" },
  hostinsky: { hair: "#6a3c26", eye: "#7a4a24", skin: "#f3b98a", top: "#f4efe6", eyes: "calm", wide: 6, brow: 3,
    front: "M25 52 Q18 34 24 22 Q32 8 52 6 Q72 8 77 24 Q80 36 72 52 L70 40 Q69 31 60 27 Q46 32 34 26 Q29 32 28 40 Z", shine: "M29 22 L38 15 L50 14 L62 16 L60 19 L50 17 L40 19 L31 26 Z", strands: "M34 26 Q42 16 56 12 M47 29 Q56 22 64 18", tash: "#4a2618", apron: 2, burly: 1 },
  rybar: { hair: "#d9d9e6", eye: "#3a78a8", skin: "#eeb48a", top: "#6f8a4a", eyes: "calm", wide: 3, age: 1,
    front: "M26 54 Q23 42 26 30 L70 30 Q73 42 70 54 L68 42 Q60 34 48 35 Q36 34 29 42 Z", strands: "", beard: "#eceaf4", hat: "#8f8a3e", vest: "#4d5a38" },
  myslivec: { hair: "#8a5226", eye: "#4a9a3a", skin: "#eeb588", top: "#4d7a3a", eyes: "sharp", wide: 3, brow: 3,
    front: "M25 56 L21 44 Q23 34 27 30 L70 30 Q74 36 75 44 L70 56 L68 43 L62 36 L57 43 L51 35 L43 44 L40 35 L33 43 L31 38 Z", strands: "M43 44 L45 34 M57 43 L58 34", beard: "#8a5226", hat: "#2f6a40", feather: 1, vest: "#6a4a2a" },
  cisnik: { hair: "#262238", eye: "#6a4ab0", skin: "#fbd3ad", top: "#f6f2ea", eyes: "calm", brow: 1.7, bow: "#a82a3c", vest: "#2e2c40", apron: 1,
    front: "M27 54 Q19 36 25 22 Q33 7 51 7 Q69 8 75 23 Q80 37 70 54 L69 42 Q67 33 58 28 Q50 37 38 37 Q46 31 47 25 Q36 32 30 42 Z", shine: "M28 26 L35 18 L46 13 L60 15 L68 22 L66 25 L58 19 L46 17 L36 22 L30 30 Z", strands: "M47 25 Q52 17 62 14 M38 24 Q42 17 50 12" },
  vavra: { hair: "#9a98aa", eye: "#5a7a8a", skin: "#f0b48c", top: "#8a3440", eyes: "calm", wide: 4, brow: 3, age: 1, vest: "#4a4458",
    front: "M26 54 Q23 42 26 30 L70 30 Q73 42 70 54 L68 42 Q60 35 48 36 Q36 35 29 42 Z", strands: "", tash: "#b4b2c2", cap: "#5c6278" },
  kaprar: { hair: "#6e4a34", eye: "#2f8a9a", skin: "#f0b894", top: "#3f7a5a", eyes: "calm", wide: 4, brow: 3, apron: 3,
    front: "M26 54 Q23 42 26 30 L70 30 Q73 42 70 54 L68 42 Q60 35 48 36 Q36 35 29 42 Z", strands: "", beard: "#8a5c40", beanie: "#d8443c", burly: 1 },
  kralovna: { hair: "#4cc8b8", eye: "#18a894", skin: "#f6eefa", top: "#1c6480", eyes: "sharp", fem: 1, brow: 1.4, crown: 1,
    back: "M20 34 Q10 62 12 94 Q16 100 20 112 L76 112 Q84 98 85 90 Q86 60 77 32 Z", front: "M26 62 Q17 36 25 21 Q33 7 49 7 Q67 7 74 21 Q80 36 71 62 Q71 50 67 42 Q58 38 49 26 Q40 38 30 42 Q27 50 26 62 Z", shine: "M27 28 L33 21 L38 24 L45 17 L52 21 L60 17 L69 25 L69 28 L60 22 L52 26 L45 22 L38 29 L33 26 Z", strands: "M49 26 L49 15 M38 36 Q45 28 46 20 M60 36 Q53 28 53 20", locks: "M27 50 Q17 68 23 96 Q32 86 30 66 Q31 58 30 50 Z" },
  babicka: { hair: "#eceaf4", eye: "#8a5a3a", skin: "#fbd0ac", top: "#96507a", eyes: "calm", age: 1, fem: 1, apron: 1, glasses: 1, bun: 1,
    front: "M26 56 Q18 36 25 22 Q34 8 49 8 Q66 8 73 22 Q80 36 70 56 Q71 44 64 36 Q55 31 50 24 Q44 32 34 36 Q26 44 26 56 Z", shine: "M29 25 L37 17 L47 13 L44 19 L35 25 Z M55 13 L66 19 L68 26 L60 20 Z", strands: "M50 24 Q44 16 36 14 M50 24 Q56 15 64 15 M50 24 L50 11" }
};


/* the market town */
Object.assign(CAST, {
  klara: { hair: "#b4502e", eye: "#2f9a5a", skin: "#fdd9b8", top: "#c43c54", eyes: "big", fem: 1, scarf: "#f4e6cc", skirt: "#4a3a6a",
    back: "M20 34 Q8 60 14 90 Q20 98 26 104 L71 104 Q80 96 83 88 Q88 58 77 32 Z", front: "M26 62 Q15 38 24 21 Q33 6 51 7 Q69 8 75 23 Q82 38 71 62 Q72 50 69 42 Q62 36 60 25 Q54 36 44 39 Q49 32 49 25 Q38 38 31 42 Q28 52 26 62 Z", shine: "M27 28 L33 21 L38 25 L45 17 L51 22 L60 17 L69 25 L69 28 L60 22 L51 27 L45 22 L38 30 L33 26 Z", strands: "M60 25 Q58 17 52 12 M49 25 Q50 17 46 12 M36 36 Q42 28 43 22", locks: "M27 48 Q16 64 21 84 Q18 92 25 97 Q33 88 30 70 Q33 60 30 48 Z" },
  petr: { hair: "#a8763a", eye: "#3a7a5a", skin: "#f8c99c", top: "#4a5a8a", eyes: "big", brow: 2.4, wide: 1, scarf: "#c43c54",
    front: "M26 56 L22 42 Q19 28 27 18 L23 12 Q33 10 38 6 Q52 1 64 8 Q76 12 77 26 Q80 38 70 56 L69 43 Q66 34 61 30 Q57 38 50 40 Q53 33 52 27 Q44 38 34 40 Q38 34 38 29 Q30 36 29 46 Z", shine: "M28 26 L35 18 L46 13 L60 15 L68 22 L66 25 L58 19 L46 17 L36 22 L30 30 Z", strands: "M52 27 Q54 18 62 13 M38 29 Q42 18 50 11 M61 30 Q66 24 66 18" },
  anicka: { hair: "#c8743a", eye: "#2f7fe0", skin: "#ffdcbc", top: "#f4c23a", eyes: "big", fem: 1, kid: 1, tails: "#e8485a", skirt: "#e8607a", freck: 1,
    front: "M26 58 Q17 40 24 24 Q33 9 48 9 Q64 9 73 24 Q80 40 70 58 Q71 48 68 42 L62 34 L58 43 L52 33 L46 43 L40 33 L35 43 L30 38 Q28 48 26 58 Z", shine: "M28 28 L34 21 L39 25 L45 18 L51 23 L58 19 L67 27 L58 24 L51 28 L45 23 L39 30 L34 26 Z", strands: "M48 9 V20 M40 33 L43 24 M52 33 L52 25 M62 34 L58 25" },
  straznik: Object.assign({}, CAST.cisnik, { hair: "#54402e", eye: "#3a6ac0", top: "#2f4a86", vest: 0, apron: 0, bow: "#1c2440", brow: 3, wide: 3, cap: "#24345e", tash: "#54402e", burly: 1 }),
  pekarka: Object.assign({}, CAST.prodavacka, { hair: "#e0b060", eye: "#6a8a3a", top: "#e88a5a", ribbon: "#fff2dc", skirt: "#b86a3a" }),
  hrackar: Object.assign({}, CAST.vavra, { hair: "#f0eef4", eye: "#3a8ab0", top: "#3a7a5a", vest: "#8a4a2a", tash: "#f0eef4", cap: "#a83a3a", glasses: 1 }),
  servirka: Object.assign({}, CAST.prodavacka, { hair: "#2e2a44", eye: "#8a4ac0", top: "#3a8a8a", ribbon: "#f4c23a", skirt: "#2e2c40" }),
  starostka: Object.assign({}, CAST.babicka, { hair: "#7a5a6a", eye: "#3a5aa0", skin: "#f6c8a0", top: "#2c4a6a", apron: 0, glasses: 0, age: 0, skirt: "#2c4a6a" }),
  lekarnik: Object.assign({}, CAST.cisnik, { hair: "#8a6a4a", eye: "#2f8a7a", top: "#ffffff", bow: "#2f9a6a", vest: 0, glasses: 1 })
});
/* the bus stop and the fields */
Object.assign(CAST, {
  ridic: Object.assign({}, CAST.straznik, { hair: "#7a4a2c", eye: "#4a8a5a", top: "#6a3a4a", cap: "#4a2834", bow: "#d8a83a", tash: 0, brow: 2.4 }),
  sedlak: Object.assign({}, CAST.kaprar, { hair: "#b89a5a", eye: "#5a8ac0", skin: "#e8a878", top: "#e8dcc0", beanie: 0, beard: "#c8a864", vest: "#7a4a2c", apron: 0, stripe: 0, front: CAST.hostinsky.front, shine: CAST.hostinsky.shine, strands: CAST.hostinsky.strands }),
  polednice: Object.assign({}, CAST.kralovna, { hair: "#f0d47a", eye: "#d88a18", skin: "#fff4e0", top: "#f4ecdc", crown: 0, scarf: 0 })
});
CAST.ucitelka = Object.assign({}, CAST.klara, { hair: "#3e2c2a", eye: "#8a5a2a", top: "#6a8a4a", scarf: 0, glasses: 1, skirt: "#5a4a3a" });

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
  if (p.bun) { const m = at("M48 -3 Q33 -3 34 8 Q36 17 48 17 Q60 17 62 8 Q63 -3 48 -3 Z", H.c, {}, null, H.d); at("M54 -3 Q60 6 52 17 L66 17 L66 -3 Z", H.s, {}, m); at("M39 5 Q42 0 48 0", H.h, { w: 1.4 }, m); }
  if (p.tails) { both("M27 42 Q4 38 3 62 Q4 80 13 84 Q12 74 19 68 Q26 58 29 50 Z", H.c, {}, null, H.d); both("M10 50 Q7 62 11 74", H.l, { w: 1.6 }); at("M70 44 Q88 50 82 76 L92 60 L86 44 Z", H.s); both("M22 40 L30 42 L28 51 L20 48 Z", hx(p.tails), {}, null, tones(p.tails).d); }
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
  if (p.apron) { const A = hx(p.apron === 3 ? "#3a6a94" : p.apron === 2 ? "#5a3a2c" : "#fff6ea"), D = p.apron === 3 ? hx("#1c2c54") : p.apron === 2 ? hx("#2e1a1a") : hx("#a08aa8"); at("M31 97 H65 V120 H31 Z", A, {}, body, D); both("M28 82 L33 81 L36 98 L31 98 Z", A, {}, body, D); }
  if (p.shawl) { const C = tones(p.shawl); at("M14 116 Q18 86 38 79 L48 96 L58 79 Q78 86 82 116 Z", C.c, {}, null, C.d); at("M48 96 L58 79 Q78 86 82 116 L58 116 Z", C.s, {}); at("M48 96 L48 116 M24 98 L30 116 M70 98 L66 116", C.d, { w: 1 }); at("M22 96 Q28 86 37 83", C.l, { w: 1.4 }); }
  if (p.bow) { const C = tones(p.bow); both("M48 88 L37 82 L37 95 Z", C.c, {}, null, C.d); at("M45 85 H51 V92 H45 Z", C.l, {}, null, C.d); }
  /* head */
  if (!p.hood) at("M27 26 H69 V50 H27 Z", H.d), both("M30 46 Q24 43 24 50 Q25 57 31 59 Z", S.c, {}, null, S.d), both("M28 49 L28 54", S.s, { w: 1.4 });
  const j = w * .55, face = at(`M29 34 L28.5 50 Q29 58 ${33 - j * .5} 63 Q${40 - w} ${71 + w * .3} ${46 - j * .4} 73.5 Q48 74.5 ${50 + j * .4} 73.5 Q${56 + w} ${71 + w * .3} ${63 + j * .5} 63 Q67 58 67.5 50 L67 34 Q48 14 29 34 Z`, S.c, {}, null, S.d);
  at("M64 44 Q63 60 53 71 L70 70 L70 40 Z", S.s, {}, face); at(p.front, S.s, { dy: dy + 3 }, face);
  if (p.hat || p.cap || p.beanie) at("M20 30 H76 V41 Q48 46 20 41 Z", S.s, {}, face);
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
  if (p.cap) { const C = tones(p.cap); const m = at("M22 32 Q18 14 34 8 Q52 1 68 9 Q80 16 75 32 Z", C.c, {}, null, C.d); at("M58 4 Q70 14 64 34 H82 V4 Z", C.s, {}, m); at("M48 5 L46 30 M48 5 Q34 12 30 30 M50 5 Q62 14 63 30", C.d, { w: 1 }, m); at("M28 20 Q32 13 40 10", C.h, { w: 1.4 }, m); const r = at("M19 31 Q48 22 77 31 Q80 38 72 39 Q48 31 24 39 Q16 38 19 31 Z", C.c, {}, null, C.d); at("M20 35 Q48 28 78 35 L74 42 H22 Z", C.s, {}, r); at("M45 1 H51 V5 H45 Z", C.l, {}, null, C.d); }
  if (p.beanie) { const C = tones(p.beanie); const m = at("M24 32 Q22 6 48 5 Q74 6 72 32 Z", C.c, {}, null, C.d); at("M58 4 Q66 16 61 34 H80 V4 Z", C.s, {}, m); at("M34 9 L31 30 M41 6 L40 30 M48 5 V30 M55 6 L57 30 M62 9 L66 30", C.d, { w: 1 }, m); at("M29 22 Q31 13 37 10", C.h, { w: 1.6 }, m); const r = at("M21 27 Q48 21 75 27 L75 38 Q48 32 21 38 Z", hx("#fff2dc"), {}, null, C.d); at("M58 23 L75 27 V38 L58 35 Z", hx("#d4bcc4"), {}, r); for (let x = 27; x < 74; x += 6) at(`M${x} 24 V37`, hx("#b89aa8"), { w: 1 }, r); const q = at("M48 -4 Q39 -4 39 3 Q40 10 48 10 Q56 10 57 3 Q57 -4 48 -4 Z", hx("#fff2dc"), {}, null, C.d); at("M50 -4 Q56 2 50 10 H60 V-4 Z", hx("#d4bcc4"), {}, q); }
  if (p.glasses) { const g = hx("#8a4a5a"); for (const X of [38, 58]) for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; b.set(Math.round(X + Math.cos(a) * 8), Math.round(52 + dy + Math.sin(a) * 7), g); } b.rect(46, 51 + dy, 5, 1, g); b.rect(27, 50 + dy, 4, 1, g); b.rect(66, 50 + dy, 4, 1, g); for (const X of [33, 53]) { b.set(X, 48 + dy, WHITE); b.set(X + 1, 47 + dy, WHITE); } }
  if (p.crown) { const G = tones("#ffc83a"); at("M26 20 Q48 9 70 20 L70 26 Q48 15 26 26 Z", G.c, {}, null, G.d); at("M56 16 Q66 18 70 21 V26 Q64 21 56 19 Z", G.s); for (const [x, y, h] of [[30, 18, 12], [39, 14, 14], [48, 13, 17], [57, 14, 14], [66, 18, 12]]) { at(`M${x - 4} ${y} Q${x - 5} ${y - h * .5} ${x + 1} ${y - h} Q${x + 1} ${y - h * .6} ${x + 4} ${y - h * .4} Q${x + 5} ${y - 2} ${x + 3} ${y + 1} Z`, hx("#8af0dc"), {}, null, hx("#1c7a80")); at(`M${x - 1} ${y - 1} L${x} ${y - h * .55} L${x + 2} ${y - 2} Z`, WHITE); } at("M48 14 L52 18 L48 22 L44 18 Z", hx("#f07ab0"), {}, null, hx("#8a2a5c")); }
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
HAIR.klara = HAIR.ucitelka = ["M4 19 Q1 10 5 5 Q8 1 13 1 Q18 1 20 6 Q22 11 20 19 L18.5 12 L15 7 L12 11 L10 9 L6 13 Z"];
HAIR.petr = ["M4 16 L3 10 Q3 6 6 5 L4 3 Q8 3 10 1 Q16 -1 19 4 Q22 8 20 16 L18 10 L15 8 L13 11 L11 8 L7 12 L6 11 Z"];
HAIR.anicka = ["M4 17 Q2 9 6 4 Q12 0 18 4 Q22 9 20 17 L18 10 L15 13 L12.5 9 L10 13 L8 9 L6 13 Z"];
HAIR.pekarka = HAIR.servirka = HAIR.prodavacka; HAIR.straznik = HAIR.hrackar = HAIR.rybar;
HAIR.ridic = HAIR.rybar; HAIR.sedlak = HAIR.hostinsky; HAIR.polednice = HAIR.klara; HAIR.hrdinka = HAIR.hero; HAIR.vavra = HAIR.kaprar = HAIR.rybar;
HAIR.cisnik = ["M4 16 Q2 7 6 4 Q12 0 18 4 Q22 7 20 16 L18 10 L14 7 L10 11 L5 11 Z"];
HAIR.lekarnik = HAIR.cisnik;
HAIR.starostka = HAIR.babicka = ["M4 17 Q2 7 6 4 Q12 1 18 4 Q22 7 20 17 L18 11 L12.5 7 L6 11 Z"];
/* the back of a head: what you see when someone walks away */
const BACK = "M4 7 L3.5 15 Q5 20 12 20.5 Q19 20 20.5 15 L20 7 Q12 2 4 7 Z";
const sprites = {};
/* dir: up, down, left, right; step: 0 standing, 1 and 2 the two halves of a stride */
function sprite(id, dir = "down", step = 0) {
  const key = id + dir + step; if (sprites[key]) return sprites[key];
  const p = CAST[id], b = new Buf(26, 41), side = dir === "left" || dir === "right", back = dir === "up", H = tones(p.hair), S = tones(p.skin), T = tones(p.top), P = tones(id === "pepik" ? "#3a5aa8" : id === "hostinsky" ? "#5a4030" : "#3c3f5c"), k = p.kid ? 4 : 0;
  S.s = mix(S.c, [214, 84, 96], .34); S.d = mix(S.c, [110, 30, 60], .62);
  let oy = 5 + k; // feet on the ground; the body lifts a pixel in mid-stride
  const at = (d, c, o, clip, line) => put(b, mask(b, d, Object.assign({ dx: 1, dy: oy }, o)), c, clip, line), px = (x, y, c) => b.set(x + 1, y + oy, c);
  const B = (y, x0, x1, c, s, l) => { for (let x = x0; x <= x1; x++) px(x, y, x === x0 && l ? l : x >= x1 - 1 ? s : c); };
  const sk = p.fem && id !== "hrdinka", end = p.kid ? 30 : 34, bd = p.burly ? 1 : 0, bt = tones("#6a3f28"), lift = step ? 1 : 0;
  const longHair = () => at("M4 10 Q1 20 4 27 L20 27 Q23 20 20 10 Z", back ? H.c : H.s, {}, null, H.d);
  if (p.back && !back) { oy -= lift; longHair(); oy += lift; }
  /* legs and boots */
  const boots = (x0, x1, up) => { for (const y of [end - 2, end - 1]) B(y - up, x0, x1, bt.c, bt.s, bt.l); };
  if (side) {
    if (!sk && step) { const far = step === 1 ? -1 : 1; for (const s of [far, -far]) for (let y = 27; y < end - 1; y++) { const x = 10 + Math.round(s * (y - 26) / (end - 27) * 2.6); B(y, x, x + 3, s === far ? P.s : P.c, s === far ? P.d : P.s); } }
    else if (!sk) for (let y = 27; y < end - 1; y++) B(y, 9, 14, P.c, P.s);
    if (step) { const a = step === 1 ? 1 : 0; boots(6, 10, a); boots(13, 18, 1 - a); } else boots(9, 15, 0);
  } else {
    const u1 = step === 1 ? 2 : 0, u2 = step === 2 ? 2 : 0;
    if (!sk) for (let y = 26; y < end - 1; y++) { if (y < end - 1 - u1) B(y, 8 - bd, 11, P.c, P.s, P.l); if (y < end - 1 - u2) B(y, 12, 15 + bd, P.c, P.s); if (y > 27) { px(11, y, P.d); px(12, y, P.d); } }
    boots(7, 10, u1); boots(13, 16, u2);
  }
  oy -= lift;
  if (sk) { const C = tones(p.skirt || (id === "horakova" ? "#4f8a5c" : id.startsWith("babicka") ? "#96507a" : "#3a62b8")); for (let y = 26; y < (p.kid ? 29 : 33); y++) { const w = 4 + (y - 26) * .5 | 0; B(y, 12 - w, 11 + w, C.c, C.s, C.l); } }
  /* body and arms */
  for (let y = 19; y < 28; y++) { const w = y === 19 ? 3 : 4 + bd; if (side) B(y, 9, 14, T.c, T.s, T.l); else B(y, 12 - w, 11 + w, T.c, T.s, T.l); }
  if (p.vest) { const V = tones(p.vest); if (side) for (let y = 20; y < 27; y++) B(y, 9, 13, V.c, V.s); else for (let y = 20; y < 26; y++) for (const x of back ? [8, 9, 10, 11, 12, 13, 14, 15] : [8, 9, 14, 15]) px(x, y, V[x > 12 ? "s" : "c"]); }
  if (side) { const sw = step === 1 ? 1 : step === 2 ? -1 : 0; for (let y = 20; y < 26; y++) { const d = Math.round(sw * (y - 20) * .5); px(11 + d, y, T.l); px(12 + d, y, T.s); px(10 + d, y, T.d); } const d = sw * 3; px(11 + d, 26, S.c); px(12 + d, 26, S.s); }
  else for (const [x, x2, c, c2, hand, n] of [[6 - bd, 7 - bd, T.l, T.c, S.c, step === 2 ? 1 : 0], [17 + bd, 16 + bd, T.s, T.s, S.s, step === 1 ? 1 : 0]]) for (let y = 20; y < 26 - n; y++) { const o = x < 12 ? -1 : 1; px(x, y, y > 24 - n ? hand : c); px(x + o, y, y > 24 - n ? hand : c2); px(x2, y, T.d); }
  if (!sk) { B(26, side ? 9 : 8 - bd, side ? 14 : 15 + bd, hx("#6a4426"), hx("#472a20")); if (!side && !back) px(12, 26, hx("#ffd25a")); }
  if (p.stripe) B(23, side ? 9 : 8, side ? 14 : 15, hx("#fff2dc"), hx("#d8c4c8"));
  if (p.apron) { const A = hx(p.apron === 3 ? "#3a6a94" : p.apron === 2 ? "#6a4432" : "#fff6ea"), D = hx(p.apron === 3 ? "#2c4a78" : p.apron === 2 ? "#4a2c28" : "#cfc0d4"), y0 = p.vest ? 26 : 21; if (back) { B(25, 8 - bd, 15 + bd, A, D); for (const [x, y] of [[10, 24], [9, 26], [13, 24], [14, 26], [11, 26], [12, 27]]) px(x, y, A); } else for (let y = y0; y < (sk ? 32 : 30); y++) B(y, side ? 12 : 9, side ? 15 : 14, A, D); }
  if (p.gi && !side && !back) { for (let i = 0; i < 4; i++) { px(9 + i, 19 + i, hx("#f6efe0")); px(14 - i, 19 + i, hx("#f6efe0")); } px(11, 19, S.c); px(12, 19, S.s); }
  if (p.bow && !side && !back) { const C = tones(p.bow); for (const x of [10, 11, 12, 13]) px(x, 20, x > 11 ? C.s : C.c); px(10, 21, C.c); px(13, 21, C.d); }
  if (p.shawl) { const C = tones(p.shawl); for (let y = 19; y < 24; y++) B(y, 7 - (y > 20), 16 + (y > 20), C.c, C.s, C.l); }
  /* head */
  if (p.tails) { at("M5 9 Q-1 9 -1 15 Q0 20 3 20 Q3 16 6 14 Z", H.c, {}, null, H.d); if (!side) at("M19 9 Q25 9 25 15 Q24 20 21 20 Q21 16 18 14 Z", H.s, {}, null, H.d); px(4, 9, hx(p.tails)); px(4, 10, hx(p.tails)); if (!side) { px(20, 9, hx(p.tails)); px(20, 10, hx(p.tails)); } }
  const knot = () => { if (!p.bun) return; at("M12 -4 Q7 -4 7.5 0 Q8 4 12 4 Q16 4 16.5 0 Q17 -4 12 -4 Z", H.c, {}, null, H.d); px(14, 0, H.s); px(14, 1, H.s); px(10, -2, H.h); };
  if (back) {
    knot(); const h = p.hood ? tones(p.hood) : H; if (p.back) longHair();
    if (p.hood) { const m = at("M12 0 Q2 1 2 11 Q3 19 12 23 Q21 19 22 11 Q22 1 12 0 Z", h.c); at("M15 1 Q20 8 18 15 Q17 20 13 23 L24 21 L24 0 Z", h.s, {}, m); at("M7 5 Q8 3 11 2.5", h.h, { w: 1.2 }); for (const [x, y] of [[6, 5], [11, 3], [16, 4], [4, 10], [20, 10], [9, 9], [14, 11], [8, 15], [12, 18]]) px(x, y, hx("#fff2dc")); }
    else { const m = at(BACK, H.c); at("M15 3 Q20 9 17 21 H24 V2 Z", H.s, {}, m); if (p.back) at("M8 14 V25 M12.5 14 V25", H.s, { w: 1 }); else at("M9 15 V20 M13 14 V20", H.s, { w: 1 }, m); const hm = at(HAIR[id][0], H.c); at("M16 0 L19 5 L17 9 L19 20 H26 V0 Z", H.s, {}, hm); if (!p.hat && !p.cap && !p.beanie) { at("M5 8 L8 5 L11 7 L14 4 L17 6 L14 6 L11 9 L8 7 Z", H.l, {}); for (const x of [8, 9, 13]) px(x, 5, H.h); } }
  } else {
    if (p.bun) knot();
    const fc = side ? at("M7 8 L7 16 Q10 20 15 20 L19 17 L20 13 L19 8 Z", S.c) : at("M5 9 L5 15 Q7 19 12 20 Q17 19 19 15 L19 9 Z", S.c);
    if (side && !p.hood) { const m = at("M5 6 L3.5 15 Q5 19 9 19 L10 14 L12 9 Z", H.c); at("M3 13 L10 13 L9 20 L3 20 Z", H.s, {}, m); }
    at(side ? "M10 17 Q12 20 15 20 L8 21 Z" : "M19 11 Q18 17 12 21 L20 20 Z", S.s, {}, fc); at(HAIR[id][side ? 1 : 0] || HAIR[id][0], S.s, { dy: oy + 1 }, fc);
    if (p.beard) { const C = tones(p.beard); if (side) { at("M9 14 L12 16 Q16 15 20 16 L19 20 L15 23 L10 20 Z", C.c); at("M9 14 L12 17 L12 21 L10 20 Z", C.s); px(18, 18, S.d); } else { at("M5 13 L8 16 Q12 15 16 16 L19 13 L18 19 L12 23 L6 19 Z", C.c); at("M16 16 L19 13 L18 19 L12 23 Z", C.s); for (let x = 11; x < 13; x++) px(x, 18, S.d); } }
    const I = tones(p.eye), eye = (x, m) => { // 3 x 5: lash, pupil, iris, glow
      const small = p.eyes !== "big", c = m ? [2, 1, 0] : [0, 1, 2], y = small ? 13 : 12;
      for (const i of c) px(x + i, y, INK); px(x + c[0], y + 1, small ? S.c : INK);
      px(x + 1, y + 1, WHITE); px(x + c[2], y + 1, I.d); px(x + 1, y + 2, I.d); px(x + c[2], y + 2, I.d); px(x + 1, y + 3, I.c); px(x + c[2], y + 3, I.c); if (!small) { px(x + c[0], y + 2, WHITE); px(x + 1, y + 4, I.h); px(x + c[2], y + 4, I.l); } };
    if (side) { eye(15, true); if (!p.beard) { px(18, 17, hx("#f49a90")); px(17, 18, S.d); } }
    else { eye(6); eye(15, true); if (p.eyes === "big" || p.fem) { px(6, 17, hx("#f49a90")); px(17, 17, hx("#f08a88")); } if (!p.beard && !p.tash) { px(11, 18, S.d); px(12, 18, S.d); } }
    if (p.glasses) { const g = hx("#8a4a5a"); if (side) { for (let x = 11; x < 19; x++) px(x, 12, g); px(14, 16, g); px(18, 15, g); } else { for (const x0 of [5, 14]) for (let i = 0; i < 5; i++) { px(x0 + i, 12, g); px(x0 + i, 17, g); if (i < 4) { px(x0, 13 + i, g); px(x0 + 4, 13 + i, g); } } px(10, 14, g); px(13, 14, g); px(11, 14, g); px(12, 14, g); } }
    if (p.tash) { const C = tones(p.tash); if (side) { for (let x = 14; x < 20; x++) px(x, 17, C.c); px(14, 18, C.d); px(15, 18, C.d); } else { for (let x = 8; x < 16; x++) px(x, 17 + (x < 9 || x > 14), x < 12 ? C.c : C.d); px(11, 16, C.c); px(12, 16, C.c); } }
    if (p.hood) { const C = tones(p.hood); const m = at(side ? "M11 0 Q2 1 2 11 Q3 18 11 21 L16 20 Q12 17 12 12 Q12 8 19 6 Q17 0 11 0 Z" : "M12 0 Q2 1 2 11 Q3 18 12 21 Q21 18 22 11 Q22 1 12 0 Z M12 6 Q18 7 18.5 12 Q18 18 12 19.5 Q6 18 5.5 12 Q6 7 12 6 Z", C.c); at(side ? "M2 10 Q3 18 11 21 L8 14 Z" : "M16 1 Q20 8 19 14 Q17 19 13 21 L24 20 L24 0 Z", C.s, {}, m); for (const [x, y] of side ? [[6, 4], [11, 2], [15, 4], [4, 9], [8, 9], [7, 15]] : [[6, 4], [11, 2], [16, 4], [4, 9], [20, 10]]) px(x, y, hx("#fff2dc")); at(side ? "M15 20 L11 20 L10 25 L14 24 Z" : "M12 20 L8 20 L7 24 L11 23 Z M12 20 L16 20 L17 24 L13 23 Z", C.c, {}, null, C.d); }
    if (!(p.hood && side)) { const hm = at(HAIR[id][side ? 1 : 0] || HAIR[id][0], H.c); at(side ? "M1 8 L7 11 L6 18 L0 18 Z" : "M16 0 L19 5 L17 9 L19 20 H26 V0 Z", H.s, {}, hm); const top = p.hat || p.cap || p.beanie; if (!p.hood && !top) { at("M5 8 L8 5 L11 7 L14 4 L17 6 L14 6 L11 9 L8 7 Z", H.l, {}, hm); px(8, 5, H.h); px(9, 5, H.h); px(13, 5, H.h); } }
  }
  if (p.band) { const C = tones(p.band); for (let x = 5; x < 19; x++) { const y = 9 - (x > 7 && x < 16); px(x, y, x > 15 ? C.s : C.c); px(x, y + 1, x > 13 ? C.d : C.s); } at(side ? "M5 9 L0 12 L1 15 L5 11 Z" : back ? "M11 9 L8 15 L10 16 L12 10 L15 15 L17 14 L13 9 Z" : "M19 9 L24 13 L22 14 L19 11 Z", C.c); }
  if (p.ribbon) { const C = tones(p.ribbon); if (side) { at("M7 3 L1 0 L2 7 Z M7 3 L9 8 L4 8 Z", C.c); } else { at("M17 3 L22 0 L22 6 Z", C.c); at("M17 3 L20 8 L16 6 Z", C.s); } }
  if (p.scarf) { const C = tones(p.scarf); for (let x = side ? 9 : 8; x < 16; x++) { px(x, 19, x > 13 ? C.s : C.c); px(x, 20, x > 11 ? C.s : C.c); } if (side) { const f = step ? 1 : 0; px(8, 20, C.c); px(7, 21 - f, C.c); px(6, 21 - f, C.s); px(8, 21, C.s); if (f) px(5, 20, C.s); } else if (!back) for (let y = 21; y < 25; y++) { px(14, y, C.c); px(15, y, C.s); } }
  if (p.hat) { const C = tones(p.hat); const m = at("M5 9 Q5 0 12 0 Q19 0 19 9 Z", C.c); at("M15 0 Q17 5 15 9 H20 V0 Z", C.s, {}, m); at("M7 5 Q7 2 10 2", C.h, { w: 1 }); at("M5 6 H19 V8 H5 Z", hx("#5a3324")); const r = at("M0 10 Q4 7 12 8 Q20 7 24 10 Q18 12 12 11.5 Q6 12 0 10 Z", C.c); at("M0 11 Q12 10 24 11 L20 13 H4 Z", C.s, {}, r); if (p.feather) at(side ? "M7 7 Q5 1 0 -1 Q0 5 5 8 Z" : "M18 7 Q18 1 23 -2 Q23 4 20 8 Z", hx("#f2604a")); }
  if (p.cap) { const C = tones(p.cap); const m = at("M4 9 Q3 2 9 1 Q17 0 20 4 L20 9 Z", C.c); at("M15 1 Q18 5 16 10 H22 V1 Z", C.s, {}, m); at("M6 5 Q8 3 11 3", C.h, { w: 1 }); if (!back) at(side ? "M13 9 Q20 7 24 11 L14 11 Z" : "M4 9 Q12 6.5 20 9 L20 11 Q12 9 4 11 Z", C.s, {}, null, C.d); else at("M4 9 H20 V11 H4 Z", C.s); }
  if (p.beanie) { const C = tones(p.beanie); const m = at("M4 9 Q4 0 12 0 Q20 0 20 9 Z", C.c); at("M15 0 Q18 5 16 9 H22 V0 Z", C.s, {}, m); at("M8 2 V8 M12 1 V8 M16 2 V8", C.d, { w: .9 }, m); at("M4 8 H20 V11 H4 Z", hx("#fff2dc")); for (let x = 6; x < 20; x += 3) for (const y of [8, 9, 10]) px(x, y, hx("#c8aab4")); at("M12 -4 Q9 -4 9 -1 Q9 2 12 2 Q15 2 15 -1 Q15 -4 12 -4 Z", hx("#fff2dc")); px(13, 0, hx("#d4bcc4")); px(13, -1, hx("#d4bcc4")); }
  let out = b; if (dir === "left") { out = new Buf(b.w, b.h); out.draw(b, 0, 0, true); }
  return (sprites[key] = out.outline(.9));
}

/* ---------- the cat and the dog ---------- */
const petCache = {};
/* on the map, f = 1: a blink and a flick of the tail */
function pet(kind, f = 0) {
  const key = kind + f; if (petCache[key]) return petCache[key];
  const b = new Buf(26, 26), at = (d, c, o, clip, line) => put(b, mask(b, d, o || {}), c, clip, line);
  if (kind === "holub") {
    const F = tones("#8a94b4"), m = at("M4 18 Q8 12 15 14 Q21 14 21 19 Q19 24 12 24 Q8 24 1 21 Z", F.c); at("M5 18 Q11 16 15 19 Q12 23 3 21 Z", F.s, {}, m); at("M6 20 L13 21", F.d, { w: 1 }, m); const y = f ? 3 : 0;
    at(`M15 ${17 + y} L15 ${11 + y} Q16 ${7 + y} 20 ${8 + y} Q23 ${10 + y} 21 ${17 + y} Z`, F.c); at(`M15 ${17 + y} L15 ${13 + y} L21 ${13 + y} L21 ${17 + y} Z`, hx("#4a9a7a")); at(`M16 ${16 + y} H21`, hx("#9a5ab0"), { w: 1 }); b.rect(22, 11 + y, 2, 1, hx("#f0a040")); b.set(20, 10 + y, INK); b.set(19, 10 + y, hx("#ff9a50"));
    for (const x of [11, 15]) b.rect(x, 24, 1, 2, hx("#e8606a")); return (petCache[key] = b.outline(.9));
  }
  if (kind === "kocka") {
    const F = tones("#9294ac"), m = at("M7 14 Q5 24 9 24 H18 Q21 23 18 14 Z", F.c); at("M14 14 Q17 20 14 25 H22 V13 Z", F.s, {}, m); at(f ? "M19 23 Q25 21 22 13" : "M19 23 Q25 22 24 15", F.c, { w: 2.4 }); at("M11 17 Q13 22 11 25 H15 Q16 20 14 16 Z", hx("#f0ecf6"), {}, m);
    const h = at("M4 9 L4 1 L8 4 H17 L21 1 L21 9 Q21 16 12.5 16 Q4 16 4 9 Z", F.c); at("M17 4 L21 1 V9 Q21 15 14 16 Q19 11 17 4 Z", F.s, {}, h); at("M9 4 V7 M12 4 V8 M15 4 V7", F.d, { w: 1 }, h); b.set(5, 4, hx("#f0a0b0")); b.set(20, 4, hx("#f0a0b0"));
    for (const x of [7, 15]) { if (f) b.rect(x, 11, 3, 1, INK); else { b.rect(x, 9, 3, 4, INK); b.rect(x, 10, 2, 2, hx("#f4d840")); b.set(x + 1, 9, WHITE); b.set(x + 1, 12, hx("#c89020")); } } b.rect(12, 12, 2, 1, hx("#f08a9a")); b.set(11, 13, F.d); b.set(14, 13, F.d);
  } else {
    const F = tones("#c0803f"), m = at("M6 14 Q3 25 7 25 H18 Q22 25 19 14 Z", F.c); at("M15 14 Q18 20 15 26 H23 V13 Z", F.s, {}, m); at(f ? "M19 21 Q24 18 23 12" : "M19 22 Q25 21 25 15", F.c, { w: 2.8 }); at("M9 16 Q12 25 16 16 Z", hx("#fff2dc"), {}, m); at("M6 14 Q12 18 19 14 L19 17 Q12 20 6 17 Z", hx("#d83a4a"));  b.rect(12, 18, 2, 2, hx("#ffd25a"));
    const h = at("M4 8 Q4 2 12.5 2 Q21 2 21 8 Q21 16 12.5 16 Q4 16 4 8 Z", F.c); at("M17 2 Q19 10 14 16 H23 V2 Z", F.s, {}, h); at("M12.5 2 L11 8 L8 13 Q12 17 17 13 L14 8 Z", hx("#fff2dc"), {}, h); const e = tones("#7a4426"); at("M5 3 Q0 5 2 13 Q5 14 6 8 Z", e.c); at("M20 3 Q25 5 23 13 Q20 14 19 8 Z", e.s);
    for (const x of [7, 15]) { if (f) b.rect(x, 9, 3, 1, INK); else { b.rect(x, 7, 3, 4, INK); b.set(x, 8, WHITE); b.set(x + 1, 10, hx("#9a5a30")); } } b.rect(11, 11, 4, 2, INK); b.set(11, 11, hx("#8a8098")); b.rect(12, 14, 2, 2, hx("#f07a80"));
  }
  return (petCache[key] = b.outline(.9));
}
function petBust(kind, mood) {
  const cat = kind === "kocka", F = tones(cat ? "#9294ac" : "#c0803f"), b = new Buf(96, 112), dy = 4;
  const at = (d, c, o = {}, clip, line) => put(b, mask(b, d, Object.assign({ dy }, o)), c, clip, line), both = (d, c, o = {}, clip, line) => { at(d, c, o, clip, line); at(d, c, Object.assign({ flip: 48 }, o), clip, line); };
  const cream = hx("#fff2e2"), body = at("M22 116 Q24 88 36 80 H60 Q72 88 74 116 Z", F.c, {}, null, F.d); at("M58 80 Q66 96 62 116 H78 V80 Z", F.s, {}, body); at("M38 82 Q48 122 58 82 Z", cream, {}, body);
  if (cat) { both("M20 44 L15 8 Q28 12 38 24 Z", F.c, {}, null, F.d); both("M22 32 L20 16 Q27 19 32 26 Z", hx("#f0a0b0")); }
  const h = at(cat ? "M48 20 Q74 20 79 46 Q81 74 60 80 Q48 83 36 80 Q15 74 17 46 Q22 20 48 20 Z" : "M48 14 Q72 14 76 42 Q78 66 64 76 Q56 86 48 86 Q40 86 32 76 Q18 66 20 42 Q24 14 48 14 Z", F.c, {}, null, F.d);
  at(cat ? "M64 20 Q76 50 54 82 H84 V20 Z" : "M62 12 Q74 46 56 86 H84 V12 Z", F.s, {}, h);
  if (cat) { at("M48 20 V34 M40 21 L41 32 M56 21 L55 32 M18 52 L27 54 M19 60 L27 60 M78 52 L69 54 M77 60 L69 60", F.d, { w: 2 }, h); both("M48 62 Q34 60 34 70 Q36 80 48 78 Z", cream, {}, h); }
  else { at("M48 12 L43 38 Q28 52 30 66 Q34 86 48 88 Q62 86 66 66 Q68 52 53 38 Z", cream, {}, h); at("M58 50 Q70 60 58 84 L70 80 V50 Z", hx("#e4c8c4"), {}, h); const e = tones("#7a4426"); at("M28 18 Q8 18 8 44 Q8 66 18 64 Q26 58 28 38 Z", e.c, {}, null, e.d); at("M68 18 Q88 18 88 44 Q88 66 78 64 Q70 58 68 38 Z", e.s, {}, null, e.d); at("M14 34 Q15 26 21 24", e.h, { w: 1.6 }); }
  eyes(b, mood === "happy" ? "shut" : "big", cat ? "#d8a820" : "#8a5426", dy + 2, false);
  if (cat) { at("M45 63 H51 L48 66 Z", hx("#f07a90"), {}, null, hx("#8c2338")); both("M48 67 Q46 72 41 70", INK, { w: 1.2 }); both("M31 66 L14 63 M31 69 L14 72", cream, { w: 1 }); }
  else { at("M40 60 Q48 56 56 60 Q55 68 48 69 Q41 68 40 60 Z", INK); at("M43 61 H47", hx("#a8a0c0"), { w: 1.4 }); both("M48 68 Q47 76 39 74", INK, { w: 1.3 }); at("M45 75 H52 V80 Q48 84 45 80 Z", hx("#f07a80"), {}, null, hx("#8c2338")); at("M32 84 Q48 96 64 84 L66 92 Q48 104 30 92 Z", hx("#d83a4a"), {}, null, hx("#5e1424")); at("M45 93 H52 V100 H45 Z", hx("#ffd25a"), {}, null, hx("#8a5426")); }
  if (mood === "hm") { at("M80 26 Q74 38 80 41 Q87 38 80 26 Z", hx("#9adcff"), {}, null, hx("#2f6ab0")); b.set(78, 40, WHITE); }
  b.outline(.9); return b;
}
/* anyone who can talk */
const pigeon = m => { const b = new Buf(96, 112), s = pet("holub", m === "hm" ? 1 : 0); for (let y = 0; y < s.h * 3; y++) for (let x = 0; x < s.w * 3; x++) { const X = x / 3 | 0, Y = y / 3 | 0; if (s.has(X, Y)) b.set(x + 8, y + 32, s.get(X, Y)); } return b; };
const extra = { holub: pigeon, kocka: m => petBust("kocka", m), pes: m => petBust("pes", m) };
const hero = () => S.names && S.names.hg === "f" ? "hrdinka" : "hero";
CAST.babicka0 = Object.assign({}, CAST.babicka, { glasses: 0 }); HAIR.babicka0 = HAIR.babicka; // before Christmas Eve is over
const who = id => id === "hero" ? hero() : id === "klara" ? (S.names.pg === "m" ? "petr" : "klara") : id === "babicka" && !S.flags.ste_done ? "babicka0" : id;
const has = id => !!(CAST[id] || extra[id]);
const face = (id, mood = "ok") => { id = who(id); return CAST[id] ? bust(id, mood) : (memo[id + mood] || (memo[id + mood] = extra[id](mood))); };
const body = (id, dir, step) => sprite(who(id), dir, step);
return { CAST, face, body, pet, has, extra, mask, put, tones, grid, eyes };
})();
