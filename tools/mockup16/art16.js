/* Vzpomínky – 16-bit art study. Tiles are 24 x 24 (the village fills 240 px across, about what a SNES showed).
   Everything is painted per pixel from hue-shifted colour ramps, lit from the top left. */
"use strict";
const A16 = (() => {
const S = 24;
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const R = s => s.split(" ").map(hx);
const RAMP = {
  grass: R("#1f5a3a #2c7440 #3f8d44 #58a548 #79bb4e #a2cf5c"),
  grassF: R("#143a34 #1c4d3a #28623d #397841 #528e47 #74a550"),
  snow: R("#6f86b8 #8fa6d0 #afc4e4 #cbdcf2 #e4eefa #ffffff"),
  dirt: R("#7a5638 #9a7046 #b98c56 #d0a869 #e2c384 #f0dba6"),
  dirtSnow: R("#7a7484 #948f9e #b0aebc #c8cad8 #dde2ee #f2f6fc"),
  stone: R("#4e4a5c #6a6676 #87828c #a39d9f #bdb7b2 #d6d0c6"),
  cool: R("#444a60 #5c647c #788096 #949cae #b0b8c6 #ced6de"),
  warm: R("#5c4c4c #7a6660 #988274 #b29c88 #cab8a0 #e0d2ba"),
  water: R("#173a6e #1f5290 #2b6db0 #3f8ccb #66aee0 #a4d8f2"),
  leaf: R("#123c38 #1a5440 #267043 #3c8d46 #5fab4a #93c958 #c6e276"),
  linden: R("#1a4438 #255e3e #35793f #519542 #78b04a #a9cb58 #dbe582"),
  pine: R("#0f2f38 #154340 #1d5a47 #2a744c #438f54 #6fae62"),
  bark: R("#2c1c24 #452c2a #634234 #855e42 #a87e54 #c8a270"),
  wood: R("#3a2228 #5a3830 #80533a #a67346 #c89558 #e4ba78"),
  red: R("#4a1a2a #74262e #9c3532 #c04d3a #dc6e48 #f29a66"),
  brown: R("#38222a #563630 #785039 #986c46 #b68a58 #d2ac74"),
  slate: R("#262c44 #38425e #4e5b78 #687794 #8694ac #aab8c8"),
  white: R("#8a7f94 #aea2a8 #ccc0b8 #e2d8c8 #f2eada #fdf8ec"),
  yellow: R("#94684a #b98a50 #d4aa5c #e8c670 #f4dc92 #fcf0bc"),
  iron: R("#14141e #22242f #363a48 #525868 #7c8494 #b4bcc8"),
  straw: R("#6e4a2a #96692f #bd9038 #dcb648 #f0d56c #fbefa4"),
  fur: R("#141f24 #1f3530 #2e4e38 #466a40 #688a4c #94ab5e #c4cb80")
};
const INK = [26, 18, 38];
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
const vn = (x, y, s, seed) => { // smooth value noise
  x /= s; y /= s; const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  const a = hash(X, Y, seed), b = hash(X + 1, Y, seed), c = hash(X, Y + 1, seed), d = hash(X + 1, Y + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const tone = (r, v, x, y, d = .45) => r[Math.max(0, Math.min(r.length - 1, Math.round(v * (r.length - 1) + BAY[(y & 3) * 4 + (x & 3)] * d)))];
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/* a ramp of five shades from one flat colour: shadows lean blue, lights lean yellow */
const rampOf = h => { const c = typeof h === "string" ? hx(h) : h; return [mix(c, [24, 14, 58], .62), mix(c, [40, 22, 74], .36), c, mix(c, [255, 236, 180], .26), mix(c, [255, 246, 214], .52)]; };

class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 1) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4, d = this.d;
    if (a >= 1 || !d[i + 3]) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a >= 1 ? 255 : a * 255; }
    else { d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; }
  }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  get(x, y) { const i = (y * this.w + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2]]; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, typeof c === "function" ? c(i, j) : c); }
  /* sphere-lit blob */
  ball(cx, cy, rx, ry, ramp, o = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny; if (q > 1) continue;
      const nz = Math.sqrt(1 - q); let v = .12 + .88 * Math.max(0, -.5 * nx - .62 * ny + .6 * nz);
      if (o.n) v += (hash(x, y, o.seed || 1) - .5) * o.n;
      this.set(x, y, tone(ramp, v, x, y, o.d));
    }
  }
  /* upright cylinder / post */
  post(x, y, w, h, ramp, o = {}) { this.rect(x, y, w, h, (i, j) => tone(ramp, .86 - .72 * (i + .5) / w + (o.n ? (hash(i, j >> 1, o.seed || 2) - .5) * o.n : 0), x + i, y + j, .3)); }
  /* coloured outline: each edge pixel takes a dark version of the colour next to it */
  outline(k = .78) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.has(x, y)) {
      const n = this.has(x, y - 1) ? [x, y - 1] : this.has(x - 1, y) ? [x - 1, y] : this.has(x + 1, y) ? [x + 1, y] : this.has(x, y + 1) ? [x, y + 1] : null;
      if (n) add.push([x, y, mix(this.get(n[0], n[1]), INK, k)]);
    }
    for (const [x, y, c] of add) this.set(x, y, c); return this;
  }
  draw(src, dx, dy, flip) { dx = Math.round(dx); dy = Math.round(dy); for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const i = (y * src.w + x) * 4; if (src.d[i + 3]) this.set(dx + (flip ? src.w - 1 - x : x), dy + y, [src.d[i], src.d[i + 1], src.d[i + 2]], src.d[i + 3] / 255); } }
  shadow(cx, cy, rx, ry, a = .34) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (q <= 1) this.set(x, y, [18, 20, 60], q > .72 ? a * .55 : a); } }
  canvas() { const c = document.createElement("canvas"); c.width = this.w; c.height = this.h; c.getContext("2d").putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
}

/* ---------- plants ---------- */
function canopy(b, cx, cy, rx, ry, n, r, ramp, seed, snow) {
  const cl = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + hash(i, seed) * .7, k = i % 3 ? .66 : .3; cl.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, r * (.8 + hash(i, seed, 2) * .45)]); }
  cl.push([cx - rx * .15, cy - ry * .32, r * 1.15]);
  for (let y = Math.floor(cy - ry - 3); y <= cy + ry + 3; y++) for (let x = Math.floor(cx - rx - 3); x <= cx + rx + 3; x++) {
    let best = -1, bz = -9, bn = null;
    for (let i = 0; i < cl.length; i++) {
      const [X, Y, rr0] = cl[i], rr = rr0 + (hash(x >> 1, y >> 1, seed + 7) - .5) * 2.2, nx = (x - X) / rr, ny = (y - Y) / rr, q = nx * nx + ny * ny;
      if (q > 1) continue; const z = Math.sqrt(1 - q) * rr - (Y - cy) * .35 + (Y - cy) * .5; if (z > bz) { bz = z; best = i; bn = [nx, ny, Math.sqrt(1 - q)]; }
    }
    if (best < 0) continue;
    const g = -.42 * (x - cx) / rx - .56 * (y - cy) / ry, l = -.5 * bn[0] - .66 * bn[1] + .42 * bn[2];
    const lf = hash((x + (y >> 1)) >> 1, y >> 1, seed + 3), v = .36 + g * .3 + l * .4 + (lf - .5) * .3;
    if (snow && l + g * .35 + (lf - .5) * .5 > .72) { b.set(x, y, tone(RAMP.snow, .5 + l * .55, x, y)); continue; }
    b.set(x, y, tone(ramp, v, x, y, .25));
  }
}
const GLOW = new Set("#ffb648 #ffd870 #fff2b8 #ffffff #e07a28 #ffb23e #ffd86a #fff4b4 #ffe6a0 #f0b860 #ffe48a #ffcf62 #f09a38".split(" ").filter(c => c !== "#ffffff").map(c => hx(c).join()));
const cache = {}, memo = (k, f) => cache[k] || (cache[k] = f());
const tree = (v, snow) => memo("T" + v + snow, () => {
  const b = new Buf(38, 48), rm = v === 2 ? RAMP.linden : RAMP.leaf;
  b.post(16, 30, 7, 15, RAMP.bark, { n: .3 }); b.set(15, 44, RAMP.bark[2]); b.set(14, 45, RAMP.bark[1]); b.set(23, 44, RAMP.bark[1]); b.set(24, 45, RAMP.bark[0]);
  b.rect(16, 30, 7, 5, (i, j) => RAMP.bark[j < 3 ? 0 : 1]);
  canopy(b, 19, 18, 15, 14, 9, 7.2, rm, 11 + v * 5, snow); return b.outline(.7);
});
const linden = snow => memo("L" + snow, () => {
  const b = new Buf(78, 86);
  for (let y = 52; y < 82; y++) { const w = 7 + (y > 74 ? (y - 74) * 1.1 : 0) + (y < 58 ? (58 - y) * .5 : 0); for (let x = Math.round(39 - w); x <= 39 + w; x++) b.set(x, y, tone(RAMP.bark, .82 - .7 * (x - 39 + w) / (2 * w) + (hash(x, y >> 2, 5) - .5) * .4, x, y, .3)); }
  b.rect(31, 52, 17, 6, (i, j) => tone(RAMP.bark, .1, i, j));
  canopy(b, 39, 32, 34, 28, 21, 11.5, RAMP.linden, 41, snow);
  if (!snow) for (let i = 0; i < 46; i++) { const a = hash(i, 91) * 6.28, k = Math.sqrt(hash(i, 92)), x = Math.round(37 + Math.cos(a) * 29 * k), y = Math.round(29 + Math.sin(a) * 23 * k); if (b.has(x, y)) { b.set(x, y, hx("#fbf4b0")); b.set(x + 1, y, hx("#e6d870")); b.set(x, y + 1, RAMP.linden[2]); } }
  return b.outline(.7);
});
const pine = (v, snow) => memo("t" + v + snow, () => {
  const b = new Buf(34, 52); b.post(15, 42, 5, 8, RAMP.bark, { n: .3 });
  for (let i = 4; i >= 0; i--) {
    const top = 1 + i * 8, h = 14, half = 4.5 + i * 2.5;
    for (let r = 0; r < h; r++) for (let x = -16; x <= 16; x++) {
      const w = half * Math.min(1, (r + 1) / (h - 2)), jag = hash((x + 40) >> 1, i, 3 + v) * 3.4; if (Math.abs(x) > w || r > h - 1 - jag - Math.abs(x) * .06 + 1) continue;
      let q = .56 - x / half * .3 - (r < 3 && i ? .34 : 0) + (r > h - 5 ? .12 : 0) + (hash(x + 40, (r + x + 40) >> 1, i) - .5) * .34;
      if (snow && r > 3 && q + hash(x + 40, i, 8) * .4 > .74 - (r > h - 7 ? .1 : 0)) b.set(17 + x, top + r, tone(RAMP.snow, .35 + q * .6, x + 40, r)); else b.set(17 + x, top + r, tone(RAMP.pine, q, x + 40, r, .3));
    }
  }
  return b.outline(.7);
});
const bush = (snow, s) => memo("b" + snow + s, () => { const b = new Buf(26, 22); canopy(b, 13, 12, 10, 8, 6, 5, RAMP.leaf, 71 + s, snow); for (let i = 0; i < 6; i++) { const x = 6 + (hash(i, s, 4) * 14 | 0), y = 8 + (hash(i, s, 5) * 9 | 0); if (b.has(x, y)) { b.set(x, y, hx("#e8434e")); b.set(x + 1, y, hx("#a02840")); b.set(x, y - 1, hx("#ff9a8a")); } } return b.outline(.7); });

/* ---------- village things ---------- */
const rock = snow => memo("r" + snow, () => { const b = new Buf(24, 20); b.ball(12, 11, 9.5, 7, RAMP.cool, { n: .12 }); b.ball(7, 13, 5, 4.5, RAMP.cool, { n: .12 }); for (const [x, y] of [[13, 9], [14, 10], [14, 11], [15, 12], [9, 13]]) b.set(x, y, RAMP.cool[1]); if (snow) for (let y = 0; y < 9; y++) for (let x = 0; x < 24; x++) if (b.has(x, y) && y < 7 + hash(x, 1) * 2) b.set(x, y, tone(RAMP.snow, .8, x, y)); return b.outline(); });
const lamp = lit => memo("l" + lit, () => {
  const b = new Buf(20, 46), I = RAMP.iron;
  b.post(8, 15, 3, 28, I); b.rect(6, 40, 7, 2, i => I[4 - (i >> 1)]); b.rect(5, 42, 9, 2, i => I[3 - (i >> 2)]); b.rect(7, 26, 5, 2, i => I[4 - (i >> 1)]);
  b.rect(4, 13, 11, 2, i => I[4 - (i >> 2)]);
  const G = lit ? R("#ffb648 #ffd870 #fff2b8 #ffffff") : R("#7ab0c8 #a8d4e0 #d4f0f0 #ffffff");
  for (let y = 5; y < 13; y++) for (let x = 5; x < 14; x++) b.set(x, y, x === 5 || x === 13 || x === 9 && !lit ? I[2] : G[Math.max(0, 3 - (Math.hypot(x - 8.5, y - 9) / 1.7 | 0))]);
  for (let j = 0; j < 5; j++) b.rect(9 - j - 1, j, j * 2 + 3, 1, i => I[Math.max(1, 4 - (i / 2 | 0))]); return b.outline();
});
const well = snow => memo("W" + snow, () => {
  const b = new Buf(34, 48);
  b.post(5, 12, 3, 22, RAMP.wood); b.post(26, 12, 3, 22, RAMP.wood); b.post(8, 17, 18, 3, RAMP.wood);
  b.rect(16, 20, 1, 7, hx("#d8c49a")); b.post(13, 26, 7, 6, RAMP.wood); b.rect(13, 28, 7, 1, RAMP.iron[2]);
  for (let y = 31; y < 46; y++) for (let x = 2; x < 32; x++) { const e = y > 41 ? (y - 41) * .9 : 0; if (x < 2 + e || x > 31 - e) continue; const r = ((y - 31) / 4 | 0), off = r % 2 * 4, sx = (x + off) % 8, sy = (y - 31) % 4; let v = .84 - (x - 2) / 30 * .6 + (hash((x + off) >> 3, r, 6) - .5) * .25; if (!sx || !sy) v -= .32; else if (sy === 1) v += .12; b.set(x, y, tone(RAMP.stone, v, x, y, .3)); }
  for (let y = 28; y < 35; y++) for (let x = 2; x < 32; x++) { const q = ((x - 16.5) / 15) ** 2 + ((y - 31) / 3.6) ** 2; if (q < 1) b.set(x, y, q < .62 ? tone(R("#0c1430 #16284e #234a7a"), (y - 28) / 6, x, y) : tone(RAMP.stone, .95 - x / 60, x, y)); }
  b.post(13, 25, 7, 6, RAMP.wood); b.rect(13, 27, 7, 1, RAMP.iron[3]); b.rect(16, 20, 1, 5, hx("#e8d8b0"));
  for (let y = 0; y < 13; y++) { const w = 6 + y * .85; for (let x = Math.ceil(16.5 - w); x <= 16.5 + w; x++) { const r = y / 4 | 0, sx = (x + r % 2 * 3) % 6; let v = .8 - y * .02 - (x - 16) / 50 + (hash((x + r % 2 * 3) / 6 | 0, r, 9) - .5) * .2; if (y % 4 === 3) v -= .35; if (!sx) v -= .18; if (snow && y < 8 + hash(x, 3) * 3) b.set(x, y, tone(RAMP.snow, .9 - y * .04, x, y)); else b.set(x, y, tone(RAMP.red, v, x, y, .3)); } }
  return b.outline();
});
const bench = snow => memo("n" + snow, () => { const b = new Buf(26, 22); b.post(4, 13, 2, 7, RAMP.iron); b.post(20, 13, 2, 7, RAMP.iron); for (const [y, h] of [[3, 3], [7, 3], [12, 4]]) b.rect(2, y, 22, h, (i, j) => tone(snow && !j && y !== 7 ? RAMP.snow : RAMP.wood, j === 0 ? .92 : j === h - 1 ? .32 : .66 + (hash(i >> 2, y) - .5) * .2, i, j, .2)); b.rect(4, 2, 2, 11, RAMP.iron[2]); b.rect(20, 2, 2, 11, RAMP.iron[2]); return b.outline(); });
const sign = snow => memo("s" + snow, () => { const b = new Buf(26, 26); b.post(11, 13, 4, 11, RAMP.wood); for (let y = 2; y < 15; y++) for (let x = 2; x < 24; x++) { if ((x < 3 || x > 22) && (y < 3 || y > 13)) continue; const e = y < 4 || x < 4 ? .9 : y > 12 || x > 21 ? .34 : .74; b.set(x, y, tone(RAMP.wood, e + (hash(x >> 2, y, 3) - .5) * .14, x, y, .2)); } for (const [x, y, w] of [[6, 6, 5], [12, 6, 7], [6, 9, 8], [15, 9, 4]]) b.rect(x, y, w, 1, RAMP.wood[0]); b.set(3, 3, RAMP.iron[4]); b.set(22, 3, RAMP.iron[4]); if (snow) for (let x = 2; x < 24; x++) for (let j = 0; j < 2 + (hash(x >> 1, 7) > .5); j++) b.set(x, 1 + j, tone(RAMP.snow, .9 - j * .2, x, j)); return b.outline(); });
const barrel = memo("k", () => { const b = new Buf(22, 28); for (let y = 4; y < 26; y++) { const w = 7 + 1.8 * Math.sin((y - 4) / 21 * 3.14); for (let x = Math.ceil(11 - w); x <= 11 + w - 1; x++) { const k = (x - 11 + w) / (2 * w); let v = .92 - k * .75; const hoop = y === 8 || y === 9 || y === 20 || y === 21; if (!hoop && x % 4 === 0) v -= .2; b.set(x, y, tone(hoop ? RAMP.iron : RAMP.wood, hoop ? v * .9 : v, x, y, .25)); } } for (let y = 1; y < 8; y++) for (let x = 3; x < 19; x++) { const q = ((x - 10.5) / 7) ** 2 + ((y - 4) / 3) ** 2; if (q < 1) b.set(x, y, q > .7 ? RAMP.wood[4] : tone(RAMP.wood, .42 + (x % 4 ? .1 : -.15), x, y)); } return b.outline(); });
const crate = memo("c", () => { const b = new Buf(24, 26); for (let y = 2; y < 24; y++) for (let x = 2; x < 22; x++) { const top = y < 8, fr = x < 5 || x > 18 || y === 2 || y === 7 || (y > 7 && y < 11) || y > 20; let v = top ? .84 : .5; if (fr) v += .16; else if (!top && Math.abs((x - 5) - (y - 10) * 1.2) < 1.6) v += .14; else if (x % 4 === 0) v -= .2; if (x > 18) v -= .16; if (y === 8 || x === 5 && y > 10) v -= .26; b.set(x, y, tone(RAMP.wood, v, x, y, .2)); } return b.outline(); });
const flowers = s => memo("*" + s, () => { const b = new Buf(24, 24), C = [["#fff4f0", "#f0a0b8"], ["#ffe06a", "#e08a30"], ["#ff7a72", "#c02e50"], ["#d8a8ff", "#8450c8"]]; for (let i = 0; i < 6; i++) { const x = 3 + hash(i, s, 1) * 17 | 0, y = 3 + hash(i, s, 2) * 15 | 0, c = C[(hash(s, 5) * 4 | 0) ^ (i % 3 === 0 ? 1 : 0)]; b.rect(x + 1, y + 2, 1, 4, RAMP.grass[1]); b.set(x, y + 4, RAMP.grass[5]); b.set(x + 2, y + 3, RAMP.grass[5]); for (const [a, d] of [[1, 0], [0, 1], [2, 1], [1, 2]]) b.set(x + a, y + d, hx(c[a + d > 2 ? 1 : 0])); b.set(x + 1, y + 1, hx("#ffc23a")); } return b; });
const stump = memo("u", () => { const b = new Buf(26, 24); b.post(5, 8, 16, 13, RAMP.bark, { n: .4 }); b.set(4, 20, RAMP.bark[3]); b.set(3, 21, RAMP.bark[2]); b.set(21, 20, RAMP.bark[1]); b.set(22, 21, RAMP.bark[1]); for (let y = 2; y < 13; y++) for (let x = 3; x < 23; x++) { const q = Math.sqrt(((x - 12.5) / 8.6) ** 2 + ((y - 7) / 4.6) ** 2); if (q < 1) b.set(x, y, q > .85 ? RAMP.bark[2] : tone(RAMP.wood, (q * 5 | 0) % 2 ? .92 : .72, x, y, .2)); } return b.outline(); });
const crystal = memo("cr", () => { const b = new Buf(16, 26), C = R("#1c4a9c #2f7fd0 #58b8f0 #a4e8ff #f0ffff"); for (let y = 1; y < 24; y++) { const w = y < 7 ? y * .9 : y > 17 ? (24 - y) * .9 : 5.6; for (let x = Math.ceil(8 - w); x < 8 + w; x++) { const k = (x - 8) / 6; b.set(x, y, C[k < -.45 ? 3 : k < .05 ? (y < 8 ? 4 : 2) : k < .5 ? 1 : 0]); } } b.rect(5, 8, 1, 7, C[4]); return b.outline(); });
function fenceAt(b, X, Y, n, snow) { // n: [left, right, up, down] neighbours
  const W = RAMP.wood, hz = n[0] || n[1];
  const pk = (x, y, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < 4; i++) { if (!j && (i === 0 || i === 3)) continue; b.set(x + i, y + j, snow && j < 2 ? RAMP.snow[5 - (i > 1)] : tone(W, .92 - i * .2 - (j > h - 3 ? .2 : 0), x + i, y + j, .2)); } b.rect(x - 1, y + 1, 1, h - 1, mix(W[0], INK, .4)); b.rect(x + 4, y + 1, 1, h - 1, mix(W[0], INK, .4)); };
  if (hz) { b.shadow(X + 12, Y + 22, 12, 2, .25); for (const y of [9, 15]) { b.rect(X, Y + y, S, 3, (i, j) => W[[4, 3, 1][j]]); b.rect(X, Y + y + 3, S, 1, mix(W[0], INK, .4)); } for (const x of [2, 10, 18]) pk(X + x, Y + 3, 18); }
  else { b.rect(X + 13, Y, 3, S, (i, j) => { const g = b.get(X + 13 + i, Y + j); return mix(g, [18, 20, 60], .28); }); b.rect(X + 9, Y, 4, S, i => W[[4, 3, 2, 1][i]]); b.rect(X + 8, Y, 1, S, mix(W[0], INK, .4)); b.rect(X + 13, Y, 1, S, mix(W[0], INK, .4)); pk(X + 9, Y + 1, 14); }
}

/* ---------- buildings ---------- */
function windowAt(b, x, y, lit, shut) {
  const G = lit ? R("#e07a28 #ffb23e #ffd86a #fff4b4") : R("#1c2c54 #2f4c80 #4f7cac #a4d4ea");
  if (shut) for (const sx of [x - 6, x + 14]) b.rect(sx, y, 5, 17, (i, j) => tone(R("#123a34 #1d5642 #2f7850 #58a064"), (j % 3 ? .72 : .3) - i * .06, i, j, .1));
  b.rect(x - 1, y - 2, 15, 21, (i, j) => RAMP.white[j < 2 ? 5 : i > 12 ? 2 : 4]); b.rect(x - 2, y - 3, 17, 1, RAMP.white[5]); b.rect(x - 2, y - 2, 17, 1, RAMP.white[2]);
  b.rect(x, y, 13, 17, (i, j) => { if (i === 6 || j === 6) return RAMP.wood[4]; let v = lit ? .85 - Math.hypot(i - 6, j - 10) / 16 : .3 + ((i + j) % 11 < 3 && j < 12 ? .45 : 0) - j * .012; if (i < 3 - (j > 9 ? 1 : 0) || i > 9 + (j > 9 ? 1 : 0)) return lit ? hx(i % 2 ? "#ffe6a0" : "#f0b860") : hx(i % 2 ? "#e8e4ea" : "#b4b0c8"); return tone(G, v, i, j, .3); });
  b.rect(x, y, 13, 1, RAMP.wood[0]); b.rect(x, y, 1, 17, RAMP.wood[1]);
  b.rect(x - 2, y + 18, 17, 4, (i, j) => RAMP.wood[[4, 3, 2, 1][j]]); // flower box
}
function geraniums(b, x, y, snow) { for (let i = 0; i < 17; i++) { const h = 2 + (hash(i, x, 3) * 3 | 0); for (let j = 0; j < h; j++) b.set(x - 2 + i, y + 17 - j, snow ? RAMP.snow[5 - j % 2] : RAMP.leaf[3 - j % 2 + (i % 3 === 0)]); if (!snow && hash(i, x, 6) > .45) { b.set(x - 2 + i, y + 17 - h, hx("#f24a5a")); b.set(x - 1 + i, y + 18 - h, hx("#b42848")); } } }
function building(bd, o = {}) {
  const chapel = bd.kind === "chapel", over = chapel ? 52 : 16, Wd = bd.w * S, R0 = (bd.h - 2) * S + over, H = bd.h * S + over;
  const b = new Buf(Wd, H), wall = RAMP[bd.wall], roof = RAMP[{ red: "red", brown: "brown", grey: "slate" }[bd.roof]], dx = (bd.door[0] - bd.x) * S, sn = o.snow, lit = o.lit;
  // wall
  for (let y = R0; y < H; y++) for (let x = 3; x < Wd - 3; x++) {
    const k = (y - R0) / 48; let v = .84 - x / Wd * .2 - (y - R0 < 7 ? .42 - (y - R0) * .03 : 0) + (vn(x, y, 6, 3) - .5) * .16;
    if (x > Wd - 9) v -= .18; if (x < 5) v += .1;
    if (y > H - 9) { const r = (y - H + 9) / 4 | 0, sx = (x + r * 5) % 10; b.set(x, y, tone(RAMP.stone, .66 - x / Wd * .2 - (!sx || (y - H + 9) % 4 === 0 ? .3 : 0) + (hash((x + r * 5) / 10 | 0, r) - .5) * .2, x, y, .2)); continue; }
    if (x < 10 && bd.kind !== "shop" || x > Wd - 11 && bd.kind !== "shop") { const r = (y - R0) / 7 | 0, wq = r % 2 ? 7 : 5; const ex = x < 10 ? x - 3 : Wd - 4 - x; if (ex < wq) { b.set(x, y, tone(RAMP.white, v + .02 - ((y - R0) % 7 === 6 ? .3 : 0), x, y, .2)); continue; } }
    if (bd.kind === "house" && vn(x, y, 9, 8) > .86 && k > .5) { b.set(x, y, tone(RAMP.red, .55 - (y % 4 === 0 || (x + (y >> 2) * 3) % 6 === 0 ? .2 : 0), x, y)); continue; }
    b.set(x, y, tone(wall, v, x, y, .4));
  }
  // windows
  for (let tx = 0; tx < bd.w; tx++) { const X = tx * S; if (X === dx || bd.kind === "shop" && Math.abs(X - dx) === S) continue; if (tx % 2 === (bd.w % 2 ? 1 : 0) || bd.w <= 4 || bd.kind === "inn" && tx === bd.w - 1) { if (bd.kind === "inn" && Math.abs(X - dx) === S) continue; const wx = X + (chapel ? 5 : 6); windowAt(b, wx, R0 + 13, lit, !chapel); geraniums(b, wx, R0 + 13, sn); } }
  // door
  { const X = dx + 3, Y = R0 + 13; for (let y = 0; y < 33; y++) for (let x = -2; x < 20; x++) { const arch = y < 8 ? Math.sqrt(Math.max(0, 81 - (8 - y) ** 2)) + 2 : 11; if (Math.abs(x - 8.5) > arch) continue; const inn = Math.abs(x - 8.5) < arch - 3 && y > 2; let c = inn ? tone(RAMP.wood, .56 - (x % 4 === 0 ? .28 : 0) - x * .012 + (y > 26 ? -.08 : 0), x, y, .2) : tone(RAMP.stone, .82 - x * .015 - (y % 6 === 0 ? .28 : 0), x, y, .2); if (inn && (y === 11 || y === 24) && x < 13) c = RAMP.iron[2]; b.set(X + x, Y + y, c); } b.rect(X + 13, Y + 17, 2, 3, i => hx(i ? "#b87820" : "#ffdc6a")); b.rect(X - 3, H - 3, 24, 3, (i, j) => RAMP.stone[[5, 4, 2][j]]);
    if (!chapel) { b.rect(X + 5, Y + 4, 8, 4, (i) => lit ? hx("#ffcf62") : hx(i % 3 ? "#3a5a8a" : "#8ac0dc")); } }
  // roof
  const top = over + 1, eave = R0 + 3, rh = eave - top;
  for (let y = top; y < eave; y++) {
    const k = (y - top) / rh, ins = Math.round((1 - k) * 13);
    for (let x = ins; x < Wd - ins; x++) {
      const yy = y - top, r = yy / 6 | 0, ty = yy % 6, off = r % 2 * 4, tx = (x + off) % 8, id = hash((x + off) / 8 | 0, r, 12);
      let v = .74 - k * .2 - x / Wd * .16 + (id - .5) * .2; const cn = tx === 0 || tx === 7;
      if (ty === 0) v -= .3; else if (ty === 5) v += cn ? -.42 : .14; else if (ty === 4 && tx === 0) v -= .3; if (tx === 0 && ty < 4) v -= .16; if (tx === 2 && ty > 1) v += .08;
      if (x - ins < 4) v += .14; if (x > Wd - ins - 6) v -= .22;
      if (sn && (yy < rh + 2 || ty > 2 && id > .5)) { b.set(x, y, tone(RAMP.snow, .86 - k * .16 - x / Wd * .18 + (vn(x, y, 9, 4) - .5) * .28 - (ty === 5 ? .26 : ty === 0 ? .14 : 0) - (tx === 0 ? .1 : 0) - (x > Wd - ins - 6 ? .2 : 0), x, y)); continue; }
      b.set(x, y, tone(roof, v, x, y, .28));
    }
  }
  for (let x = 13; x < Wd - 13; x++) for (let j = 0; j < 4; j++) b.set(x, top - 2 + j, sn ? RAMP.snow[5 - (j > 2)] : tone(roof, [1, .8, .55, .2][j] - (x % 9 === 0 ? .3 : 0), x, j, .1));
  b.rect(0, eave, Wd, 3, (i, j) => RAMP.wood[[4, 2, 0][j]]);
  if (sn) for (let x = 0; x < Wd; x++) { const l = hash(x, 77) > .72 ? 2 + hash(x, 78) * 5 : 0; for (let j = 0; j < 4 + l; j++) b.set(x, eave - 1 + j, RAMP.snow[j < 2 ? 5 : 3 + (j & 1)]); }
  if (!chapel) { // chimney
    const cx = Wd - 40; b.rect(cx, top - 6, 13, 20, (i, j) => tone(RAMP.red, .74 - i * .045 - (j % 4 === 0 ? .3 : 0) - ((i + (j / 4 | 0) % 2 * 3) % 6 === 0 ? .2 : 0), i, j, .2)); b.rect(cx - 1, top - 8, 15, 3, (i, j) => sn && j < 2 ? RAMP.snow[5] : RAMP.stone[5 - j - (i > 9)]); b.rect(cx + 3, top - 8, 7, 1, INK);
    const dm = Wd / 2 - 14 - (bd.kind === "inn" ? 12 : 0), dy = top + rh * .34 | 0; // dormer
    if (rh > 60) { for (let y = 0; y < 24; y++) for (let x = 0; x < 28; x++) { const d = Math.abs(x - 13.5); if (y < 13 ? d > y * 1.1 + 1 : d > 11) continue; if (y < 13 && d > y * 1.1 - 3) { b.set(dm + x, dy + y, sn ? RAMP.snow[x < 14 ? 5 : 3] : roof[x < 14 ? 5 : 2]); continue; } b.set(dm + x, dy + y, tone(wall, .8 - x * .012 - (y < 13 && d > y * 1.1 - 5 ? .3 : 0), x, y)); } b.rect(dm + 9, dy + 10, 10, 11, (i, j) => i === 0 || j === 0 || i === 9 || j === 10 ? RAMP.white[5] : i === 4 || j === 5 ? RAMP.wood[3] : lit ? hx(j < 5 ? "#ffe48a" : "#ffb23e") : hx(i + j < 7 ? "#7ab0d0" : "#2f4c80")); b.rect(dm + 26, dy + 14, 3, 12, (i, j) => mix(b.get(dm + 26 + i, dy + 14 + j), INK, .35)); }
  }
  if (bd.kind === "shop") { const ax = dx - S, aw = S * 3; for (let y = 0; y < 15; y++) for (let x = 0; x < aw; x++) { const st = (x / 8 | 0) % 2, sc = x % 8; if (y > 11 && (sc < y - 11 || sc > 18 - y)) continue; b.set(ax + x, R0 + 5 + y, tone(st ? RAMP.white : RAMP.red, .96 - y * .025 - (y > 10 ? .22 : 0) - (sc === 7 ? .16 : 0), x, y, .2)); } for (let x = 0; x < aw; x++) for (let j = 0; j < 4; j++) if (R0 + 19 + j < H) b.set(ax + x, R0 + 19 + j, INK, .3); for (let i = 0; i < 2; i++) { const X = i ? dx + S + 2 : dx - S + 2; b.rect(X, H - 14, 19, 11, (a, j) => RAMP.wood[j === 0 ? 5 : j % 4 === 3 ? 1 : 3 - (a > 15)]); for (let q = 0; q < 6; q++) b.ball(X + 3 + q * 2.6, H - 15 - q % 2, 2.4, 2.4, i ? RAMP.straw : R("#5a1428 #a8283a #e04a42 #ff9a6a")); } }
  if (bd.kind === "inn") { const X = dx - 21, Y = R0 + 11; b.rect(X, Y, 20, 2, i => RAMP.iron[3 - (i % 5 === 0)]); b.rect(X + 1, Y + 3, 17, 16, (i, j) => tone(RAMP.wood, i < 1 || j < 1 ? .95 : i > 15 || j > 14 ? .3 : .16, i, j, .1)); b.rect(X + 5, Y + 8, 7, 9, i => R("#ffe88a #ffc83a #f0a020 #c87818")[i / 2 | 0]); b.rect(X + 4, Y + 5, 9, 4, (i, j) => hx(j === 3 && i % 3 ? "#e0d8c8" : "#fffaf0")); b.rect(X + 12, Y + 10, 3, 1, hx("#ffc83a")); b.rect(X + 14, Y + 10, 1, 5, hx("#e09a20")); b.rect(X + 12, Y + 15, 3, 1, hx("#c87818")); }
  if (chapel) { // tower with an onion dome
    const tx = dx - 2, tw = 28, t0 = 34; for (let y = t0; y < R0 + 8; y++) for (let x = 0; x < tw; x++) b.set(tx + x, y, tone(RAMP.white, .96 - x / tw * .42 - (x < 3 || x > tw - 4 ? -.05 : .04) - (y < t0 + 4 ? .2 : 0), x, y)); b.rect(tx - 2, t0 - 2, tw + 4, 3, (i, j) => RAMP.white[5 - j]); b.rect(tx - 1, R0 + 7, tw + 2, 2, RAMP.white[2]);
    for (let y = 8; y < t0 - 1; y++) { const k = (y - 8) / 25, w = k < .3 ? 1.5 + k * 6 : 3.3 + 10.5 * Math.sin((k - .3) / .7 * 2.35); for (let x = -w; x <= w; x++) { const X = Math.round(tx + 13.5 + x); b.set(X, y, sn && x / w - k < -.1 ? RAMP.snow[4 + (x < 0)] : tone(R("#173a44 #22585a #358072 #5aa88c #9cd4ae"), .74 - x / w * .5 - (Math.round(x) % 5 === 0 ? .16 : 0), X, y, .3)); } }
    b.rect(tx + 13, 0, 2, 9, i => hx(i ? "#d89020" : "#ffe27a")); b.rect(tx + 10, 2, 8, 2, (i, j) => hx(j ? "#d89020" : "#ffe27a"));
    b.rect(tx + 9, t0 + 8, 10, 15, (i, j) => { if (j < 4 && Math.abs(i - 4.5) > j + 1.5) return RAMP.white[3]; return lit ? hx(j < 8 ? "#ffd86a" : "#f09a38") : tone(R("#141c3c #243a68 #4a74a4"), .7 - j * .05, i, j); }); b.ball(tx + 14, t0 + 17, 3.5, 4, RAMP.straw);
  }
  // outline only on the silhouette sides
  return { b: b.outline(.75), over };
}

/* ---------- people: 18 x 29 templates. 1-4 hair, abc skin, sST shirt, pPQ trousers, kK boots, L belt ---------- */
const BODY = ["....TTSaaaaSSs....", "...TTTSSbbSSSSs...", "..TTSTTSSSSSsSSs..", "..TSsTSSSSSSssSs..", "..TSsTSSSSSSssSs..", "..TSsTSSSSSSssSs..", "..bcsTSSSSSSssba..", "..ab.LLLGGLLL.ba..", ".....PPPPPppp.....", "....QPPPppPPPp....", "....QPPp..PPpp....", "....QPPp..PPpp....", "....KKKk..KKkk....", "...KKKKk..KKKkk...", "...kkkkk..kkkkk..."];
const CAP = ["......222222......", "....2233332222....", "...233443333222...", "..23344433332222..", "..23443333322222..", "..23333333332221.."];
const TPL16 = {
  down: [...CAP, "..23322332233221..", "..232cc22cc22b21..", "..13cccc2cccbb21..", "..1bcEEccccEEbb1..", "..1bcEEccccEEbb1..", "...bccccccccbba...", "...abcccaaccbba...", "....aabbbbbbaa....", ...BODY],
  up: [...CAP, "..23333333333221..", "..23343333333221..", "..23333333332221..", "..13333333322221..", "..12333233222211..", "...122322322211...", "....1122122211....", ".....aabbbaa......", "....TTSSSSSSSs....", "...TTTSSSSSSSSs...", ...BODY.slice(2)],
  right: ["......222222......", "....22333332222...", "...2334433332222..", "..233444333322222.", "..233443333333222.", "..233333333332222.", "..22333332323c2c2.", "..2233333bc2cccc..", "..122333babccccc..", "..12233bbabccEEc..", "..1122bbbbcccEEc..", "...1122bbbcccccb..", "....112abbbcccaa..", "......aaabbbbb....", "......TTSSbb......", ".....TTTSSSSs.....", ".....TTSSSSSSs....", ".....TTsTTSsSs....", ".....TTsTTSsSs....", ".....TTsTTSsSs....", ".....TSsTTSsSs....", ".....LLLbcbLLL....", ".....PPPbbPppp....", ".....QPPPPppp.....", ".....QPPPPppp.....", ".....QPPPppp......", ".....KKKKkkk......", ".....KKKKKkkk.....", ".....kkkkkkkkk...."]
};
function person(look, dir) {
  const base = dir === "left" ? "right" : dir; let g = TPL16[base].map(r => r.split(""));
  const set = (x, y, v) => { if (g[y] && x >= 0 && x < 18) g[y][x] = v; }, front = base === "down", side = base === "right";
  if (look.long) for (let y = 8; y < 18; y++) { if (side) { for (let x = 1; x < 6; x++) if (y < 17 || x < 5) set(x + (y > 13 ? 1 : 0), y, "123321"[(x + y) % 5]); } else { set(1, y, "2"); set(2, y, "3"); set(3, y, y > 12 ? "2" : g[y][3]); set(16, y, "1"); set(15, y, "2"); set(14, y, y > 12 ? "1" : g[y][14]); if (base === "up" && y > 11) for (let x = 3; x < 15; x++) set(x, y, "2332232"[(x * 3 + y) % 7]); } }
  if (look.dress) for (let y = 21; y < 27; y++) { const w = 4.6 + (y - 21) * .55 - (side ? .8 : 0), c = side ? 8.8 : 8.5; for (let x = 0; x < 18; x++) if (Math.abs(x - c) <= w) { const k = (x - c + w) / (2 * w); set(x, y, y === 26 ? "x" : (x + (y > 23 ? 1 : 0)) % 4 === 0 ? "x" : k < .35 ? "Z" : k < .75 ? "X" : "x"); } }
  if (look.apron && base !== "up") for (let y = 17; y < 26; y++) for (let x = side ? 9 : 6; x < (side ? 13 : 12); x++) if (g[y][x] !== ".") set(x, y, y === 21 ? "e" : x % 4 === 3 || y === 25 ? "f" : "w");
  if (look.beard && base !== "up") { const full = look.beard === "full" || look.beard === true; for (let y = full ? 11 : 11; y < (full ? 16 : 12); y++) for (let x = 0; x < 18; x++) if ("abc".includes(g[y][x]) || full && y > 13 && x > 5 && x < 12) { if (side && x < 9) continue; if (!full && (front ? x < 6 || x > 11 : x < 12)) continue; if (front && y === 12 && (x === 8 || x === 9)) { set(x, y, "a"); continue; } if (y === 15 && (x < 7 || x > 10)) continue; set(x, y, x < 8 ? "7" : x < 11 ? "6" : "5"); } if (front && full) { set(3, 10, "6"); set(14, 10, "5"); } }
  if (look.scarf) { for (let y = 0; y < 13; y++) for (let x = 0; x < 18; x++) if ("1234".includes(g[y][x]) && !(front && y > 5 && x > 4 && x < 13)) set(x, y, { 1: "g", 2: "h", 3: "i", 4: "j" }[g[y][x]]); if (front) { for (let y = 9; y < 14; y++) { set(3, y, "i"); set(14, y, "g"); } set(4, 13, "i"); set(13, 13, "h"); for (const x of [7, 8, 9, 10]) set(x, 14, x < 9 ? "j" : "h"); set(6, 15, "i"); set(11, 15, "g"); for (const [x, y] of [[5, 2], [9, 1], [12, 3], [4, 4], [13, 5]]) set(x, y, "w"); } }
  if (look.hat) { const H = ["......gghhgg......", ".....hiiihhgg.....", "....hiijiihhhg....", "....hijiiihhhg....", "....gggggggggg....", ".hiijjiiiiihhhhgg.", "..ghhhhhhhhhggg..."]; H.forEach((s, y) => s.split("").forEach((c, x) => set(x, y, c !== "." ? c : y < 5 ? "." : g[y][x]))); if (look.feather) for (const [x, y, c] of [[13, 3, "R"], [14, 2, "R"], [14, 1, "R"], [15, 0, "r"], [13, 2, "r"], [15, 1, "R"]]) set(x, y, c); }
  if (look.kid) g = g.filter((_, y) => ![17, 19, 23, 24, 25].includes(y));
  const hr = rampOf(look.hair), sk = rampOf(look.skin || "#f0c8a0"), sh = rampOf(look.shirt), pt = rampOf(look.pants), bt = rampOf(look.boots || "#4a3020"), br = rampOf(look.beardCol || look.hair), ht = rampOf(look.hatCol || "#7a6a3a"), dr = rampOf(look.dress || look.pants);
  const K = { 1: hr[0], 2: hr[1], 3: hr[2], 4: hr[4], a: mix(sk[1], sk[2], .35), b: mix(sk[2], sk[1], .22), c: sk[3], E: hx("#241a38"), s: sh[1], S: sh[2], T: sh[3], p: pt[0], P: pt[2], Q: pt[3], k: bt[0], K: bt[3], L: rampOf("#6a4426")[1], G: hx("#ffd25a"), x: dr[1], X: dr[2], Z: dr[3], w: hx("#fffaf0"), f: hx("#c8c4d8"), e: hx("#a8a2c0"), 5: br[1], 6: br[2], 7: br[3], g: ht[1], h: ht[2], i: ht[3], j: ht[4], R: hx("#f2604a"), r: hx("#a82a3c") };
  const b = new Buf(20, g.length + 2); g.forEach((r, y) => r.forEach((ch, x) => { if (K[ch]) b.set((dir === "left" ? 17 - x : x) + 1, y + 1, K[ch]); }));
  // eyes: white glint above, soft cheeks
  const ey = 10, put = (x, y, c) => b.set((dir === "left" ? 17 - x : x) + 1, y + 1, c);
  if (front) { put(5, 9, hx("#fff")); b.set(6, 10, [255, 255, 255]); b.set(12, 10, [255, 255, 255]); put(4, 11, mix(sk[2], [240, 90, 90], .3)); put(13, 11, mix(sk[2], [230, 80, 90], .34)); }
  if (side) { put(14, 9, [255, 255, 255]); put(12, 11, mix(sk[2], [240, 90, 90], .3)); }
  return b.outline(.82);
}
const dog = memo("dog", () => { const b = new Buf(26, 24), F = rampOf("#b0743c"); b.ball(12, 15, 8, 5.4, F); b.post(6, 17, 3, 5, F); b.post(15, 17, 3, 5, F); b.ball(18, 9, 5.5, 5, F); b.ball(22, 11, 2.8, 2.2, rampOf("#e8c898")); b.set(24, 10, INK); b.set(20, 8, INK); b.rect(14, 6, 3, 6, i => F[1 - (i > 1)]); b.ball(4, 10, 1.8, 3.6, F); b.rect(15, 13, 5, 2, (i, j) => hx(j ? "#a02840" : "#f0505a")); return b.outline(); });
const cat = memo("cat", () => { const b = new Buf(22, 24), F = rampOf("#8e90a4"); b.ball(10, 17, 6, 5.5, F); b.ball(10, 9, 5.8, 5, F); b.rect(5, 3, 3, 3, F[2]); b.rect(13, 3, 3, 3, F[1]); b.set(6, 4, hx("#f0a0b0")); b.set(8, 9, hx("#f0e050")); b.set(12, 9, hx("#f0e050")); b.set(10, 11, hx("#f0a0b0")); b.ball(17, 15, 2, 5, F); b.ball(10, 18, 2.5, 3, rampOf("#e8e4ee")); return b.outline(); });

/* ---------- the map ---------- */
function renderMap(m, NP, o = {}) {
  const W = m.w * S, H = m.h * S, b = new Buf(W, H), sn = o.snow, fo = m.theme === "forest";
  const G = (x, y) => m.ground[Math.max(0, Math.min(m.h - 1, y))][Math.max(0, Math.min(m.w - 1, x))], D = (x, y) => (m.deco[y] || [])[x] || " ";
  const sm = (px, py, f) => { const x = (px + .5) / S - .5, y = (py + .5) / S - .5, X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y; return (f(X, Y) * (1 - u) + f(X + 1, Y) * u) * (1 - v) + (f(X, Y + 1) * (1 - u) + f(X + 1, Y + 1) * u) * v; };
  const isD = (x, y) => "=:".includes(G(x, y)) ? 1 : 0, isS = (x, y) => G(x, y) === ":" ? 1 : 0, isW = (x, y) => "~#".includes(G(x, y)) ? 1 : 0;
  const kind = new Uint8Array(W * H), wd = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = (vn(x, y, 6, 21) - .5) * .42 + (hash(x >> 1, y >> 1, 22) - .5) * .1, w = sm(x, y, isW); wd[y * W + x] = w;
    kind[y * W + x] = w + n * .5 > .5 ? 3 : sm(x, y, isS) + n * .3 > .5 ? 2 : sm(x, y, isD) + n > .5 ? 1 : 0;
  }
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : kind[y * W + x], gr = sn ? RAMP.snow : fo ? RAMP.grassF : RAMP.grass;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = at(x, y);
    if (k === 0) {
      let v = (sn ? .46 : .5) + (vn(x, y, 30, 1) - .5) * .42 + (vn(x, y, 8, 2) - .5) * .2;
      if (at(x, y + 1) || at(x, y + 2)) v = at(x, y + 1) ? .12 : .3; else if (at(x, y - 1) || at(x - 1, y)) v += .22;
      b.set(x, y, tone(gr, v, x, y, .5));
    } else if (k === 1) {
      let v = .56 + (vn(x, y, 18, 4) - .5) * .4 + (hash(x, y, 5) > .93 ? .2 : hash(x, y, 6) > .95 ? -.2 : 0);
      if (!at(x, y - 1) || !at(x, y - 2)) v = .12; else if (!at(x, y - 3) || !at(x - 1, y)) v -= .22;
      b.set(x, y, tone(sn ? RAMP.dirtSnow : RAMP.dirt, v, x, y, .5));
    } else if (k === 2) {
      const r = Math.floor(y / 8), o2 = r % 2 * 5 + (hash(r, 3) * 3 | 0), c = Math.floor((x + o2) / 10), lx = (x + o2) % 10, ly = y % 8, id = hash(c, r, 7);
      const cn = (lx < 2 || lx > 8) && (ly < 1 || ly > 6) || lx === 9 && ly > 5; const gap = lx === 0 || ly === 7 || cn;
      let v = .52 + (id - .5) * .26 + (vn(x, y, 40, 9) - .5) * .24 + (ly < 2 || lx === 1 ? .16 : ly > 5 || lx > 8 ? -.14 : 0);
      const rm = id < .22 ? RAMP.warm : id > .74 ? RAMP.cool : RAMP.stone;
      if (gap) { const ms = vn(x, y, 16, 31) > .62; b.set(x, y, sn ? RAMP.snow[3] : ms ? RAMP.grass[1 + (hash(x, y) > .6)] : RAMP.stone[1]); }
      else if (sn && vn(x, y, 13, 14) + (hash(x, y, 3) - .5) * .1 > .56) b.set(x, y, tone(RAMP.snow, .8 + (id - .5) * .1, x, y)); else b.set(x, y, tone(rm, v, x, y, .3));
      if (at(x, y - 1) < 2 || at(x, y - 2) < 2) if (!at(x, y - 1)) b.set(x, y, RAMP.stone[1]);
    } else {
      const dp = wd[y * W + x]; let bank = 0; for (let j = 1; j <= 7; j++) if (at(x, y - j) !== 3) { bank = 8 - j; break; }
      if (bank > 2) { b.set(x, y, tone(fo ? RAMP.bark : RAMP.warm, .2 + bank * .08 + (hash(x >> 2, bank >> 1) - .5) * .3, x, y)); continue; }
      let v = .74 - dp * .4 + (vn(x, y, 14, 8) - .5) * .24; const rp = vn(x, y * 3.2, 9, 15); if (rp > .74) v += .3; else if (rp < .2) v -= .12;
      if (bank) { b.set(x, y, sn ? RAMP.snow[5] : RAMP.water[5]); continue; } if (at(x - 1, y) !== 3 || at(x + 1, y) !== 3 || at(x, y + 1) !== 3) { b.set(x, y, RAMP.water[5]); continue; }
      b.set(x, y, tone(fo ? RAMP.water.map(c => mix(c, [20, 70, 70], .35)) : RAMP.water, v, x, y, .4));
      if (hash(x, y, 55) > .9985) { b.set(x, y, [255, 255, 255]); b.set(x - 1, y, RAMP.water[5]); b.set(x + 1, y, RAMP.water[5]); }
    }
  }
  // grass tufts, clover, leaf litter, pebbles
  for (let cy = 0; cy < H; cy += 7) for (let cx = 0; cx < W; cx += 8) {
    const x = cx + (hash(cx, cy, 1) * 7 | 0), y = cy + (hash(cx, cy, 2) * 6 | 0), q = hash(cx, cy, 3), k = at(x, y); if (at(x - 2, y - 3) !== k || at(x + 3, y + 3) !== k) continue;
    if (k === 0 && q < (sn ? .1 : .4)) { const g = fo ? RAMP.grassF : RAMP.grass; for (const [dx, dy, i] of [[0, 0, 1], [0, -1, 3], [-1, -2, 5], [1, 0, 1], [1, -1, 4], [1, -2, 5], [1, -3, 5], [2, 0, 0], [2, -1, 2], [3, -2, 4], [3, -1, 2]]) b.set(x + dx, y + dy, g[i]); }
    else if (k === 0 && fo && !sn && q > .72) { const c = q > .86 ? "#c87838" : "#a85a34"; b.set(x, y, hx(c)); b.set(x + 1, y, hx(c)); b.set(x + 1, y + 1, hx("#6a3a2c")); b.set(x, y - 1, hx("#e8a050")); }
    else if (k === 0 && !sn && q > .93) { b.set(x, y, hx("#fff8f0")); b.set(x + 1, y, hx("#ffd84a")); b.set(x + 2, y, hx("#fff8f0")); b.set(x + 1, y - 1, hx("#fff8f0")); b.set(x + 1, y + 1, hx("#d8d0e0")); }
    else if (k === 1 && q > .72) { b.set(x, y, RAMP.stone[4]); b.set(x + 1, y, RAMP.stone[3]); b.set(x, y + 1, RAMP.dirt[1]); b.set(x + 1, y + 1, RAMP.dirt[1]); if (q > .88) { b.set(x + 2, y, RAMP.stone[2]); b.set(x + 1, y - 1, RAMP.stone[5]); b.set(x + 2, y + 1, RAMP.dirt[1]); } }
  }
  // flat and tall things
  const L = [], add = (sp, x, y, base, sh, flip) => L.push({ sp, x, y, base, sh, flip }), lights = [];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const d = D(x, y), X = x * S, Y = y * S, cx = X + 12, bs = Y + S, h = hash(x, y, 60), jx = (hash(x, y, 61) - .5) * 6, jy = (hash(x, y, 62) - .5) * 4;
    if (d === "T") add(tree(h < .3 ? 2 : h < .65 ? 1 : 0, sn), cx - 19 + jx, bs - 46 + jy, bs + jy, [cx + 3 + jx, bs - 2 + jy, 14, 5]);
    if (d === "t") add(pine(h < .5 ? 1 : 0, sn), cx - 17 + jx, bs - 50 + jy, bs + jy, [cx + 3 + jx, bs - 2 + jy, 13, 4.5]);
    if (d === "L") { add(linden(sn), X + 24 - 39, Y + 48 - 84, Y + 46, [X + 28, Y + 43, 32, 9]); }
    if (d === "l") { add(lamp(o.lit), cx - 10, bs - 45, bs, [cx + 2, bs - 2, 7, 2.5]); lights.push([cx, bs - 36, 58, 1]); }
    if (d === "W") add(well(sn), cx - 17, bs - 47, bs, [cx + 3, bs - 3, 18, 5]);
    if (d === "b") add(bush(sn, h < .5 ? 1 : 2), cx - 13, bs - 21, bs, [cx + 2, bs - 3, 12, 4]);
    if (d === "r") add(rock(sn), cx - 12, bs - 19, bs, [cx + 2, bs - 3, 11, 4]);
    if (d === "n") add(bench(sn), cx - 13, bs - 22, bs, [cx + 1, bs - 2, 12, 3]);
    if (d === "s") add(sign(sn), cx - 13, bs - 25, bs, [cx + 2, bs - 2, 7, 2.5]);
    if (d === "k") add(barrel, cx - 11, bs - 27, bs, [cx + 2, bs - 2, 10, 3.5]);
    if (d === "c") add(crate, cx - 12, bs - 25, bs, [cx + 2, bs - 2, 12, 3]);
    if (d === "u") add(stump, cx - 13, bs - 23, bs, [cx + 2, bs - 2, 12, 3.5]);
    if (d === "*" && !sn) add(flowers(h * 9 | 0), X, Y, Y + 2);
    if ("fg".includes(d) && d !== "g") fenceAt(b, X, Y, ["fg".includes(D(x - 1, y)), "fg".includes(D(x + 1, y))], sn);
    if (d === "e") for (const [a, q] of [[-9, -5], [-5, -10], [0, -12], [5, -10], [9, -5], [-10, 0], [10, 0]]) for (let i = 0; i <= 10; i++) { const px = cx + a * i / 10, py = Y + 18 + q * i / 10 + i * i * .035; b.set(px, py, RAMP.leaf[2 + (i > 4) + (i > 7)]); if (i % 2) { b.set(px, py - 1, RAMP.leaf[4 + (a < 0)]); b.set(px, py + 1, RAMP.leaf[1]); } }
    if (d === "R") for (const rx of [3, 7, 12, 17, 20]) { const hh = 12 + hash(x, y, rx) * 8 | 0; for (let i = 0; i < hh; i++) b.set(X + rx + (i > hh * .7 ? 1 : 0), Y + 22 - i, RAMP.grassF[2 + (i > 6) + (i > 11)]); b.rect(X + rx + 1, Y + 20 - hh, 2, 5, (i) => RAMP.wood[2 - i]); }
  }
  for (const bd of m.buildings || []) { const r = building(bd, o); add(r.b, bd.x * S, bd.y * S - r.over, (bd.y + bd.h) * S, null); L[L.length - 1].bd = bd; for (let tx = 0; tx < bd.w; tx++) if (o.lit && (tx % 2 === (bd.w % 2 ? 1 : 0))) lights.push([bd.x * S + tx * S + 12, (bd.y + bd.h) * S - 22, 40, .8]); }
  for (const n of NP) { const sp = n.sp, x = n.x * S + 12 - sp.w / 2, y = (n.y + 1) * S - sp.h - 1; add(sp, x, y, (n.y + 1) * S + .5, [n.x * S + 13, (n.y + 1) * S - 3, n.r || 8, 3]); }
  for (const it of L) if (it.sh) b.shadow(...it.sh);
  for (const it of L) if (it.bd) { const bd = it.bd, X = (bd.x + bd.w) * S, Y1 = (bd.y + bd.h) * S; for (let y = bd.y * S + 26; y < Y1 + 4; y++) for (let x = X - 3; x < X + 9 - Math.max(0, (bd.y * S + 38 - y)); x++) b.set(x, y, [18, 20, 60], .3); for (let x = bd.x * S + 3; x < X; x++) for (let j = 0; j < 4; j++) b.set(x, Y1 + j, [18, 20, 60], .3); }
  L.sort((p, q) => p.base - q.base); for (const it of L) b.draw(it.sp, it.x, it.y, it.flip);
  for (const bd of m.buildings || []) if (bd.kind !== "chapel") { const sx = (bd.x + bd.w) * S - 34, sy = bd.y * S - 12; for (let i = 0; i < 5; i++) { const r = 2.5 + i * 1.1, X = sx + Math.sin(i * 1.2) * 3 + i * 2, Y = sy - i * 6; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y < r * r) b.set(X + x, Y + y, x + y < -r * .3 ? [255, 255, 255] : [214, 220, 236], .5 - i * .08); } }
  if (o.dusk) { // blue evening, warm lamplight in stepped rings
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let l = 0; for (const [X, Y, r, p] of lights) { const q = 1 - Math.hypot(x - X, (y - Y - 10) * 1.15) / r; if (q > 0) l += q * p; }
      l = Math.min(1, Math.floor((l + BAY[(y & 3) * 4 + (x & 3)] * .12) * 7) / 7); l = Math.max(0, l);
      const c = b.get(x, y); if (GLOW.has(c.join())) continue;
      const g = (c[0] * .3 + c[1] * .5 + c[2] * .2) / 255, k = .8 + g * g * .34; b.set(x, y, [c[0] * (.40 * k + l * .70) + 6 + l * 20, c[1] * (.50 * k + l * .46) + 8 + l * 8, c[2] * (.72 * k - l * .1) + 18 * (1 - l)]);
    }
  }
  return b;
}
function snowfall(c, w, h) { for (let i = 0; i < 150; i++) { const x = hash(i, 1) * w | 0, y = hash(i, 2) * h | 0, s = hash(i, 3); c.fillStyle = s > .5 ? "#ffffff" : "#c4d4f4"; if (s > .86) { c.fillRect(x, y + 1, 3, 1); c.fillRect(x + 1, y, 1, 3); } else c.fillRect(x, y, s > .5 ? 2 : 1, s > .5 ? 2 : 1); } }

/* ---------- battle: Hejkal in the forest ---------- */
function hejkal() {
  const b = new Buf(112, 118), F = RAMP.fur, cx = 56;
  const twig = (x, y, a, l, w) => { for (let i = 0; i < l; i++) { const X = x + Math.cos(a) * i, Y = y + Math.sin(a) * i, ww = Math.max(1, Math.round(w * (1 - i / l * .7))); for (let k = 0; k < ww; k++) b.set(X + k, Y, RAMP.bark[Math.max(1, 5 - k - (i % 5 === 0))]); if (w > 1 && i && i % 8 === 0) twig(X, Y, a + (i % 16 ? .8 : -.8), l * .38, w - 1.4); } if (w <= 2) for (const [p, q, c] of [[0, 0, 4], [1, -1, 5], [2, 0, 3], [1, 1, 2], [-1, 0, 3], [0, -1, 5]]) b.set(x + Math.cos(a) * l + p, y + Math.sin(a) * l + q, RAMP.leaf[c]); };
  twig(40, 26, -2.05, 27, 4); twig(69, 26, -1.1, 27, 4);
  const shapes = [[56, 72, 33, 38], [56, 40, 22, 22], [25, 76, 11, 29], [87, 76, 11, 29], [42, 104, 12, 11], [70, 104, 12, 11]];
  const st = []; for (let i = 0; i < 5200; i++) { const s = shapes[i % 11 < 5 ? 0 : i % 11 < 7 ? 1 : 2 + i % 4], a = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)), nx = Math.cos(a) * r, ny = Math.sin(a) * r; st.push([s[0] + nx * s[2], s[1] + ny * s[3], nx, ny, i, shapes.indexOf(s)]); }
  const ord = [4, 5, 2, 3, 0, 1]; st.sort((p, q) => { const A = p[5] < 2 ? p[5] + 2 : p[5] < 4 ? 4 : 0, B2 = q[5] < 2 ? q[5] + 2 : q[5] < 4 ? 4 : 0; return A - B2 || q[1] - p[1]; });
  for (const [x, y, nx, ny, i, si] of st) { const g = -.5 * (x - cx) / 40 - .4 * (y - 62) / 55, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); let v = .38 + g * .46 - (si > 1 && si < 4 ? 0 : si === 0 && Math.abs(x - cx) > 23 ? .16 : 0) + (-.42 * nx - .5 * ny + .34 * nz) * .42 + (hash(i, 5) - .5) * .3; const len = 4 + hash(i, 6) * 5, sw = nx * .35 + (hash(i, 7) - .5) * .4; for (let k = 0; k < len; k++) b.set(x + sw * k, y + k, tone(F, v - (k > len - 2 ? .22 : 0) + (k < 1 ? .1 : 0), x, y, .1)); }
  // face hollow
  for (let y = -17; y <= 17; y++) for (let x = -17; x <= 17; x++) { const q = (x / 16) ** 2 + (y / 15) ** 2; if (q < 1 - hash((x + 30) >> 1, 3, 4) * .12) b.set(cx + x, 46 + y, tone(R("#0a0c18 #101a22 #182a2a #233c34"), q * .95, x + 40, y + 40)); }
  for (const s of [-1, 1]) { const ex = cx + s * 7; for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const q = Math.hypot(x, y * 1.2); if (q < 7) b.set(ex + x, 42 + y, [255, 190, 50], q < 5 ? .26 : .12); } b.ball(ex, 42, 4.2, 3.5, R("#e07818 #ffb428 #ffe25a #fffbd0")); b.rect(ex - (s > 0), 40, 2, 5, hx("#3a1420")); b.set(ex - 2, 40, [255, 255, 255]); for (let k = -5; k <= 5; k++) for (let j = 0; j < 2; j++) b.set(ex + k, 37 + j + Math.round(-s * k * -.32 * -1), F[2 - j]); }
  for (let y = -6; y <= 6; y++) for (let x = -7; x <= 7; x++) if ((x / 7) ** 2 + (y / 6) ** 2 < 1) b.set(cx + x, 55 + y, y > 2 ? hx("#a83848") : hx("#2a0a1c")); for (const x of [-4, -1, 2]) { b.rect(cx + x, 50, 2, 3, hx("#f0ecc8")); } b.set(cx - 3, 59, hx("#f0ecc8")); b.set(cx + 3, 59, hx("#f0ecc8"));
  // tuft over the brow, moss, mushrooms, claws
  for (let i = 0; i < 190; i++) { const x = cx - 20 + hash(i, 11) * 40, y = 21 + hash(i, 12) * 9 + Math.abs(x - cx) * .3; for (let k = 0; k < 6; k++) b.set(x + (x < cx ? -.25 : .25) * k, y + k, tone(F, .82 - (x - cx) / 70 - k * .07 + (hash(i, 13) - .5) * .25, x | 0, k)); }
  for (const [x, y, r] of [[27, 49, 5], [20, 54, 3.5], [82, 52, 4]]) { b.post(x - 1, y, 3, 6, RAMP.white); b.ball(x, y - 1, r, r * .7, RAMP.red); b.set(x - 2, y - 2, [255, 250, 235]); b.set(x + 1, y - 1, [255, 250, 235]); }
  for (const s of [22, 86]) for (const k of [-5, -1, 3, 7]) for (let j = 0; j < 6; j++) b.set(s + k + (j > 3 ? (s < 50 ? 1 : -1) : 0), 104 + j - Math.abs(k - 1) * .4, RAMP.white[Math.max(1, 5 - j)]);
  return b.outline(.85);
}
function battle(hero, w = 240, h = 184) {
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
  // ground
  const gg = R("#12382f #1b4c37 #29663e #3f8246 #66a04c #9cc25e #d4e084");
  for (let y = hz; y < h; y++) for (let x = 0; x < w; x++) { const e = hz + 3 + vn(x, 0, 18, 6) * 5; if (y < e) continue; const p = (y - hz) / (h - hz); let v = .5 + (vn(x, y * 2.2, 26, 3) - .5) * .5 - p * .1 - Math.abs(x - 110) / 420; const l = 1 - Math.hypot((x - 122) / 104, (y - 146) / 30); if (l > 0) v += l * .28; b.set(x, y, tone(gg, v, x, y, .6)); }
  for (let i = 0; i < 520; i++) { const y = hz + 8 + Math.sqrt(hash(i, 31)) * (h - hz - 8) | 0, x = hash(i, 32) * w | 0, p = (y - hz) / (h - hz), l = 2 + p * 4; const lit = 1 - Math.hypot((x - 122) / 104, (y - 146) / 30) > 0; for (let k = 0; k < l; k++) b.set(x + (i % 3 - 1) * k * .3, y - k, gg[Math.min(6, 2 + (k > 1) + (k > l - 2) + (lit ? 1 : 0))]); b.set(x + 1, y, gg[1]); }
  // framing trunks and ferns
  const trunk = (X, W2, sd) => { for (let y = 0; y < h - 34; y++) { const e = y > h - 62 ? ((y - h + 62) / 28) ** 2 * 10 : 0; for (let x = -W2 - e; x <= W2 + e; x++) b.set(X + x, y, tone(R("#120e1e #221a26 #3a2a2e #56403a #7a5e48 #a08258"), .74 - (x + W2) / (2 * W2) * .72 + (vn((x + 90) * 2.2, y, 7, sd) - .5) * .55, x + 90 | 0, y, .3)); } };
  trunk(-2, 15, 3); trunk(233, 17, 6);
  const fern = (X, Y, sc) => { for (const a of [-7, 7, -4.4, 4.4, -2, 2, 0]) for (let i = 0; i < 22 * sc; i++) { const px = X + a * i * .15, py = Y - i * (1.25 - Math.abs(a) * .1) + i * i * .028 / sc; const c = Math.min(5, 1 + (i / 5 | 0) + (a < 0 ? 1 : 0)); b.set(px, py, RAMP.leaf[c]); if (i % 2) { b.set(px - 1, py + 1, RAMP.leaf[Math.max(0, c - 1)]); b.set(px + 1, py + 1, RAMP.leaf[Math.max(0, c - 1)]); b.set(px + 1, py - 1, RAMP.leaf[c]); } } };
  fern(20, 150, 1.2); fern(214, 152, 1.3); fern(38, 116, .7); fern(190, 118, .7);
  b.shadow(144, 157, 46, 9, .42); const hk = hejkal(); b.draw(hk, 88, 44);
  b.shadow(55, 166, 12, 4, .4); b.draw(hero, hero.h > 31 ? 45 : 44, hero.h > 31 ? 131 : 137);
  for (let i = 0; i < 4; i++) { const X = 76 + i, Y = 0; } // wooden sword
  for (let i = 0; i < 15; i++) { b.set(63 + i * .62, 158 - i, RAMP.wood[5]); b.set(64 + i * .62, 158 - i, RAMP.wood[3]); b.set(65 + i * .62, 158 - i, INK); b.set(62 + i * .62, 158 - i, INK); } b.rect(61, 156, 7, 2, (i, j) => RAMP.wood[j ? 1 : 4]);
  fern(14, 186, 1.5); fern(96, 192, 1); fern(226, 188, 1.6);
  for (let i = 0; i < 26; i++) { const x = 20 + hash(i, 71) * 200, y = 14 + hash(i, 72) * 130; b.set(x, y, [255, 252, 200], .85); if (i % 4 === 0) { b.set(x + 1, y, [255, 240, 150], .5); b.set(x, y + 1, [255, 240, 150], .5); } }
  return b;
}
return { S, Buf, RAMP, rampOf, mix, hx, renderMap, person, dog, cat, crystal, battle, snowfall, hejkal };
})();
