/* Vzpomínky – monsters from Czech folklore, crystals and battle scenes. Our own designs, painted in code. */
"use strict";
const MONART = (() => {
const { Buf, RAMP, INK, R, mix, hx, vn, tone, tree, pine } = A16, { mask, put, eyes } = ANI;
const BW = 240, BH = 184, WHITE = [255, 255, 255];
/* a path shaded as if it were round: light from the top left, r = how soft the edge is */
function vol(b, d, ramp, o = {}) {
  const m = mask(b, d, o), W = b.w, H = b.h, r = o.r || 5; let f = Float32Array.from(m), g = new Float32Array(W * H);
  if (o.clip) for (let i = 0; i < m.length; i++) if (!o.clip[i]) m[i] = 0;
  for (let k = 0; k < 2; k++) { // two box blurs give a height map
    for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x < W; x++) { if (x + r < W) s += f[y * W + x + r]; if (x - r - 1 >= 0) s -= f[y * W + x - r - 1]; if (x >= 0) g[y * W + x] = s / (2 * r + 1); } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y < H; y++) { if (y + r < H) s += g[(y + r) * W + x]; if (y - r - 1 >= 0) s -= g[(y - r - 1) * W + x]; if (y >= 0) f[y * W + x] = s / (2 * r + 1); } }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!m[i]) continue;
    const gx = (f[i + 1] || 0) - (f[i - 1] || 0), gy = (f[i + W] || 0) - (f[i - W] || 0); let v = (o.v || .56) + (gx * .8 + gy * 1.1) * r * .42;
    if (o.n) v += (vn(x, y * (o.ny || 1), o.ns || 4, o.seed || 3) - .5) * o.n; b.set(x, y, tone(ramp, Math.max(.02, v), x, y, o.d == null ? .35 : o.d)); }
  if (o.line) rim(b, m, o.line);
  return m;
}
const rim = (b, m, c) => { const W = b.w; for (let y = 0; y < b.h; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (m[i] && (!m[i - 1] || !m[i + 1] || !m[i - W] || !m[i + W])) b.set(x, y, c); } };
const line = (b, d, c, w = 1.2, clip) => put(b, mask(b, d, { w }), c, clip);
const SKIN = R("#5a2a3c #9a5648 #cc8a68 #ecb48a #fcd8ae #fff0d0"), MOSS = R("#14302c #24503a #3c743c #5f9a44 #90bf52 #c6dc78"), GREY = R("#564e6c #827c98 #aeaac0 #d2d0de #ecebf4 #ffffff"), COLD = R("#0e4a5a #17748a #2aa8a4 #58d6be #a2f4dc #ecfff8"), GOLD = R("#7a4420 #b87820 #e8a832 #ffd25a #ffeea0");

/* ---------- big, for battles ---------- */
const BIG = {};
BIG.skritek = f => { // little house goblin: mossy hood, big nose, grey beard, wooden spoon
  const b = new Buf(104, 112), k = f;
  vol(b, "M34 92 L48 92 L48 106 L26 107 Q26 99 34 99 Z", RAMP.bark, { line: INK, r: 3 }); vol(b, "M56 92 L70 92 L70 99 Q79 100 78 107 L56 106 Z", RAMP.bark, { line: INK, r: 3 });
  vol(b, `M30 62 Q22 78 26 96 L78 96 Q82 78 74 62 Z`, RAMP.brown, { n: .2, line: INK, r: 6 }); b.rect(27, 84, 50, 5, (i, j) => RAMP.bark[j < 1 ? 4 : j > 3 ? 1 : 2]); b.rect(48, 82, 9, 9, (i, j) => i < 2 || j < 2 || i > 6 || j > 6 ? GOLD[3 - (i > 6 || j > 6 ? 2 : 0)] : RAMP.bark[1]);
  vol(b, "M30 64 Q16 70 15 84 Q16 90 22 89 Q28 82 34 78 Z", RAMP.brown, { line: INK, r: 4 }); vol(b, "M13 84 Q12 95 20 95 Q27 94 25 85 Z", SKIN, { line: SKIN[0], r: 3 });
  vol(b, "M27 40 Q14 34 8 42 Q14 53 28 53 Z", SKIN, { line: SKIN[0], r: 3 }); vol(b, "M77 40 Q90 34 96 42 Q90 53 76 53 Z", SKIN, { line: SKIN[0], r: 3, v: .42 });
  vol(b, "M26 36 Q26 66 52 68 Q78 66 78 36 Z", SKIN, { line: SKIN[0], r: 6 });
  const bd = vol(b, "M28 50 Q34 60 42 56 Q52 53 62 56 Q70 60 76 50 Q82 70 70 82 L64 80 L60 92 L53 85 L47 95 L42 83 L35 86 Q22 70 28 50 Z", GREY, { line: GREY[0], r: 6 }); line(b, "M38 66 L41 80 M48 68 L48 84 M58 67 L56 82 M67 64 L64 76 M32 62 L34 74", GREY[1], 1.2, bd); line(b, "M42 62 L44 74 M53 64 L53 78 M34 58 L36 66", GREY[5], 1.2, bd);
  const mo = put(b, mask(b, "M43 59 Q52 57 61 59 Q60 68 52 68 Q44 68 43 59 Z"), hx("#5e1428"), null, INK); b.rect(47, 60, 3, 3, hx("#fff2dc")); b.rect(55, 60, 3, 4, hx("#fff2dc")); put(b, mask(b, "M46 66 Q52 62 58 66 L56 68 H48 Z"), hx("#e8606a"), mo);
  const eye = (x, s) => { b.ball(x, 42, 5.6, 5.4, R("#b8a8b8 #f0e4d8 #fffaf0 #ffffff")); b.rect(x - 2 + s, 40, 4, 5, INK); b.rect(x - 1 + s, 43, 2, 2, hx("#5aa83a")); b.rect(x - 2 + s, 40, 2, 2, WHITE); }; eye(40, 1); eye(65, -1); line(b, "M32 33 L46 39 M73 33 L59 39", INK, 3.4); line(b, "M32 32 L45 37 M73 32 L60 37", GREY[3], 1.6);
  vol(b, "M52 40 Q44 44 43 51 Q44 58 52 58 Q61 58 62 51 Q60 44 52 40 Z", R("#6a2438 #b04a48 #e07a5e #f49a78 #ffc6a0"), { line: hx("#6a2438"), r: 4 }); b.rect(47, 48, 3, 2, hx("#ffe8d4"));
  const hd = vol(b, `M20 40 Q22 18 46 12 Q62 2 ${88 - k} ${10 + k} Q74 12 74 20 Q84 28 84 40 Q52 28 20 40 Z`, MOSS, { n: .4, ns: 3, line: hx("#14302c"), r: 6 }); line(b, "M20 40 Q52 28 84 40", MOSS[4], 3, null); line(b, "M20 42 Q52 31 84 42", MOSS[0], 1); for (let i = 0; i < 26; i++) { const x = 24 + hash(i, 1) * 52 | 0, y = 14 + hash(i, 2) * 20 | 0; if (hd[y * b.w + x]) { b.set(x, y, MOSS[5]); b.set(x + 1, y + 1, MOSS[1]); } }
  for (const [x, y, r] of [[34, 20, 4], [28, 27, 2.6]]) { b.rect(x - 1, y, 2, 4, hx("#fff2dc")); b.ball(x, y - 1, r, r * .7, RAMP.red); b.set(x - 1, y - 2, WHITE); b.set(x + 1, y - 1, WHITE); }
  b.ball(89 - k, 14 + k, 4.4, 4.4, GOLD); b.rect(87 - k, 15 + k, 5, 1, INK); b.rect(89 - k, 16 + k, 1, 2, INK);
  const s = -2 * f; line(b, `M84 ${98 + s} L84 ${48 + s}`, INK, 6); line(b, `M84 ${98 + s} L84 ${48 + s}`, RAMP.wood[3], 3.6); line(b, `M83 ${97 + s} L83 ${50 + s}`, RAMP.wood[5], 1); vol(b, `M84 ${24 + s} Q74 ${26 + s} 74 ${38 + s} Q76 ${50 + s} 84 ${51 + s} Q93 ${50 + s} 95 ${38 + s} Q94 ${26 + s} 84 ${24 + s} Z`, RAMP.wood, { line: INK, r: 4 }); vol(b, `M84 ${29 + s} Q78 ${31 + s} 78 ${38 + s} Q80 ${45 + s} 84 ${46 + s} Q90 ${45 + s} 91 ${38 + s} Q90 ${30 + s} 84 ${29 + s} Z`, RAMP.wood.slice(0, 4), { r: 3 });
  vol(b, `M72 64 Q88 66 91 ${80 + s} L80 ${84 + s} Q76 76 70 78 Z`, RAMP.brown, { line: INK, r: 4 }); vol(b, `M78 ${76 + s} Q75 ${86 + s} 84 ${87 + s} Q93 ${86 + s} 91 ${76 + s} Z`, SKIN, { line: SKIN[0], r: 3 });
  return b.outline(.85);
};
/* a tongue of cold flame, used by the wisps */
const flame = (b, cx, base, h, w, f, ramp, a = 1) => { for (let y = 0; y < h; y++) { const k = y / h, wd = w * Math.pow(Math.sin(Math.min(1, (1 - k) * 1.25 + .08) * 1.6), 1.2) * (1 - k * .45) * Math.min(1, Math.sqrt(k * 5 + .04)), sway = Math.sin(k * 5 + f * 2.1) * k * k * w * .5; for (let x = -Math.ceil(wd); x <= wd; x++) { const e = 1 - Math.abs(x) / (wd + .6); b.set(cx + x + sway, base - y, tone(ramp, .16 + e * .62 + (1 - k) * .18 + (vn(x + 40, y * .6 + f * 9, 5, 6) - .5) * .3, x + 60 | 0, y, .35), a); } } };
BIG.bludicka = f => { // will-o'-the-wisp: a cold flame with a sweet face, drifting over the bog
  const b = new Buf(104, 118), dy = f ? -2 : 0;
  flame(b, 34, 84 + dy, 46, 11, f + 1, COLD); flame(b, 70, 86 + dy, 42, 11, f + 2, COLD); flame(b, 52, 84 + dy, 80, 27, f, COLD);
  vol(b, `M52 ${36 + dy} Q80 ${36 + dy} 80 ${64 + dy} Q80 ${92 + dy} 52 ${93 + dy} Q24 ${92 + dy} 24 ${64 + dy} Q24 ${36 + dy} 52 ${36 + dy} Z`, COLD, { r: 9, v: .7, d: .3 });
  vol(b, `M36 ${88 + dy} Q34 ${104 + dy} ${44 + f * 3} ${113 + dy} Q46 ${104 + dy} 52 ${104 + dy} Q60 ${104 + dy} ${62 - f * 3} ${109 + dy} Q70 ${100 + dy} 68 ${88 + dy} Z`, COLD, { r: 4 });
  const fc = vol(b, `M52 ${46 + dy} Q73 ${46 + dy} 73 ${66 + dy} Q71 ${85 + dy} 52 ${86 + dy} Q33 ${85 + dy} 31 ${66 + dy} Q31 ${46 + dy} 52 ${46 + dy} Z`, R("#58d6be #a2f4dc #d8fff0 #f4fffa #ffffff"), { r: 5, v: .8 });
  vol(b, `M30 ${64 + dy} Q28 ${40 + dy} 52 ${38 + dy} Q76 ${40 + dy} 74 ${64 + dy} Q70 ${52 + dy} 62 ${50 + dy} Q60 ${58 + dy} 54 ${60 + dy} Q56 ${54 + dy} 53 ${50 + dy} Q46 ${60 + dy} 38 ${61 + dy} Q42 ${56 + dy} 41 ${52 + dy} Q33 ${54 + dy} 30 ${64 + dy} Z`, COLD, { r: 4, line: COLD[1] });
  const e = new Buf(96, 112); eyes(e, "big", "#17a0a8", 0, true); b.draw(e, 4, 14 + dy); b.rect(35, 74 + dy, 6, 2, hx("#f4b0d0")); b.rect(64, 74 + dy, 6, 2, hx("#f4b0d0"));
  line(b, `M48 ${77 + dy} Q52 ${81 + dy} 57 ${77 + dy}`, INK, 1.3); b.set(55, 79 + dy, WHITE);
  for (const [x, y, r] of [[12, 40, 2], [92, 52, 2.4], [16, 88, 1.6], [90, 24, 1.6], [84, 98, 2]]) b.ball(x, y + (f ? -3 : 0), r, r, COLD.slice(3)); return b.outline(.62);
};
BIG.hejkal = f => hejkal(f);
BIG.kralovna = f => { // Queen of the Wisps: a pale lady in a gown of cold flame, a crown of small flames and a lantern
  const b = new Buf(120, 134), D = f ? 1 : 0, N = R("#0c1e3c #143a5c #1c6480 #2a98a0 #58d0be #a8f4dc");
  for (const [x, h, w, k] of [[24, 40, 9, 1], [90, 36, 9, 2], [34, 56, 11, 3], [80, 52, 11, 4]]) flame(b, x, 128, h, w, f + k, N);
  vol(b, "M57 38 Q28 40 30 74 Q24 92 32 108 Q40 100 40 84 L74 84 Q76 102 84 106 Q90 90 84 72 Q86 40 57 38 Z", COLD, { r: 5, line: COLD[0], n: .3, ns: 5, ny: .4 }); // long hair of flame
  const g = vol(b, "M48 74 Q44 88 32 108 Q22 122 16 130 Q28 126 32 131 Q38 125 44 132 Q50 126 57 133 Q64 126 70 132 Q76 125 82 131 Q88 126 100 130 Q88 118 80 104 Q70 88 67 74 Z", N, { r: 7, n: .4, ns: 6, ny: .35, line: N[0] }); for (const [x, y, q] of [[38, 112, 1], [48, 98, 0], [58, 108, -1], [68, 100, 0], [78, 114, 1], [57, 88, 0]]) line(b, `M${x} ${y} Q${x + 3 * q + D} ${y + 9} ${x + q * 5} ${y + 18}`, N[5], 1.4, g);
  vol(b, "M46 62 Q42 74 48 82 L68 82 Q73 74 69 62 Z", N, { r: 4, line: N[0], v: .66 }); b.rect(48, 80, 20, 3, (i, j) => GOLD[4 - j - (i > 13)]); put(b, mask(b, "M52 60 L57 72 L63 60 Z"), hx("#f4eef8")); b.ball(57.5, 73, 2.4, 2.6, COLD.slice(2));
  vol(b, "M47 63 Q38 72 36 86 L42 88 Q46 78 51 74 Z", N, { r: 3, line: N[0] }); vol(b, "M35 84 Q32 93 38 94 Q43 93 42 86 Z", R("#a898c8 #d8cce8 #f8f2fc"), { r: 2, line: hx("#5a4a80") });
  vol(b, "M68 63 Q82 66 92 74 L89 80 Q76 76 65 75 Z", N, { r: 3, line: N[0] }); 
  put(b, mask(b, "M53 54 H62 V64 Q57 67 53 64 Z"), hx("#d8cce8"), null, hx("#5a4a80"));
  const fc = put(b, mask(b, "M41 32 Q41 50 49 56 Q57 61 66 56 Q74 50 74 32 Q57 18 41 32 Z"), hx("#f8f2fc"), null, hx("#5a4a80")); put(b, mask(b, "M70 32 Q70 50 59 60 L76 54 V32 Z"), hx("#cfc0e4"), fc);
  vol(b, "M40 46 Q36 26 57 22 Q80 24 75 46 Q74 38 68 35 Q62 34 57 29 Q52 36 46 36 Q41 38 40 46 Z", COLD, { r: 3, line: COLD[0], v: .62 });
  const eye = (x, m) => { const G = ["LL.....", "LLLLL..", ".LDDwLL", "..DGwL.", "..GGw..", "...l..."]; G.forEach((r, y) => [...r].forEach((c, i) => { const q = { L: INK, D: hx("#0e5a6a"), G: hx("#28c0a8"), w: WHITE, l: hx("#8a70a8") }[c]; if (q) b.set(x + (m ? 6 - i : i), 40 + y, q); })); }; eye(45, false); eye(63, true); b.rect(55, 52, 5, 1, hx("#9a3060")); b.set(56, 53, hx("#d06a90")); b.set(57, 53, hx("#d06a90"));
  b.rect(42, 21, 31, 4, (i, j) => GOLD[Math.max(0, 4 - j - (i > 21))]); for (let i = 0; i < 5; i++) { const x = 44 + i * 7, h = i === 2 ? 17 : i % 2 ? 12 : 10; put(b, mask(b, `M${x - 3} 22 L${x} ${17 - i % 2} L${x + 3} 22 Z`), GOLD[3]); flame(b, x, 19, h, 3.2, f + i, R("#58d6be #a2f4dc #ecfff8 #ffffff")); } b.ball(57, 23, 2, 2, R("#a82a5c #f07ab0 #ffd0e8"));
  line(b, "M94 34 V130", INK, 4.4); line(b, "M94 34 V130", RAMP.bark[3], 2.4); line(b, "M94 35 Q106 30 107 42", INK, 4); line(b, "M94 35 Q106 30 107 42", RAMP.bark[4], 2); vol(b, "M89 71 Q87 81 94 82 Q100 81 98 71 Z", R("#a898c8 #d8cce8 #f8f2fc"), { r: 2, line: hx("#5a4a80") });
  const ly = 44 + D; b.rect(99, ly, 16, 3, i => RAMP.iron[4 - (i >> 2)]); b.rect(100, ly + 3, 14, 18, (i, j) => i % 6 === 0 || i === 13 ? RAMP.iron[2] : tone(R("#1f8a6a #58d6a0 #c0ffd0 #ffffff"), 1 - Math.hypot(i - 6.5, j - 9) / 11, i, j)); b.rect(99, ly + 21, 16, 3, i => RAMP.iron[3 - (i >> 3)]);
  for (const [x, y, r] of [[14, 60, 2.4], [22, 32, 1.8], [108, 90, 2], [84, 14, 1.6], [10, 98, 1.6]]) b.ball(x, y - D * 3, r, r, COLD.slice(3)); return b.outline(.78);
};
BIG.panak = f => { // straw training dummy with a sack head
  const b = new Buf(112, 116), W = RAMP.wood, st = RAMP.straw, s = f ? 1 : 0;
  b.post(52, 40, 8, 72, W, { n: .3 }); vol(b, "M42 106 Q56 100 70 106 L76 114 H36 Z", RAMP.dirt, { r: 3, n: .4, line: RAMP.dirt[0] }); b.rect(8, 50, 96, 7, (i, j) => W[j < 2 ? 5 : j > 5 ? 1 : 3 - (i > 70)]); b.rect(8, 57, 96, 1, W[0]);
  for (const [x, d] of [[10, -1], [102, 1]]) for (let i = 0; i < 26; i++) { const a = (hash(i, 3) - .5) * 1.7, l = 9 + hash(i, 4) * 8; for (let k = 0; k < l; k++) b.set(x + d * k * Math.cos(a) * .8, 53 + Math.sin(a) * k + k * k * .03 + s * k * .1, st[Math.min(5, 1 + (hash(i, 5) * 4 | 0) + (k < 2 ? -1 : 1))]); } for (const x of [12, 95]) b.rect(x, 48, 5, 11, (i, j) => RAMP.dirt[j % 3 ? 4 - (i >> 1) : 1]);
  const m = vol(b, "M34 48 Q26 68 32 90 Q42 98 56 98 Q70 98 80 90 Q86 68 78 48 Q56 40 34 48 Z", st, { r: 8, n: .55, ns: 3, ny: .35, line: st[0] }); for (let i = 0; i < 60; i++) { const x = 32 + hash(i, 1) * 48 | 0, y = 48 + hash(i, 2) * 42 | 0; line2(b, x, y, 5, hash(i, 3) > .5 ? st[5] : st[1], m); } for (let i = 0; i < 30; i++) { const x = 34 + i * 1.5; for (let k = 0; k < 5 + hash(i, 9) * 7; k++) b.set(x + (x - 56) * k * .012, 93 + k, st[1 + (hash(i, 8) * 4 | 0)]); }
  b.rect(30, 84, 52, 4, (i, j) => RAMP.dirt[(i + j) % 4 ? 3 : 1]); for (const [r, c] of [[15, "#fff2dc"], [11.5, "#d8443c"], [7.5, "#fff2dc"], [3.6, "#d8443c"]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) b.set(56 + x, 67 + y, mix(hx(c), INK, x + y > r * .8 ? .22 : 0));
  const hd = vol(b, "M56 8 Q36 8 35 26 Q35 44 56 45 Q78 44 77 26 Q76 8 56 8 Z", R("#6a5038 #967650 #c0a070 #dcc294 #f0deb4 #fff4d8"), { r: 6, n: .16, line: hx("#5a4030") }); line(b, "M66 10 L70 20 M64 14 L69 13 M66 18 L71 17", hx("#7a5a3c"), 1, hd); vol(b, "M42 12 L38 3 L49 7 L53 0 L59 7 L68 2 L69 12 Q56 6 42 12 Z", st, { r: 3, line: st[0] }); b.rect(42, 42, 28, 4, (i, j) => RAMP.red[j < 1 ? 4 : j > 2 ? 1 : 3]);
  for (const x of [46, 66]) { line(b, `M${x - 4} 22 L${x + 4} 30 M${x + 4} 22 L${x - 4} 30`, INK, 2.2); } line(b, "M44 36 Q56 41 68 36", INK, 1.4); for (const x of [48, 53, 58, 63]) line(b, `M${x} 35 V40`, INK, 1); b.rect(39, 31, 6, 2, hx("#e88a78")); b.rect(68, 31, 6, 2, hx("#e88a78"));
  return b.outline(.85);
};
/* ---------- chapter 2: the town park ---------- */
const DUST = R("#4a2a2c #7a4a38 #a8704a #cc9a64 #e8c48c #fbe8c0"), WIND = R("#3a4a8a #5a78b8 #86aadc #b4d2f0 #dcecfb #ffffff"), CROW = R("#10101e #1e2036 #323654 #505a80 #8090b4 #c0d0e8");
BIG.rarasek = f => { // a whirling dust imp, always asking something
  const b = new Buf(104, 116), k = f ? 2 : -2;
  for (let y = 58; y < 112; y++) { const q = (y - 58) / 54, w = 27 * (1 - q) + 5 + Math.sin(y * .5 + f * 2) * 2.4, X = 52 + Math.sin(q * 5 + f * 1.6) * 7 * q; for (let x = -w; x <= w; x++) { const v = .62 - x / w * .3 + Math.sin(y * .62 + x * .12 + f * 2) * .26 + (hash((x + 60) | 0, y, f) - .5) * .2; b.set(X + x, y, tone(DUST, v, x + 60 | 0, y, .3)); } }
  for (const [x, y, w] of [[22, 74, 13], [84, 82, 12], [30, 96, 9], [76, 102, 8]]) line(b, `M${x - w} ${y + k} Q${x} ${y - 5} ${x + w} ${y - k}`, DUST[4], 2);
  vol(b, `M26 62 Q12 ${58 + k} 8 ${46 + k} L14 ${43 + k} Q20 54 32 54 Z`, DUST, { r: 3, line: DUST[0] }); vol(b, `M78 62 Q92 ${58 - k} 95 ${44 - k} L89 ${42 - k} Q84 54 72 54 Z`, DUST, { r: 3, line: DUST[0] });
  vol(b, "M34 22 Q26 12 28 2 Q36 6 42 16 Z", R("#5a3a2c #9a6a44 #d8b078 #fff0cc"), { r: 2, line: INK }); vol(b, "M70 22 Q78 12 76 2 Q68 6 62 16 Z", R("#5a3a2c #9a6a44 #d8b078 #fff0cc"), { r: 2, line: INK, v: .4 });
  vol(b, "M52 12 Q80 12 82 40 Q80 68 52 69 Q24 68 22 40 Q24 12 52 12 Z", R("#5a1c24 #94302e #c84c38 #e87850 #f8a878 #ffd4a8"), { r: 8, line: hx("#4a141e") });
  vol(b, "M22 36 Q12 28 8 34 Q12 46 23 46 Z", R("#94302e #c84c38 #f8a878"), { r: 2, line: hx("#4a141e") }); vol(b, "M82 36 Q92 28 96 34 Q92 46 81 46 Z", R("#94302e #c84c38 #e87850"), { r: 2, line: hx("#4a141e") });
  vol(b, "M36 18 L40 4 L46 13 L52 1 L58 13 L65 5 L68 18 Q52 11 36 18 Z", DUST, { r: 2, line: DUST[0] });
  for (const [x, s] of [[40, 1], [64, -1]]) { b.ball(x, 38, 8, 8.6, R("#e8d8c8 #fff8e8 #ffffff")); b.ball(x + s, 39 + (f ? 1 : 0), 4, 4.6, R("#1c5a2a #3a9a3a #8ae05a")); b.rect(x + s - 1, 37 + (f ? 1 : 0), 3, 5, INK); b.rect(x + s - 2, 36 + (f ? 1 : 0), 2, 2, WHITE); } line(b, "M31 28 Q38 23 46 29 M73 24 Q66 20 58 27", INK, 2.6);
  const mo = put(b, mask(b, "M36 51 Q52 58 68 51 Q66 65 52 65 Q38 65 36 51 Z"), hx("#4a0e20"), null, INK); put(b, mask(b, "M38 52 L42 58 L45 54 Z M66 52 L62 58 L59 54 Z"), WHITE, mo); put(b, mask(b, "M44 63 Q52 57 60 63 Z"), hx("#e8606a"), mo); b.rect(51, 47, 3, 2, hx("#94302e"));
  const q = (x, y, c) => { for (const [i, j] of [[1, 0], [2, 0], [3, 0], [0, 1], [4, 1], [4, 2], [3, 3], [2, 4], [2, 5], [2, 7]]) b.rect(x + i * 2, y + j * 2, 2, 2, c); }; q(3, 14 + k, hx("#ffe27a")); q(90, 16 - k, hx("#ffc83a")); return b.outline(.85);
};
BIG.meluzina = f => { // the wind that wails in chimneys: hair and gown of moving air
  const b = new Buf(124, 120), k = f ? 2 : 0;
  for (const [x, y, l, h] of [[2, 26, 46, 6], [0, 46, 52, 8], [6, 66, 48, 7], [14, 84, 42, 6], [26, 100, 36, 5], [18, 12, 38, 5]]) vol(b, `M${x + 62} ${y - h + 2} Q${x + 30} ${y - h - 4 + k} ${x} ${y + 3 - k} Q${x + 26} ${y + h - 2 + k} ${x + l + 18} ${y + h + 4} Z`, WIND, { r: 4, v: .62, d: .25 });
  vol(b, `M56 66 Q44 84 46 100 Q42 112 24 ${114 + k} Q48 122 62 112 Q76 104 86 ${112 - k} Q92 104 86 94 Q90 78 80 66 Z`, WIND, { r: 6, n: .3, ns: 7, ny: .4, line: WIND[1] }); line(b, "M58 78 Q54 94 56 108 M70 76 Q72 92 66 106 M80 80 Q84 92 80 104", WIND[5], 1.4);
  vol(b, `M80 72 Q98 74 108 ${62 - k} L113 ${67 - k} Q102 86 82 84 Z`, WIND, { r: 3, line: WIND[0], v: .66 }); vol(b, `M58 72 Q46 74 40 ${88 + k} L46 ${91 + k} Q54 82 62 82 Z`, WIND, { r: 3, line: WIND[0], v: .5 });
  const fc = vol(b, "M50 40 Q48 62 60 70 Q69 76 78 70 Q92 62 90 40 Q86 20 70 20 Q54 20 50 40 Z", R("#8a9ad0 #c0ccec #e4ecfa #f8fbff #ffffff"), { r: 6, v: .74, line: WIND[0] });
  vol(b, `M48 48 Q38 22 58 13 Q78 5 91 18 Q98 28 92 46 Q88 34 80 30 Q80 36 74 40 Q75 33 70 29 Q62 40 53 41 Q50 44 48 48 Z`, WIND, { r: 4, line: WIND[0] }); line(b, "M54 34 Q62 28 66 16 M70 28 Q74 20 74 11 M82 30 Q84 22 82 14", WIND[1], 1.2);
  for (const x of [57, 76]) { line(b, `M${x - 1} 48 Q${x + 4} 53 ${x + 9} 48`, INK, 2); b.rect(x + 2, 52, 1, 2, INK); b.rect(x + 6, 52, 1, 2, INK); } b.rect(59, 57, 5, 2, hx("#c0a0e0")); b.rect(77, 57, 5, 2, hx("#c0a0e0")); b.ball(85, 58 + k * 2, 2, 2.8, R("#5a9ae0 #a8dcff #ffffff"));
  b.ball(70, 63, 4.2, 5 + f, R("#1c2050 #2a3070")); line(b, "M54 42 L62 45 M86 42 L79 45", WIND[1], 1.6);
  for (const [x, y] of [[104, 34], [112, 50], [100, 92], [16, 98]]) line(b, `M${x - 5} ${y + k} Q${x} ${y - 5 + k} ${x + 4} ${y + k} Q${x + 2} ${y + 4 + k} ${x} ${y + 1 + k}`, WIND[4], 1.6); return b.outline(.68);
};
BIG.plivnik = f => { // a drenched black hen that carries off yesterdays: gold watch round its neck
  const b = new Buf(112, 114), k = f ? 2 : 0;
  for (const [a, h] of [["M80 70 Q104 58 98 26 Q88 34 84 48 Q86 26 74 18 Q70 40 68 58 Z", 0]]) { const m = vol(b, a, CROW, { r: 4, line: INK }); line(b, "M92 36 Q92 52 80 64 M76 28 Q80 44 74 58", CROW[4], 1.4, m); } b.ball(97, 26, 3, 3, R("#e05a20 #ffb040 #fff2a0")); b.ball(74, 18, 2.4, 2.4, R("#e05a20 #ffb040 #fff2a0"));
  for (const x of [44, 62]) { line(b, `M${x} 94 V108`, hx("#a85a20"), 4); line(b, `M${x} 94 V108`, hx("#f0a040"), 2); line(b, `M${x - 8} 111 L${x} 107 L${x + 7} 111 M${x} 107 V112`, hx("#f0a040"), 2.4); }
  const bd = vol(b, "M30 58 Q22 78 34 92 Q52 102 74 94 Q92 84 86 64 Q76 52 58 54 Q42 48 30 58 Z", CROW, { r: 8, n: .34, ns: 4, ny: .5, line: INK }); vol(b, `M50 64 Q68 58 84 ${70 - k} Q82 ${82 - k} 72 ${84 - k} L74 ${90 - k} L64 86 L62 91 L55 83 Q48 76 50 64 Z`, CROW, { r: 4, line: INK, v: .62 }); line(b, `M58 70 L66 82 M66 68 L74 ${80 - k}`, CROW[0], 1.4, bd);
  vol(b, `M28 62 Q22 38 ${28 - k} 24 Q38 10 54 18 Q64 28 58 48 Q58 58 50 66 Z`, CROW, { r: 6, n: .3, ns: 3, line: INK });
  vol(b, `M34 18 Q28 6 36 5 Q40 -1 45 6 Q52 1 53 10 Q60 10 55 20 Q44 13 34 18 Z`, RAMP.red, { r: 3, line: hx("#4a141e") }); vol(b, `M26 42 Q21 54 28 57 Q35 54 33 42 Z`, RAMP.red, { r: 2, line: hx("#4a141e") });
  put(b, mask(b, f ? "M30 30 L8 35 L30 37 Z M29 39 L13 42 L30 44 Z" : "M30 30 L8 37 L30 42 Z"), hx("#f0a840"), null, hx("#7a3a18")); line(b, "M28 32 L16 35", hx("#ffe09a"), 1.4);
  b.ball(40, 29, 7, 7.4, R("#e8d8b0 #fff6d8 #ffffff")); b.rect(36 + (f ? 1 : 0), 27, 4, 5, INK); b.rect(36 + (f ? 1 : 0), 27, 2, 2, WHITE); line(b, "M32 20 L46 25", INK, 3);
  line(b, "M30 62 Q42 74 56 62", GOLD[3], 1.8); b.ball(42, 76, 8, 8, GOLD); b.ball(42, 76, 5.8, 5.8, R("#e8dcc8 #fff8e8 #ffffff")); b.rect(42, 72, 1, 5, INK); b.rect(42, 76, 4, 1, INK); b.rect(40, 66, 4, 3, GOLD[2]);
  for (const [x, y] of [[24, 84], [90, 92], [68, 104], [20, 64]]) { b.rect(x, y + k * 2, 2, 4, hx("#6ab8f0")); b.set(x, y + k * 2, WHITE); } return b.outline(.85);
};
const line2 = (b, x, y, n, c, m) => { for (let k = 0; k < n; k++) if (m[(y + k) * b.w + x]) b.set(x, y + k, c); };

/* ---------- small, for the map ---------- */
const SMALL = {
  skritek(b, f) { vol(b, "M8 18 Q6 27 9 28 H19 Q22 27 20 18 Z", RAMP.brown, { r: 3 }); b.rect(8, 28 - f, 5, 2, RAMP.bark[3]); b.rect(15, 27 + f, 5, 2, RAMP.bark[2]); vol(b, "M4 13 L8 12 V17 Z M24 13 L20 12 V17 Z M7 10 Q7 20 14 20 Q21 20 21 10 Z", SKIN, { r: 3 }); vol(b, "M8 15 Q14 17 20 15 Q22 22 16 25 L14 23 L11 25 Q6 21 8 15 Z", GREY, { r: 3 }); b.rect(9, 12, 2, 3, INK); b.rect(17, 12, 2, 3, INK); b.set(9, 12, WHITE); b.set(17, 12, WHITE); b.ball(14, 15, 2.2, 2, R("#b04a48 #e07a5e #ffc6a0")); vol(b, "M5 12 Q6 4 13 3 Q18 0 25 3 Q21 5 21 7 Q23 9 23 12 Q14 8 5 12 Z", MOSS, { r: 3, n: .3 }); b.ball(25, 4 + f, 1.4, 1.4, GOLD); },
  bludicka(b, f) { flame(b, 14, 23, 24, 8, f, COLD); vol(b, "M14 9 Q23 9 23 18 Q22 26 14 26 Q6 26 5 18 Q5 9 14 9 Z", COLD, { r: 3, v: .7 }); vol(b, "M14 13 Q20 13 20 19 Q19 24 14 24 Q9 24 8 19 Q8 13 14 13 Z", R("#a2f4dc #ecfff8 #ffffff"), { r: 2, v: .8 }); for (const x of [10, 16]) { b.rect(x, 16, 2, 4, INK); b.set(x, 16, WHITE); b.set(x + 1, 19, hx("#28c0a8")); } b.rect(13, 21, 2, 1, INK); flame(b, 12, 30, 4, 2, f, COLD); },
  hejkal(b, f) { for (const d of ["M9 7 L5 1 M7 4 L3 4", "M19 7 L23 1 M21 4 L25 4"]) line(b, d, RAMP.bark[3], 1.6); b.set(4, 0, RAMP.leaf[4]); b.set(24, 0, RAMP.leaf[4]); vol(b, "M14 4 Q23 4 24 13 Q27 20 25 28 Q14 31 3 28 Q1 20 4 13 Q5 4 14 4 Z", RAMP.fur, { r: 4, n: .55, ns: 2, ny: .5 }); b.ball(14, 13, 6.4, 5, R("#0a0c18 #101a22 #182a2a")); for (const x of [10, 16]) { b.rect(x, 11, 3, 3 - f, hx("#ffe25a")); b.set(x + 1, 12, INK); } b.rect(12, 16, 4, 2, hx("#a83848")); for (const x of [6, 9, 18, 21]) b.rect(x, 28, 1, 2, RAMP.white[4]); },
  rarasek(b, f) { for (let y = 18; y < 32; y++) { const q = (y - 18) / 14, w = 7 * (1 - q) + 1.5; for (let x = -w; x <= w; x++) b.set(14 + x + Math.sin(q * 5 + f * 2) * 2, y, tone(DUST, .6 - x / w * .3 + Math.sin(y * 1.3 + f * 3) * .28, x + 20 | 0, y, .2)); } vol(b, "M8 6 L6 0 L11 3 Z M20 6 L22 0 L17 3 Z", R("#9a6a44 #fff0cc"), { r: 1 }); vol(b, "M14 3 Q23 3 23 12 Q22 21 14 21 Q6 21 5 12 Q5 3 14 3 Z", R("#5a1c24 #94302e #c84c38 #e87850 #f8a878"), { r: 4 }); for (const x of [8, 16]) { b.rect(x, 9, 5, 5, WHITE); b.rect(x + 1 + f, 10, 2, 3, INK); } b.rect(10, 16, 8, 2, hx("#4a0e20")); b.set(10, 16, WHITE); b.set(17, 16, WHITE); },
  meluzina(b, f) { for (const [y, h] of [[8, 3], [15, 3], [22, 2.5]]) vol(b, `M20 ${y - h} Q8 ${y - h - 1 + f} 0 ${y + 2 - f} Q10 ${y + h + f} 20 ${y + h} Z`, WIND, { r: 2, v: .66 }); vol(b, `M12 18 Q9 26 5 ${31 + f} Q14 33 18 29 Q22 28 24 ${31 - f} Q24 24 21 18 Z`, WIND, { r: 3 }); vol(b, "M10 11 Q10 20 17 21 Q24 20 24 11 Q23 5 17 5 Q11 5 10 11 Z", R("#c0ccec #f0f5fd #ffffff"), { r: 2, v: .8 }); vol(b, "M9 13 Q7 4 16 2 Q25 2 25 12 L21 8 L17 10 L14 8 Z", WIND, { r: 2 }); for (const x of [12, 19]) b.rect(x, 13, 3, 1, INK); b.rect(16, 17, 2, 2 + f, hx("#2a3070")); },
  plivnik(b, f) { vol(b, "M19 20 Q28 16 26 5 Q20 9 19 14 Z", CROW, { r: 2 }); b.set(26, 5, hx("#ffb040")); for (const x of [11, 16]) { b.rect(x, 27, 2, 4, hx("#f0a040")); b.rect(x - 2, 30, 4, 1, hx("#f0a040")); } vol(b, "M7 18 Q5 28 14 28 Q24 28 22 18 Q14 14 7 18 Z", CROW, { r: 4, n: .3 }); vol(b, `M7 21 Q4 8 10 ${5 + f} Q16 ${4 + f} 16 11 Q16 18 13 21 Z`, CROW, { r: 3 }); b.rect(8, 2 + f, 5, 3, RAMP.red[3]); b.rect(9, 1 + f, 2, 1, RAMP.red[4]); put(b, mask(b, `M7 ${10 + f} L1 ${12 + f} L7 ${14 + f} Z`), hx("#f0a840")); b.rect(9, 8 + f, 3, 3, WHITE); b.rect(9, 9 + f, 2, 2, INK); b.ball(11, 21, 2, 2, GOLD); },
  kralovna(b, f) { const N = R("#0c1e3c #143a5c #1c6480 #2a98a0 #58d0be #a8f4dc"); vol(b, "M14 8 Q6 8 7 18 Q4 24 6 27 L22 27 Q24 24 21 18 Q22 8 14 8 Z", COLD, { r: 3 }); vol(b, "M11 19 Q9 27 3 33 H25 Q19 27 17 19 Z", N, { r: 3, n: .3 }); put(b, mask(b, "M9 11 Q9 19 14 20 Q19 19 19 11 Z"), hx("#f8f2fc")); vol(b, "M8 14 Q8 7 14 7 Q20 7 20 14 L14 10 Z", COLD, { r: 2 }); for (const x of [10, 16]) { b.rect(x, 14, 2, 1, INK); b.rect(x, 15, 2, 2, hx("#28c0a8")); } b.rect(9, 6, 11, 2, (i, j) => GOLD[3 - j]); for (let i = 0; i < 3; i++) flame(b, 10 + i * 4, 6, i === 1 ? 7 : 5, 1.6, f + i, COLD.slice(3)); b.rect(25, 12, 1, 21, RAMP.bark[3]); b.ball(25, 14 + f, 2.4, 3, R("#1f8a6a #58d6a0 #ffffff")); }
};
const cache = {}, keep = (k, fn) => cache[k] || (cache[k] = fn());
const small = (kind, f) => keep("s" + kind + f, () => { const b = new Buf(30, 36); const t = new Buf(30, 36); SMALL[kind](t, f); b.draw(t, 1, 2); return b.outline(.85); });
const big = (kind, f) => keep("b" + kind + f, () => BIG[kind](f));
/* ---------- memoria crystal ---------- */
const crystal = f => keep("c" + f, () => { const b = new Buf(24, 28); b.draw(A16.crystal, 4, 1); const st = (x, y, r) => { for (let i = -r; i <= r; i++) { b.set(x + i, y, hx("#fff6c0")); b.set(x, y + i, hx("#fff6c0")); } b.set(x, y, WHITE); }; if (f) { st(4, 7, 2); st(20, 19, 1); } else { st(20, 6, 1); st(3, 20, 1); } return b; });

/* ---------- battle scenes: a back, and a front that overlaps the fighters ---------- */
const fern = (b, X, Y, sc) => { for (const a of [-7, 7, -4.4, 4.4, -2, 2, 0]) for (let i = 0; i < 22 * sc; i++) { const px = X + a * i * .15, py = Y - i * (1.25 - Math.abs(a) * .1) + i * i * .028 / sc; const c = Math.min(5, 1 + (i / 5 | 0) + (a < 0 ? 1 : 0)); b.set(px, py, RAMP.leaf[c]); if (i % 2) { b.set(px - 1, py + 1, RAMP.leaf[Math.max(0, c - 1)]); b.set(px + 1, py + 1, RAMP.leaf[Math.max(0, c - 1)]); b.set(px + 1, py - 1, RAMP.leaf[c]); } } };
const ground = (b, hz, gg, lx = 122) => { for (let y = hz; y < BH; y++) for (let x = 0; x < BW; x++) { const e = hz + 3 + vn(x, 0, 18, 6) * 5; if (y < e) continue; const p = (y - hz) / (BH - hz); let v = .5 + (vn(x, y * 2.2, 26, 3) - .5) * .5 - p * .1 - Math.abs(x - 110) / 420; const l = 1 - Math.hypot((x - lx) / 104, (y - 146) / 30); if (l > 0) v += l * .28; b.set(x, y, tone(gg, v, x, y, .6)); }
  for (let i = 0; i < 520; i++) { const y = hz + 8 + Math.sqrt(hash(i, 31)) * (BH - hz - 8) | 0, x = hash(i, 32) * BW | 0, p = (y - hz) / (BH - hz), l = 2 + p * 4, lit = Math.hypot((x - lx) / 104, (y - 146) / 30) < 1; for (let k = 0; k < l; k++) b.set(x + (i % 3 - 1) * k * .3, y - k, gg[Math.min(6, 2 + (k > 1) + (k > l - 2) + (lit ? 1 : 0))]); b.set(x + 1, y, gg[1]); } };
function hejkal(f) {
  const b = new Buf(112, 118), F = RAMP.fur, cx = 56;
  const twig = (x, y, a, l, w) => { for (let i = 0; i < l; i++) { const X = x + Math.cos(a) * i, Y = y + Math.sin(a) * i, ww = Math.max(1, Math.round(w * (1 - i / l * .7))); for (let k = 0; k < ww; k++) b.set(X + k, Y, RAMP.bark[Math.max(1, 5 - k - (i % 5 === 0))]); if (w > 1 && i && i % 8 === 0) twig(X, Y, a + (i % 16 ? .8 : -.8), l * .38, w - 1.4); } if (w <= 2) for (const [p, q, c] of [[0, 0, 4], [1, -1, 5], [2, 0, 3], [1, 1, 2], [-1, 0, 3], [0, -1, 5]]) b.set(x + Math.cos(a) * l + p, y + Math.sin(a) * l + q, RAMP.leaf[c]); };
  twig(40, 26, -2.05, 27, 4); twig(69, 26, -1.1, 27, 4);
  const shapes = [[56, 72, 33, 38], [56, 40, 22, 22], [25, 76, 11, 29], [87, 76, 11, 29], [42, 104, 12, 11], [70, 104, 12, 11]];
  const st = []; for (let i = 0; i < 5200; i++) { const s = shapes[i % 11 < 5 ? 0 : i % 11 < 7 ? 1 : 2 + i % 4], a = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)), nx = Math.cos(a) * r, ny = Math.sin(a) * r; st.push([s[0] + nx * s[2], s[1] + ny * s[3], nx, ny, i, shapes.indexOf(s)]); }
  const ord = [4, 5, 2, 3, 0, 1]; st.sort((p, q) => { const A = p[5] < 2 ? p[5] + 2 : p[5] < 4 ? 4 : 0, B2 = q[5] < 2 ? q[5] + 2 : q[5] < 4 ? 4 : 0; return A - B2 || q[1] - p[1]; });
  for (const [x, y, nx, ny, i, si] of st) { const g = -.5 * (x - cx) / 40 - .4 * (y - 62) / 55, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); let v = .38 + g * .46 - (si > 1 && si < 4 ? 0 : si === 0 && Math.abs(x - cx) > 23 ? .16 : 0) + (-.42 * nx - .5 * ny + .34 * nz) * .42 + (hash(i, 5) - .5) * .3; const len = 4 + hash(i, 6) * 5, sw = nx * .35 + (hash(i, 7) - .5) * .4; for (let k = 0; k < len; k++) b.set(x + sw * k, y + k, tone(F, v - (k > len - 2 ? .22 : 0) + (k < 1 ? .1 : 0), x, y, .1)); }
  // face hollow
  for (let y = -17; y <= 17; y++) for (let x = -17; x <= 17; x++) { const q = (x / 16) ** 2 + (y / 15) ** 2; if (q < 1 - hash((x + 30) >> 1, 3, 4) * .12) b.set(cx + x, 46 + y, tone(R("#0a0c18 #101a22 #182a2a #233c34"), q * .95, x + 40, y + 40)); }
  for (const s of [-1, 1]) { const ex = cx + s * 7; for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const q = Math.hypot(x, y * 1.2); if (q < 7) b.set(ex + x, 42 + y, [255, 190, 50], q < 5 ? .26 : .12); } b.ball(ex, 42, 4.2, 3.5, R("#e07818 #ffb428 #ffe25a #fffbd0")); b.rect(ex - (s > 0) + (f ? -1 : 0), 40, 2, 5, hx("#3a1420")); b.set(ex - 2, 40, [255, 255, 255]); for (let k = -5; k <= 5; k++) for (let j = 0; j < 2; j++) b.set(ex + k, 37 + j + Math.round(-s * k * -.32 * -1), F[2 - j]); }
  for (let y = -6; y <= 6; y++) for (let x = -7; x <= 7; x++) if ((x / 7) ** 2 + (y / 6) ** 2 < 1) b.set(cx + x, 55 + y, y > 2 ? hx("#a83848") : hx("#2a0a1c")); for (const x of [-4, -1, 2]) { b.rect(cx + x, 50, 2, 3, hx("#f0ecc8")); } b.set(cx - 3, 59, hx("#f0ecc8")); b.set(cx + 3, 59, hx("#f0ecc8"));
  // tuft over the brow, moss, mushrooms, claws
  for (let i = 0; i < 190; i++) { const x = cx - 20 + hash(i, 11) * 40, y = 21 + hash(i, 12) * 9 + Math.abs(x - cx) * .3; for (let k = 0; k < 6; k++) b.set(x + (x < cx ? -.25 : .25) * k, y + k, tone(F, .82 - (x - cx) / 70 - k * .07 + (hash(i, 13) - .5) * .25, x | 0, k)); }
  for (const [x, y, r] of [[27, 49, 5], [20, 54, 3.5], [82, 52, 4]]) { b.post(x - 1, y, 3, 6, RAMP.white); b.ball(x, y - 1, r, r * .7, RAMP.red); b.set(x - 2, y - 2, [255, 250, 235]); b.set(x + 1, y - 1, [255, 250, 235]); }
  for (const s of [22, 86]) for (const k of [-5, -1, 3, 7]) for (let j = 0; j < 6; j++) b.set(s + k + (j > 3 ? (s < 50 ? 1 : -1) : 0), 104 + j - Math.abs(k - 1) * .4, RAMP.white[Math.max(1, 5 - j)]);
  return b.outline(.85);
}
function forestBack() {
  const w = BW, h = BH;
  const b = new Buf(w, h), hz = 104;
  const sky = R("#0f3040 #17484c #246456 #3f8660 #74ac6c #b4d08a #eef0b8");
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - 78, (y - 26) * 1.1) / 150; b.set(x, y, tone(sky, .92 - d * 1.05, x, y, .8)); }
  const layer = (n, seed, r, wd, op) => { for (let i = 0; i < n; i++) { const X = (i + hash(i, seed) * .8) / n * (w + 20) - 10, W2 = wd * (.7 + hash(i, seed, 2) * .7); for (let y = 0; y < hz + 4; y++) for (let x = -W2; x <= W2; x++) { const e = y > hz - 8 ? (y - hz + 8) * .25 : 0; b.set(X + x * (1 + e / W2), y, tone(r, .8 - (x + W2) / (2 * W2) * .7 + (hash((x + 99) | 0, y >> 3, i) - .5) * .3, x + 90 | 0, y, .4), op); } } };
  layer(15, 3, R("#3d8468 #539a70 #72b07a"), 2.4, 1); 
  const crown = (n, seed, rm, y0, r) => { for (let i = 0; i < n; i++) { const X = (i + hash(i, seed)) / n * (w + 30) - 15, Y = y0 + hash(i, seed, 1) * 12; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.hypot(x, y * 1.2) > r - hash((x + 60) >> 1, (y + 60) >> 1, i) * 4) continue; b.set(X + x, Y + y, tone(rm, .45 - x / r * .25 - y / r * .3 + (hash((x + 60) >> 1, (y + 60) >> 1, i + 9) - .5) * .35, x + 60, y + 60, .3)); } } };
  crown(14, 5, R("#2c7058 #3f8660 #5c9e6a #82b878"), 8, 17);
  layer(8, 8, R("#1c4a48 #2a5e50 #40785a #629268"), 4.4, 1); crown(11, 12, R("#174440 #225a48 #347450 #56925a"), -2, 20);
  // light shafts
  for (const [x0, ww] of [[34, 16], [70, 9], [100, 22], [146, 10]]) for (let y = 0; y < h - 40; y++) for (let x = 0; x < ww; x++) { const X = x0 + x + y * .42; if ((x + y) % 2 === 0 || x > 2 && x < ww - 3) b.set(X, y, [246, 244, 176], .15 * (1 - y / (h - 20))); }
  ground(b, hz, R("#12382f #1b4c37 #29663e #3f8246 #66a04c #9cc25e #d4e084"));
  // framing trunks and ferns
  const trunk = (X, W2, sd) => { for (let y = 0; y < h - 34; y++) { const e = y > h - 62 ? ((y - h + 62) / 28) ** 2 * 10 : 0; for (let x = -W2 - e; x <= W2 + e; x++) b.set(X + x, y, tone(R("#120e1e #221a26 #3a2a2e #56403a #7a5e48 #a08258"), .74 - (x + W2) / (2 * W2) * .72 + (vn((x + 90) * 2.2, y, 7, sd) - .5) * .55, x + 90 | 0, y, .3)); } };
  trunk(-2, 15, 3); trunk(233, 17, 6);
  fern(b, 20, 150, 1.2); fern(b, 214, 152, 1.3); fern(b, 38, 116, .7); fern(b, 190, 118, .7);
  return b;
}
function yardBack() { // Karel's training yard on a bright day
  const b = new Buf(BW, BH), hz = 104, sky = R("#4a90dc #62a8e8 #84c0f0 #a8d8f6 #cceafa #ecf8fc"); b.rect(0, 0, BW, hz + 10, (x, y) => tone(sky, y / hz * .95, x, y, .6));
  for (const [x, y, s] of [[44, 28, 1.2], [176, 20, 1], [120, 48, .7]]) for (const [dx, dy, r] of [[-16, 4, 7], [-6, 0, 10], [7, 1, 9], [17, 5, 6]]) b.ball(x + dx * s, y + dy * s, r * s * 1.3, r * s * .8, R("#b8cce8 #d8e6f6 #f2f8fe #ffffff"));
  for (let x = 0; x < BW; x++) { const h1 = 74 + vn(x, 0, 60, 2) * 22, h2 = 88 + vn(x, 9, 44, 5) * 14; for (let y = h1 | 0; y < hz + 8; y++) b.set(x, y, tone(R("#5a9ab0 #78b4b4 #9accb4"), .8 - (y - h1) / 40, x, y, .5)); for (let y = h2 | 0; y < hz + 8; y++) b.set(x, y, tone(R("#3c8a58 #58a860 #84c468"), .8 - (y - h2) / 24, x, y, .5)); }
  for (const [x, v] of [[-10, 0], [22, 2], [200, 1], [224, 0]]) b.draw(tree(v, false), x, 62 + v * 2);
  ground(b, hz, R("#2c7440 #3f8d44 #4e9c46 #62ae4a #84c050 #a8d25c #cfe67c"));
  for (let x = 0; x < BW; x += 12) { const y = 92; b.rect(x, y + 6, 12, 3, (i, j) => RAMP.wood[4 - j]); b.rect(x, y + 14, 12, 3, (i, j) => RAMP.wood[3 - j]); b.rect(x + 3, y, 6, 24, (i, j) => !j && (i === 0 || i === 5) ? RAMP.wood[1] : RAMP.wood[i < 1 ? 5 : i > 4 ? 1 : 3]); }
  for (let y = -13; y <= 13; y++) for (let x = -72; x <= 72; x++) { const q = (x / 72) ** 2 + (y / 13) ** 2 + (hash((x + 90) >> 2, y) - .5) * .12; if (q < 1) b.set(130 + x, 158 + y, tone(RAMP.dirt, .62 - y * .008 + (vn(x + 90, y + 20, 9, 2) - .5) * .4, x + 90, y + 20, .5)); }
  return b;
}
function bogBack() { // night over the bog: a moon, black pines, dark water, drifting cold lights
  const b = new Buf(BW, BH), hz = 100, sky = R("#0a1030 #101c48 #16305e #1e4a70 #2c6c80 #4a948c"); b.rect(0, 0, BW, hz + 6, (x, y) => tone(sky, y / hz * .9 + (vn(x, y * 2, 40, 3) - .5) * .2, x, y, .8));
  for (let i = 0; i < 60; i++) b.set(hash(i, 1) * BW, hash(i, 2) * 60, hash(i, 3) > .7 ? WHITE : [150, 180, 220]); b.ball(52, 34, 15, 15, R("#c8d8d0 #e4eedc #fbfbea #ffffff")); for (const [x, y, r] of [[47, 30, 3], [57, 38, 4], [54, 26, 2]]) b.ball(x, y, r, r * .9, R("#c4d2c8 #d4e0d0"));
  for (let i = 0; i < 16; i++) { const x = i * 16 - 12 + hash(i, 4) * 8, t = pine(i % 2, false), y = 48 + hash(i, 5) * 12 | 0; for (let q = 0; q < t.h; q++) for (let p = 0; p < t.w; p++) { const k = (q * t.w + p) * 4; if (t.d[k + 3]) b.set(x + p, y + q, mix([t.d[k], t.d[k + 1], t.d[k + 2]], [14, 30, 62], i % 3 ? .72 : .55)); } }
  const wt = R("#081c34 #0e2c48 #14425c #1e6270 #3a9088 #8ad8bc"); for (let y = hz; y < BH; y++) for (let x = 0; x < BW; x++) { const p = (y - hz) / (BH - hz); let v = .42 + (vn(x, y * 3.4, 22, 5) - .5) * .5 - p * .16; const mo = 1 - Math.abs(x - 52) / (8 + p * 26); if (mo > 0 && vn(x, y * 4, 8, 9) > .5) v += mo * .5; b.set(x, y, tone(wt, v, x, y, .5)); }
  const isl = (cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const q = (x / rx) ** 2 + (y / ry) ** 2 + (hash((x + 90) >> 1, (y + 30) >> 1) - .5) * .14; if (q < 1) b.set(cx + x, cy + y, tone(R("#0e2a2c #174038 #245a42 #3a7a4c #62a058"), .7 - y / ry * .3 - Math.abs(x) / rx * .16 + (vn(x + 90, y + 30, 6, 4) - .5) * .4, x + 90, y + 30, .5)); else if (q < 1.12) b.set(cx + x, cy + y, wt[4]); } }; isl(146, 154, 64, 13); isl(48, 165, 34, 10); isl(214, 118, 22, 5); isl(20, 116, 26, 5);
  for (const [x, y, h] of [[8, 124, 26], [14, 126, 20], [24, 122, 24], [206, 124, 24], [214, 126, 30], [224, 122, 22], [86, 150, 18], [203, 160, 24]]) { for (let k = 0; k < h; k++) b.set(x + (k > h * .7 ? 1 : 0), y - k, R("#1c4a3c #2f6a48 #5a944e")[k / h * 3 | 0]); b.rect(x + 1, y - h - 3, 2, 6, i => RAMP.wood[2 - i]); }
  for (const y of [96, 112, 134]) for (let x = 0; x < BW; x++) { const n = vn(x, y, 30, 7); if (n > .42) for (let j = 0; j < 5; j++) if ((x + j) % 2) b.set(x, y + j, [170, 220, 220], .22 * n); }
  return b;
}
function parkBack() { // the town park under snow, roofs and the clock tower behind
  const b = new Buf(BW, BH), hz = 104, sky = R("#6a86c8 #8ea6dc #b4c4ec #d8d8f2 #f4dce4 #fde8d4"), SN = R("#7a90c0 #94aad4 #b0c4e4 #c8d8f0 #dce8f8 #eef5fd #ffffff"); b.rect(0, 0, BW, hz + 10, (x, y) => tone(sky, y / hz * .98, x, y, .6));
  for (const [x, y, s] of [[60, 24, 1.1], [196, 34, .9]]) for (const [dx, dy, r] of [[-16, 4, 6], [-4, 0, 9], [9, 2, 8], [20, 5, 5]]) b.ball(x + dx * s, y + dy * s, r * s * 1.4, r * s * .7, R("#b8c0e4 #d8dcf4 #f6f2fa #ffffff"));
  const far = (c, k) => mix(hx(c), [150, 160, 205], k);
  for (const [x, w, h, c] of [[8, 30, 34, "#c8765a"], [40, 26, 28, "#d8b070"], [68, 34, 38, "#c08890"], [150, 30, 32, "#d8b070"], [182, 28, 40, "#8aa8a0"], [212, 34, 30, "#c8765a"]]) { b.rect(x, hz - h + 14, w, h, (i, j) => (i % 9 > 3 && i % 9 < 7 && j % 12 > 3 && j % 12 < 9) ? far("#ffd890", .25) : far(c, .42)); for (let j = 0; j < 16; j++) b.rect(x - 2 + j * .7, hz - h + 13 - j, w + 4 - j * 1.4, 1, (i) => j > 1 && (i + j) % 9 ? SN[4 - (i > w * .6)] : far("#8a4038", .4)); }
  b.rect(118, 28, 20, 82, (i, j) => far(i > 13 ? "#c0a888" : "#ecdcc0", .3)); for (let j = 0; j < 22; j++) { const w = Math.sin(j / 21 * 2.4) * 11 + 1; b.rect(128 - w, 7 + j, w * 2, 1, i => far(i > w * 1.3 ? "#2a6a66" : "#5aa090", .3)); } b.ball(128, 44, 7, 7, R("#e8dcc8 #fff8e8 #ffffff")); b.rect(128, 40, 1, 5, INK); b.rect(128, 44, 4, 1, INK);
  for (const [x, v, y] of [[-8, 0, 58], [20, 1, 64], [196, 0, 62], [220, 1, 56]]) b.draw(pine(v, true), x, y); b.draw(tree(0, true), 92, 68); b.draw(tree(1, true), 160, 70);
  for (let y = hz; y < BH; y++) for (let x = 0; x < BW; x++) { const e = hz + 3 + vn(x, 0, 18, 6) * 5; if (y < e) continue; const l = 1 - Math.hypot((x - 122) / 104, (y - 146) / 30); b.set(x, y, tone(SN, .62 + (vn(x, y * 2.2, 26, 3) - .5) * .4 - (y - hz) / 400 + Math.max(0, l) * .25, x, y, .5)); }
  for (let x = 0; x < BW; x++) { const y0 = 138 + Math.sin(x / 50) * 4; for (let j = 0; j < 30; j++) if (vn(x, j + 200, 9, 4) > .34) b.set(x, y0 + j, tone(RAMP.dirtSnow, .66 + (vn(x, j, 12, 7) - .5) * .4 - (j < 2 ? .2 : 0), x, j, .5)); }
  b.draw(A16.lamp(true), 30, 74); return b;
}
const front = where => { const b = new Buf(BW, BH); if (where === "park") { for (const x of [4, 24, 210, 232]) for (let i = 0; i < 12; i++) { const a = (hash(i, x) - .5) * 14, h = 7 + hash(i, x, 2) * 10; for (let k = 0; k < h; k++) b.set(x + a + a * k * .05, BH - k, k > h - 3 ? RAMP.snow[5] : RAMP.straw[1 + (k / h * 3 | 0)]); } return b; } if (where === "yard") { for (const [x, y] of [[14, 184], [40, 186], [212, 186], [230, 182]]) for (let i = 0; i < 14; i++) { const a = (hash(i, x) - .5) * 14, h = 7 + hash(i, x, 2) * 9; for (let k = 0; k < h; k++) b.set(x + a + a * k * .05, y - k, RAMP.grass[1 + (k / h * 4 | 0)]); } return b; } if (where === "bog") { for (const [x, h] of [[6, 48], [13, 38], [20, 52], [221, 50], [229, 40], [236, 54]]) { for (let k = 0; k < h; k++) b.rect(x + (k > h * .7 ? 1 : 0), BH - k, 2, 1, i => R("#0c2a2c #1c4a3c #2f6a48")[Math.max(0, (k / h * 3 | 0) - i)]); b.rect(x + 1, BH - h - 7, 4, 11, i => RAMP.bark[[3, 3, 2, 1][i]]); } return b; } fern(b, 14, 186, 1.5); fern(b, 96, 192, 1); fern(b, 226, 188, 1.6); return b; };
const back = where => keep("bk" + where, () => (where === "park" ? parkBack() : where === "yard" ? yardBack() : where === "bog" ? bogBack() : forestBack()).cv), fore = where => keep("fr" + where, () => front(where).cv);
const sword = keep("sw", () => { const b = new Buf(20, 22); for (let i = 0; i < 15; i++) { const x = 4 + i * .8, y = 17 - i; b.set(x, y, RAMP.wood[5]); b.set(x + 1, y, RAMP.wood[4]); b.set(x + 2, y, RAMP.wood[2]); } b.rect(2, 14, 8, 2, (i, j) => RAMP.wood[j ? 1 : 4]); b.rect(3, 17, 2, 4, RAMP.bark[2]); return b.outline(.8); });
/* one frame. o: {where, kind, f, t, mx (monster shift), hide, blink, hx (hero shift), noHero} */
function scene(x, o) {
  const s = o.where; x.imageSmoothingEnabled = false; x.drawImage(back(s), 0, 0);
  const sh = (cx, cy, rx, ry) => { const c = A16.blobShadow(rx, ry); x.drawImage(c, cx - (c.width >> 1), cy - (c.height >> 1)); };
  if (!o.hide) { const m = big(o.kind, o.f), fly = o.kind === "bludicka" || o.kind === "meluzina" ? 8 : 0, w = o.kind === "bludicka" ? 26 : o.kind === "hejkal" ? 46 : o.kind === "kralovna" ? 42 : 30; sh(144, 157, w, w * .2 | 0); if (!o.blink) x.drawImage(m.cv, Math.round(144 - m.w / 2 + (o.mx || 0)), 160 - m.h - fly + (o.kind === "hejkal" && !o.f ? 1 : 0)); if (o.blink) { x.globalAlpha = .4; x.drawImage(m.cv, Math.round(144 - m.w / 2 + (o.mx || 0)), 160 - m.h - fly); x.globalAlpha = 1; } }
  const hr = ANI.body("hero", "right", o.step || 0), X = 44 + Math.round(o.hx || 0); sh(X + 13, 167, 11, 3); x.drawImage(hr.cv, X, 169 - hr.h); x.drawImage(sword.cv, X + 13, 169 - 32);
  x.drawImage(fore(s), 0, 0);
  for (let i = 0; i < 22; i++) { const q = o.t * .35 + hash(i, 73) * 6.3, px = 16 + hash(i, 71) * 208 + Math.sin(q) * 7 | 0, py = 14 + hash(i, 72) * 126 + Math.cos(q * 1.3) * 5 | 0; if (Math.sin(q * 3) < -.4) continue; const bog = s === "bog"; x.fillStyle = bog ? "rgba(90,230,200,.4)" : "rgba(255,240,150,.4)"; if (i % 3 === 0) { x.fillRect(px - 1, py, 3, 1); x.fillRect(px, py - 1, 1, 3); } x.fillStyle = bog ? "#ecfff8" : "#fffcc8"; x.fillRect(px, py, 1, 1); }
}
return { BW, BH, scene, small, big, crystal };
})();
