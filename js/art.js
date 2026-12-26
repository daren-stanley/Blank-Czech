/* Vzpomínky – scenery, painted in code. Tiles are 24 x 24: ten across fill 240 px, about what a SNES showed.
   Everything is painted per pixel from hue-shifted colour ramps, lit from the top left. Our own designs. */
"use strict";
const T = 24;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; };
function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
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
  cream: R("#94806c #b89c80 #d6bc98 #e8d4b0 #f4e6c8 #fdf6e2"),
  mint: R("#4e7a74 #6a9c8c #8cbca4 #acd4b8 #cce8cc #e8f8e2"),
  pink: R("#94586a #b87682 #d6989a #e8b4b0 #f4d0c6 #fdeae0"),
  blue: R("#4e6490 #6a84ac #8ca8c8 #accade #cce2ee #e8f6fa"),
  iron: R("#14141e #22242f #363a48 #525868 #7c8494 #b4bcc8"),
  dry: R("#7a6a34 #94803a #b09a48 #c8b058 #dcc66c #ecdc8c"),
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
  /* the finished picture as a canvas, made once */
  get cv() { return this._cv || (this._cv = this.canvas()); }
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
  if (bd.clock) { const cx = dx + 12, cy = 48; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const q = Math.hypot(x, y); if (q < 8.5) b.set(cx + x, cy + y, q > 7 ? hx(x + y < 0 ? "#ffe27a" : "#b87820") : q > 5.4 && (!x || !y) ? INK : lit ? hx("#fff2b8") : hx("#fffaf0")); } b.rect(cx, cy - 5, 1, 6, INK); b.rect(cx, cy, 4, 1, INK); }
  if (bd.mark) markAt(b, bd.mark, dx + 3, bd.kind === "shop" ? R0 - 9 : R0 - 2);
  // outline only on the silhouette sides
  return { b: b.outline(.75), over };
}


/* ---------- the market town ---------- */
const fountain = snow => memo("V" + snow, () => { // a stone basin, a bowl on a pillar, and a fish on top
  const b = new Buf(56, 66), WT = RAMP.water;
  for (let y = 40; y < 62; y++) for (let x = 3; x < 53; x++) { const e = y > 55 ? (y - 55) * 1.2 : 0; if (x < 3 + e || x > 52 - e) continue; const r = (y - 40) / 6 | 0, sx = (x + r % 2 * 6) % 12; let v = .86 - (x - 3) / 50 * .55 + (hash((x + r % 2 * 6) / 12 | 0, r, 8) - .5) * .18; if (!sx || (y - 40) % 6 === 5) v -= .28; b.set(x, y, tone(RAMP.stone, v, x, y, .3)); }
  for (let y = 31; y < 50; y++) for (let x = 2; x < 54; x++) { const q = ((x - 27.5) / 25.5) ** 2 + ((y - 40) / 8.5) ** 2; if (q > 1) continue; b.set(x, y, q > .78 ? (snow && y < 43 ? RAMP.snow[5 - (x > 34)] : tone(RAMP.stone, .98 - x / 90, x, y, .2)) : tone(WT, .42 + (vn(x, y * 2.4, 7, 3) - .5) * .7 + (y - 40) * .02, x, y, .4)); }
  b.post(24, 20, 8, 24, RAMP.stone, { n: .16 }); b.rect(22, 41, 12, 3, (i, j) => RAMP.stone[4 - j - (i > 8)]);
  for (let y = 16; y < 26; y++) for (let x = 10; x < 46; x++) { const dx = (x - 27.5) / 17.5, q = dx * dx + ((y - 18) / (y < 18 ? 3 : 7)) ** 2; if (q < 1) b.set(x, y, y < 18 ? WT[4 - (q > .5)] : tone(RAMP.stone, .9 - (y - 18) * .08 - (x - 10) / 70, x, y, .25)); } b.rect(11, 17, 34, 2, (i, j) => snow && !j ? RAMP.snow[5] : RAMP.stone[5 - j - (i > 24)]);
  for (let k = 0; k < 15; k++) { const a = k / 14, w = Math.sin(a * 3.1) * 3.6 + (k < 3 ? 3 - k : 0) + .6, X = 28 + Math.sin(a * 4) * 2.5; for (let x = -w; x <= w; x++) b.set(X + x, 3 + k, tone(R("#2a5a5e #3a7f7a #5aa894 #8ccfae #c8f0cc"), .78 - x / w * .4 - (k % 3 === 0 ? .14 : 0), x + 40 | 0, k, .2)); } b.set(26, 13, INK); b.rect(25, 16, 7, 2, RAMP.stone[2]);
  for (const [x, y, h] of [[12, 24, 16], [43, 24, 16], [20, 26, 15], [35, 26, 15]]) for (let j = 0; j < h; j++) if ((j + x) % 5) b.set(x + (j > h * .6 ? 0 : 0), y + j, j % 3 ? WT[5] : [255, 255, 255], .85);
  return b.outline(.7);
});
const stall = (v, snow) => memo("S" + v + snow, () => { // a striped roof over a table of goods
  const b = new Buf(52, 52), C = [RAMP.red, RAMP.leaf, RAMP.slate][v % 3];
  for (const x of [4, 45]) b.post(x, 14, 3, 35, RAMP.wood); b.rect(5, 33, 42, 15, (i, j) => tone(RAMP.wood, j < 2 ? .95 : .52 - (i % 7 === 0 ? .26 : 0) - (j > 12 ? .16 : 0), i, j, .2)); b.rect(3, 31, 46, 3, (i, j) => RAMP.wood[[5, 4, 2][j]]);
  b.rect(7, 18, 38, 13, (i, j) => mix(INK, C[1], .3 + j * .02));
  if (v % 3 === 0) { // toys: a horse, a bear, a train
    b.rect(10, 24, 9, 4, hx("#c8843a")); b.rect(17, 20, 3, 6, hx("#c8843a")); b.rect(18, 20, 4, 3, hx("#d89a4c")); for (const x of [10, 13, 17]) b.rect(x, 28, 2, 3, hx("#8a5226")); b.rect(16, 20, 1, 5, hx("#7a3a24")); b.set(20, 21, INK); b.rect(12, 23, 4, 2, hx("#d83a3a"));
    b.ball(27, 27, 3.6, 3.8, rampOf("#a8703c")); b.ball(27, 21.5, 3, 2.8, rampOf("#a8703c")); b.set(24, 19, hx("#a8703c")); b.set(30, 19, hx("#a8703c")); b.set(26, 21, INK); b.set(28, 21, INK);
    b.rect(34, 26, 9, 4, hx("#2f7fe0")); b.rect(39, 22, 4, 4, hx("#d83a3a")); b.rect(35, 22, 2, 4, INK); for (const x of [35, 38, 41]) b.rect(x, 30, 2, 1, hx("#ffd25a"));
  } else for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) b.ball(10 + i * 4, 29 - k * 4 + (i % 2), 2.6, 2.6, v % 3 === 1 ? (i < 3 ? R("#5a1428 #a8283a #e04a42 #ff9a6a") : i < 6 ? RAMP.straw : R("#2a5a2a #4a8a3a #7ab84a #b8e07a")) : (i < 5 ? RAMP.yellow : R("#6a3a1a #a8622a #e08a3a #ffb868")));
  for (let y = 0; y < 18; y++) for (let x = 0; x < 52; x++) { const st = (x / 6.5 | 0) % 2, sc = x % 6.5; if (y > 14 && (sc < y - 14 || sc > 20 - y)) continue; if (y < 5 && (x < 5 - y || x > 46 + y)) continue; if (snow && y < 6 + hash(x >> 1, 5) * 3) { b.set(x, y, tone(RAMP.snow, .92 - y * .04 - x / 200, x, y)); continue; } b.set(x, y, tone(st ? RAMP.white : C, .95 - y * .022 - (y > 12 ? .2 : 0) - (sc > 5.4 ? .14 : 0), x, y, .2)); }
  return b.outline();
});
const busStop = snow => memo("H" + snow, () => { const b = new Buf(22, 46), Y = R("#94601c #d09020 #f4c030 #ffe27a"); b.post(9, 12, 3, 32, RAMP.iron); for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const q = Math.hypot(x, y); if (q < 8.4) b.set(10 + x, 10 + y, q > 6.8 ? Y[2 - (x + y > 4)] : hx("#2a4a9a")); } b.rect(6, 7, 9, 6, (i, j) => j === 5 ? (i % 6 === 1 || i % 6 === 2 ? INK : hx("#2a4a9a")) : j > 0 && j < 3 && i % 3 ? hx("#7ab0e8") : [255, 255, 255]); b.rect(5, 22, 11, 9, (i, j) => i === 0 || j === 0 ? RAMP.white[5] : j % 2 ? RAMP.white[4] : RAMP.stone[2]); if (snow) b.rect(5, 1, 11, 2, i => RAMP.snow[5 - (i > 7)]); return b.outline(); });
const planter = snow => memo("p" + snow, () => { const b = new Buf(24, 24); b.rect(3, 13, 18, 9, (i, j) => tone(RAMP.stone, .86 - i * .03 - (j < 2 ? -.1 : j > 7 ? .3 : 0) - (j === 2 ? .3 : 0), i, j, .2)); for (let i = 0; i < 9; i++) { const x = 4 + i * 2, h = 4 + hash(i, 3) * 5 | 0; for (let j = 0; j < h; j++) b.set(x, 13 - j, RAMP.leaf[2 + (j > 2) + (i % 2)]); const c = hx(["#f24a7a", "#b05ae0", "#ffd23a"][i % 3]); b.rect(x - 1, 12 - h, 3, 2, c); b.set(x, 11 - h, mix(c, [255, 255, 255], .5)); } if (snow) b.rect(3, 12, 18, 2, i => RAMP.snow[5 - (i % 5 === 0)]); return b.outline(); });
/* the fields: standing wheat (stubble once it snows) and a wayside shrine */
const wheat = (v, snow) => memo("i" + v + snow, () => {
  const b = new Buf(30, 38), n = snow ? 17 : 34, St = RAMP.straw;
  for (let i = 0; i < n; i++) {
    const x = 2 + i / n * 25 + hash(i, v, 1) * 2, y0 = 26 + hash(i, v, 2) * 10, h = snow ? 5 + hash(i, v, 3) * 5 : 17 + hash(i, v, 3) * 9, ln = (hash(i, v, 4) - .5) * .28, sh = hash(i, v, 5);
    for (let k = 0; k < h; k++) b.set(x + ln * k, y0 - k, St[Math.min(4, (k < 4 ? 0 : k < h * .5 ? 1 : 2) + (sh > .6 ? 1 : 0))]);
    if (snow) { b.set(x + ln * h, y0 - h, RAMP.snow[5]); b.set(x + ln * h + 1, y0 - h, RAMP.snow[4]); continue; }
    const X = x + ln * h, Y = y0 - h; for (let k = 0; k < 6; k++) { b.set(X, Y - k + 1, St[k > 3 ? 5 : 4]); b.set(X + (k % 2 ? 1 : -1), Y - k + 1, St[k % 2 ? 3 : 5]); } if (sh > .5) b.set(X, Y - 6, St[4]);
  }
  if (snow) for (let i = 0; i < 26; i++) for (let j = 0; j < 4 + hash(i, v) * 2; j++) b.set(2 + i, 33 + j, tone(RAMP.snow, .8 - j * .08, i, j));
  else if (v === 2) for (const [x, y] of [[8, 16], [20, 22]]) { b.rect(x, y, 3, 2, hx("#e8383a")); b.set(x + 1, y - 1, hx("#ff7a62")); b.set(x + 1, y + 1, INK); }
  return b.outline(.6);
});
const shrine = snow => memo("I" + snow, () => { // boží muka: a white pillar with a niche and a little roof
  const b = new Buf(30, 60); b.rect(5, 50, 20, 7, (i, j) => tone(RAMP.stone, .9 - i * .025 - (j > 4 ? .3 : 0), i, j)); b.post(9, 26, 12, 25, RAMP.white); b.rect(8, 24, 14, 3, i => RAMP.white[5 - (i > 9) * 2]);
  b.rect(6, 10, 18, 15, (i, j) => tone(RAMP.white, .95 - i * .03, i, j, .2)); b.rect(10, 12, 9, 11, (i, j) => (j < 2 && (i < 2 - j || i > 6 + j)) ? RAMP.white[4] : mix(hx("#2a5a9a"), hx("#6ab0e8"), j / 12)); b.rect(14, 14, 2, 8, RAMP.wood[4]); b.rect(12, 16, 6, 2, RAMP.wood[4]);
  for (let j = 0; j < 9; j++) { const w = 2 + j * 1.25; for (let x = Math.ceil(15 - w); x < 15 + w; x++) b.set(x, 2 + j, snow && j < 6 ? tone(RAMP.snow, .9 - (x - 15) / 30, x, j) : tone(RAMP.red, .8 - (x - 15) / 26 - (j % 3 === 2 ? .2 : 0), x, j)); }
  b.rect(14, 0, 2, 3, hx("#ffd25a")); for (const x of [7, 21]) { b.rect(x, 46, 1, 5, RAMP.leaf[2]); b.rect(x - 1, 44, 3, 3, hx(snow ? "#d8e6f6" : "#e8383a")); } return b.outline(.75); });
/* the little picture over a door that says what the building is */
const MARKS = {
  bread: ["..yyyyyy..", ".yYYyYYyo.", "yYyYYyYYyo", "yyyyyyyyoo", ".oooooooo."], cup: ["..w..w....", "...w..w...", "rrrrrrr...", "rrrrrrrrr.", "rrrrrrr.r.", "rrrrrrrrr.", ".rrrrr...."],
  cross: ["...ggg....", "...ggg....", ".ggggggg..", ".ggggggg..", ".ggggggg..", "...ggg....", "...ggg...."], book: ["bbbb.bbbb.", "bwwwbwwwb.", "bkkwbwkkb.", "bwwwbwwwb.", "bkkwbwkkb.", "bbbbbbbbb."],
  letter: ["wwwwwwwwww", "wrwwwwwwrw", "wwrwwwwrww", "wwwrwwrwww", "wwwwrrwwww", "wwwwwwwwww"], abc: ["..r....bb.", ".r.r...b.b", ".rrr...bb.", ".r.r...b.b", ".r.r...bb."], crown: ["y...y...y.", "yy.yyy.yy.", "yyyyyyyyy.", "yryyyyyry.", "ooooooooo."]
};
function markAt(b, kind, x, y) {
  const K = { y: hx("#f0b850"), Y: hx("#ffe09a"), o: hx("#b87820"), r: hx("#d83a3a"), w: [255, 250, 240], g: hx("#2f9a50"), b: hx("#2f66c8"), k: hx("#8a94b0") }, g = MARKS[kind];
  b.rect(x, y, 18, 13, (i, j) => (i === 0 || i === 17) && (j === 0 || j === 12) ? RAMP.wood[1] : i === 0 || j === 0 ? RAMP.wood[5] : i === 17 || j === 12 ? RAMP.wood[1] : hx(kind === "letter" ? "#f4c030" : kind === "cup" ? "#6a4632" : kind === "crown" ? "#7a2030" : "#fff6e2"));
  g.forEach((r, j) => [...r].forEach((c, i) => { if (K[c]) b.set(x + 4 + i, y + 3 + (7 - g.length >> 1) + j, K[c]); }));
}

/* ---------- more things: farmyard, forest floor, Christmas ---------- */
const hay = memo("h", () => { const b = new Buf(28, 26); b.ball(14, 14, 11.5, 10, RAMP.straw, { n: .3 }); for (let i = 0; i < 34; i++) { const x = 4 + hash(i, 1) * 20, y = 6 + hash(i, 2) * 16; if (b.has(x | 0, y | 0)) for (let k = 0; k < 3; k++) if (b.has((x + k * .4) | 0, (y + k) | 0)) b.set(x + k * .4, y + k, RAMP.straw[hash(i, 3) > .5 ? 5 : 1]); } return b.outline(); });
const dummy = memo("x", () => { // straw training dummy
  const b = new Buf(30, 38), sack = RAMP.white; b.post(13, 10, 4, 27, RAMP.wood); b.rect(3, 15, 24, 3, (i, j) => RAMP.wood[4 - j - (i > 18)]);
  b.ball(15, 20, 7, 7.5, RAMP.straw, { n: .25 }); b.rect(8, 19, 14, 2, (i, j) => RAMP.wood[1 + j]); b.ball(15, 22, 3, 3, RAMP.red); b.rect(14, 21, 2, 2, [255, 250, 235]);
  b.ball(15, 7, 5.5, 5.5, RAMP.dirt); b.set(12, 7, INK); b.set(13, 7, INK); b.set(17, 7, INK); b.set(18, 7, INK); b.rect(13, 10, 5, 1, INK); for (const [x, y] of [[2, 14], [2, 18], [27, 14], [27, 18], [1, 16], [28, 16]]) b.set(x, y, RAMP.straw[4]); return b.outline();
});
const mushrooms = memo("m", () => { // two porcini
  const b = new Buf(24, 20); for (const [x, y, r] of [[8, 9, 5.5], [17, 13, 3.8]]) { for (let j = 0; j < r * 1.3; j++) { const w = 1.6 + j * .16; for (let i = -w; i <= w; i++) b.set(Math.round(x + i), y + j, tone(RAMP.white, .85 - i * .16, x + i | 0, y + j, .2)); } for (let j = -Math.round(r * .8); j <= 1; j++) for (let i = -Math.ceil(r); i <= r; i++) { const q = (i / r) ** 2 + (j / (r * .8)) ** 2; if (j <= 0 ? q <= 1 : Math.abs(i) < r - 1) b.set(x + i, y + j, tone(RAMP.brown, j > 0 ? .2 : .62 - i / r * .3 - j / r * .4, x + i | 0, y + j + 20, .3)); } b.set(x - Math.round(r * .4), y - Math.round(r * .5), RAMP.brown[5]); } return b.outline();
});
const bramble = s => memo("o" + s, () => { const b = new Buf(28, 26); canopy(b, 14, 14, 11, 9, 7, 5, RAMP.pine, 17 + s, false); for (let i = 0; i < 5; i++) { let x = 4 + hash(i, s) * 18, y = 8 + hash(i, s, 2) * 12; const a = hash(i, s, 3) * 3 - 1.5; for (let k = 0; k < 11; k++) { const X = x + k * Math.cos(a + k * .16), Y = y + k * Math.sin(a + k * .16); if (b.has(X | 0, Y | 0)) { b.set(X, Y, RAMP.bark[3]); if (k % 3 === 0) b.set(X, Y - 1, RAMP.white[3]); } } } for (let i = 0; i < 6; i++) { const x = 6 + hash(i, s, 6) * 15 | 0, y = 8 + hash(i, s, 7) * 11 | 0; b.rect(x, y, 2, 2, (p, q) => hx(p + q ? "#5a1c4c" : "#c060a0")); } return b.outline(.75); });
const log = (l, r) => memo("F" + l + r, () => { const b = new Buf(26, 24); for (let y = 4; y < 20; y++) for (let x = l ? 4 : 1; x < (r ? 22 : 25); x++) { const k = (y - 4) / 16; b.set(x, y, tone(RAMP.bark, .92 - k * .8 + (hash(x >> 2, y, 4) - .5) * .32, x, y, .25)); } for (const [on, X] of [[l, 4], [r, 21]]) if (on) for (let y = 4; y < 20; y++) for (let x = -4; x <= 4; x++) { const q = Math.hypot(x / 4, (y - 11.5) / 8); if (q < 1) b.set(X + x, y, q > .85 ? RAMP.bark[2] : RAMP.wood[(q * 4 | 0) % 2 ? 5 : 4]); } for (let i = 0; i < 9; i++) { const x = 6 + hash(i, l ? 1 : 2) * 13 | 0; b.set(x, 4 + (i % 2), RAMP.leaf[4]); b.set(x + 1, 4, RAMP.leaf[5]); } if (!l && !r) return b; const o = b.outline(); return o; });
const tub = memo("q", () => { // a tub of live carp
  const b = new Buf(28, 26); for (let y = 9; y < 23; y++) { const w = 12 - Math.max(0, y - 14) * .22 - (y > 20 ? (y - 20) : 0); for (let x = Math.ceil(14 - w); x < 14 + w; x++) { const hoop = y === 12 || y === 19; b.set(x, y, tone(hoop ? RAMP.iron : RAMP.wood, .9 - (x - 14 + w) / (2 * w) * .72 - (!hoop && x % 4 === 0 ? .2 : 0), x, y, .2)); } }
  for (let y = 3; y < 16; y++) for (let x = 1; x < 27; x++) { const q = ((x - 13.7) / 12.4) ** 2 + ((y - 9) / 6) ** 2; if (q < 1) b.set(x, y, q > .76 ? RAMP.wood[y < 9 ? 5 : 4] : tone(RAMP.water, .5 + (y - 9) * .05, x, y, .4)); }
  for (const [X, Y, d] of [[9, 7, 1], [17, 10, -1]]) { for (let i = -4; i <= 4; i++) for (let j = -1; j <= 1; j++) if (Math.abs(i) < 4 - Math.abs(j)) b.set(X + i, Y + j, hx(j < 0 ? "#f0c060" : j ? "#8a5226" : "#d08a3a")); b.set(X - d * 5, Y - 1, hx("#d08a3a")); b.set(X - d * 5, Y + 1, hx("#8a5226")); b.set(X + d * 3, Y, INK); } b.set(21, 6, [255, 255, 255]); b.set(6, 11, RAMP.water[5]); return b.outline(); });
const xmasTree = memo("Y", () => { // a spruce with baubles, candles and a star
  const src = pine(0, false), b = new Buf(38, 62); b.draw(src, 2, 8); b.rect(13, 51, 12, 8, (i, j) => tone(RAMP.red, .85 - i * .055 - (j > 5 ? .2 : 0), i, j, .2)); b.rect(12, 50, 14, 2, (i, j) => hx(j ? "#c89030" : "#ffdc6a"));
  const C = ["#f0404e", "#ffc83a", "#5ab4f4", "#f07ac0"]; let n = 0; for (const [x, y] of [[17, 18], [22, 22], [14, 26], [20, 29], [26, 31], [11, 34], [17, 36], [23, 38], [29, 40], [8, 43], [14, 45], [21, 46], [27, 47]]) { const c = hx(C[n++ % 4]); b.rect(x, y, 3, 3, (i, j) => mix(c, i + j > 2 ? INK : [255, 255, 255], i + j > 2 ? .35 : i + j ? 0 : .6)); }
  for (const [x, y] of [[20, 14], [12, 30], [24, 27], [17, 41], [30, 45], [7, 47]]) { b.rect(x, y, 1, 3, [255, 250, 235]); b.set(x, y - 1, hx("#ffd870")); b.set(x, y - 2, hx("#ffb648")); }
  for (let i = 1; i <= 7; i++) { const w = [0, 1, 1, 5, 3, 3, 2, 0][i]; for (let x = -w; x <= w; x++) b.set(19 + x, i, hx(x < 0 ? "#fff2b8" : "#ffc83a")); } return b.outline(.8);
});

/* ---------- indoors ---------- */
const cloth = (b, x, y, w, h, drop, f) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.set(x + i, y + j, f(i, j, j >= h - drop)); };
const candleAt = (b, x, y) => { b.rect(x, y, 3, 6, i => hx(["#fffaf0", "#f0e4cc", "#c8b8b0"][i])); b.set(x + 1, y - 1, INK); b.rect(x + 1, y - 4, 1, 3, hx("#fff2b8")); b.set(x + 1, y - 5, hx("#ffb648")); b.set(x, y - 2, hx("#ffb648")); b.set(x + 2, y - 2, hx("#e07a28")); };
const counter = (l, r) => memo("B" + l + r, () => { const b = new Buf(26, 34); for (let y = 6; y < 33; y++) for (let x = l ? 1 : 0; x < (r ? 25 : 26); x++) { const top = y < 14; let v = top ? .92 - (y - 6) * .03 - (hash(x >> 3, y, 2) - .5) * .12 : .5 - ((x + 2) % 8 === 0 ? .24 : (x + 2) % 8 === 1 ? -.14 : 0) - (y > 29 ? .22 : 0); if (y === 14 || y === 15) v = .12; if (y === 13) v = 1; b.set(x, y, tone(RAMP.wood, v, x, y, .2)); } if (l) { b.rect(8, 1, 7, 9, i => hx(["#fff0a0", "#ffd048", "#ffd048", "#ffc83a", "#f0a020", "#f0a020", "#c87818"][i])); b.rect(7, 0, 9, 3, (i, j) => hx(j === 2 && i % 3 === 0 ? "#e0d8c8" : "#fffaf0")); b.rect(16, 3, 2, 1, hx("#e8dcc0")); b.rect(17, 4, 1, 4, hx("#c8b8a0")); b.rect(16, 8, 2, 1, hx("#c8b8a0")); } return l || r ? b.outline() : b; });
const pubTable = memo("M", () => { const b = new Buf(26, 34); b.post(4, 24, 3, 9, RAMP.wood); b.post(19, 24, 3, 9, RAMP.wood); cloth(b, 1, 9, 24, 19, 6, (i, j, d) => { const q = ((i / 3 | 0) + (j / 3 | 0)) % 2, sc = d && j === 18 && i % 4 > 1; if (sc) return RAMP.wood[1]; return tone(q ? RAMP.red : RAMP.white, (q ? .74 : .92) - (d ? .22 : 0) - i * .006, i, j, .1); }); candleAt(b, 11, 11); return b.outline(); });
const familyTable = (l, r) => memo("N" + l + r, () => { const b = new Buf(26, 36), x0 = l ? 1 : 0, w = l || r ? 25 : 26; if (l) b.post(4, 26, 3, 9, RAMP.wood); if (r) b.post(19, 26, 3, 9, RAMP.wood);
  cloth(b, x0, 9, w, 21, 7, (i, j, d) => { const X = i + x0; if (d && j === 20 && X % 4 > 1) return RAMP.wood[1]; if (j > 5 && j < 9) return tone(RAMP.red, .7 - (j === 8 ? .2 : 0) + ((X + j) % 6 === 0 ? .3 : 0), X, j, .1); return tone(RAMP.white, .97 - (d ? .24 : 0) - (d && X % 5 === 0 ? .14 : 0), X, j, .1); });
  if (l || r) { for (let y = -4; y <= 4; y++) for (let x = -7; x <= 7; x++) { const q = (x / 7) ** 2 + (y / 4) ** 2; if (q < 1) b.set(13 + x, 16 + y, q > .7 ? hx(x + y < 0 ? "#ffffff" : "#b8b0cc") : q > .45 ? hx("#d8d4e8") : hx("#fbf8ff")); } b.rect(l ? 8 : 9, 15, 8, 2, (i, j) => hx(i % 3 ? "#e8b860" : "#a86a30")); }
  else { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.28; b.rect(12 + Math.cos(a) * 7, 16 + Math.sin(a) * 3.4, 2, 2, RAMP.pine[2 + i % 4]); } b.set(6, 16, hx("#f0404e")); b.set(19, 15, hx("#f0404e")); b.set(12, 19, hx("#f0404e")); candleAt(b, 12, 10); } return b.outline(.7); });
const chair = r => memo("j" + r, () => { const b = new Buf(22, 34), o = new Buf(22, 34); b.post(4, 24, 2, 9, RAMP.wood); b.post(15, 24, 2, 9, RAMP.wood); b.rect(3, 19, 15, 6, (i, j) => RAMP.wood[j > 3 ? 1 : 4 - (i > 11)]); b.rect(5, 19, 11, 3, (i, j) => RAMP.red[4 - j]); b.post(15, 3, 3, 18, RAMP.wood); b.rect(14, 5, 1, 13, RAMP.wood[1]); b.rect(14, 2, 5, 2, RAMP.wood[5]); if (r) return b.outline(); o.draw(b, 0, 0, true); return o.outline(); });
const dresser = memo("Z", () => { const b = new Buf(30, 46), W = RAMP.wood; for (let y = 16; y < 45; y++) for (let x = 2; x < 28; x++) { let v = .6 - x * .008; if (y < 20) v = .95; if (y === 20) v = .1; if (y > 20 && (x < 4 || x > 25 || y === 32 || y > 42)) v += .16; else if (y > 21 && (x === 4 || x === 15 || y === 33 || y === 22)) v = .16; b.set(x, y, tone(W, v, x, y, .2)); } for (const [x, y] of [[9, 27], [20, 27], [9, 38], [20, 38]]) b.rect(x, y, 2, 2, i => hx(i ? "#b87820" : "#ffdc6a")); b.rect(3, 15, 24, 5, (i, j) => j === 4 && i % 3 === 0 ? W[1] : RAMP.white[5 - (j > 2)]);
  b.rect(5, 2, 13, 14, (i, j) => i === 0 || j === 0 ? W[5] : i > 11 || j > 12 ? W[1] : i < 2 || j < 2 || i > 10 || j > 11 ? W[3] : hx(j < 7 ? "#a8d4e8" : "#7ab068")); b.rect(8, 8, 3, 5, hx("#8a4f2c")); b.rect(12, 9, 3, 4, hx("#c04d3a")); b.set(9, 7, hx("#fbd3ad")); b.set(13, 8, hx("#fbd3ad")); candleAt(b, 22, 9); return b.outline(); });
const fires = memo("fire", () => [0, 1, 2].map(f => { const b = new Buf(16, 18), F = R("#a83018 #e05a20 #ff9a30 #ffd060 #fff6c0"); for (let x = 0; x < 16; x++) { const h = 6 + Math.sin(x / 15 * 3.14) * 7 + (hash(x >> 1, f, 5) - .5) * 7; for (let j = 0; j < h; j++) { const k = 1 - j / h, e = 1 - Math.abs(x - 7.5) / 8; b.set(x, 17 - j, F[Math.max(0, Math.min(4, Math.round(k * 2.4 + e * 2.8 - .6)))]); } } return b; }));
function indoorGround(m) {
  const b = new Buf(m.w * S, m.h * S), G = (x, y) => (m.ground[y] || "")[x] || "X", fl = c => "wD".includes(c), wall = c => "vOKA".includes(c);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const tx = x / S | 0, ty = y / S | 0, c = G(tx, ty);
    if (fl(c)) { // planks
      const r = y / 8 | 0, ly = y % 8, off = hash(r, 1) * 60 | 0, p = (x + off) / 46 | 0, lx = (x + off) % 46; let v = .62 + (hash(p, r, 2) - .5) * .22 + (vn(x, y * 4, 14, 3) - .5) * .2; if (ly === 7) v = .22; else if (ly === 0) v += .14; if (!lx) v -= .32; if ((lx === 2 || lx === 44) && ly === 3) v -= .3;
      if (wall(G(tx, ty - 1)) && y % S < 5) v -= .34 - (y % S) * .06; if (!fl(G(tx - 1, ty)) && x % S < 4) v -= .22; b.set(x, y, tone(RAMP.wood, v, x, y, .25));
    } else if (wall(c) || wall(G(tx, ty + 1))) { // back wall, two tiles high
      const k = wall(c) ? S + y % S : y % S; let col;
      if (k < 5) col = tone(RAMP.wood, k === 4 ? .08 : k < 1 ? .7 : .42, x, y, .1); else if (k > 33) { const lx = x % 8; col = tone(RAMP.wood, k === 34 ? .95 : k === 35 ? .2 : k > 44 ? .3 : .5 - (lx === 0 ? .28 : lx === 1 ? -.14 : 0), x, y, .15); } else col = tone(R("#a8866a #c4a27c #dcc096 #ecd8b0 #f8ecca"), .78 - (k < 9 ? (9 - k) * .1 : 0) + (vn(x, y, 9, 6) - .5) * .2, x, y, .3);
      b.set(x, y, col);
    } else { const in1 = (i, j) => fl(G(i, j)) || wall(G(i, j)) || wall(G(i, j + 1)), e = in1(tx + 1, ty) && x % S > 19 || in1(tx - 1, ty) && x % S < 4 || fl(G(tx, ty - 1)) && y % S < 4; b.set(x, y, e ? RAMP.wood[1] : hx("#1c1220")); }
  }
  for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
    const c = G(tx, ty), X = tx * S, Y = ty * S;
    if (c === "O") { b.rect(X + 1, Y - 12, 22, 24, (i, j) => { if (i < 2 || j < 2 || i > 19 || j > 21) return RAMP.wood[i < 2 || j < 2 ? 5 : 2]; if (i === 10 || i === 11 || j === 11) return RAMP.wood[4]; return tone(R("#141c4a #243a7a #3f64a8 #7aa4d8"), .3 + j * .02 + ((i + j) % 14 < 2 ? .3 : 0), i, j); }); for (let i = 0; i < 9; i++) b.set(X + 4 + hash(i, tx) * 15, Y - 9 + hash(i, tx, 2) * 18, [255, 255, 255]); for (const [x0, d] of [[X, 1], [X + 23, -1]]) for (let j = 0; j < 23; j++) { const w = 7 - (j > 12 ? 2 : 0) - (j === 13 ? 2 : 0); for (let i = 0; i < w; i++) b.set(x0 + i * d, Y - 13 + j, tone(RAMP.red, .8 - (i % 3) * .2, i, j, .1)); } b.rect(X - 1, Y - 14, 26, 2, RAMP.wood[1]); }
    if (c === "K") { for (let j = 0; j < 38; j++) for (let i = 0; i < 26; i++) { const x = X - 1 + i, y = Y - 14 + j; if (j < 5) { b.set(x, y, tone(RAMP.wood, j ? .7 - j * .1 : 1, x, y, .1)); continue; } const in1 = i > 4 && i < 21 && j > 15 - (Math.abs(i - 12.5) < 6 ? 2 : 0); if (in1) { b.set(x, y, tone(R("#120a14 #241420 #3c2028"), j / 60, x, y)); continue; } const r = j / 6 | 0, sx = (i + r % 2 * 4) % 8; b.set(x, y, tone(RAMP.stone, .66 - i * .008 - (!sx || j % 6 === 5 ? .32 : 0) + (hash((i + r % 2 * 4) / 8 | 0, r, 5) - .5) * .25, x, y, .2)); } b.rect(X + 6, Y + 21, 13, 3, (i, j) => RAMP.bark[3 - j + (i % 5 === 0)]); candleAt(b, X + 1, Y - 19); candleAt(b, X + 20, Y - 19); }
    if (c === "A") { b.rect(X, Y - 15, S, 34, (i, j) => { const sh = j % 11; return sh < 2 ? RAMP.wood[5 - sh * 2] : sh === 2 ? RAMP.wood[0] : RAMP.wood[1]; }); const C = ["#3f9a5a", "#d8a840", "#c83a44", "#7ab8f0", "#f4efe6", "#8a5ac0"]; for (let q = 0; q < 3; q++) for (let i = 0; i < 4; i++) { const c0 = hx(C[hash(tx * 4 + i, q, 5) * 6 | 0]), h = 5 + (hash(tx * 4 + i, q, 6) * 3 | 0), x = X + 1 + i * 6, y = Y - 15 + q * 11 + 11 - h; if (q === 2 && hash(tx, i) > .5) { b.ball(x + 2, y + h - 3, 2.6, 2.8, rampOf("#e8e4f0")); continue; } b.rect(x, y, 4, h, (a, j) => a === 0 ? mix(c0, [255, 255, 255], .5) : a === 3 ? mix(c0, INK, .45) : c0); b.rect(x + 1, y - 2, 2, 2, mix(c0, INK, .3)); } }
    if (c === "D") b.rect(X, Y + 3, S, 16, (i, j) => j < 2 || j > 13 ? hx("#e8b84a") : j === 7 || j === 8 ? (i % 6 < 3 ? hx("#ffe08a") : hx("#7a2030")) : tone(RAMP.red, .62 - j * .01, i, j, .3));
  }
  if (m.id === "dum") { const x0 = 1.6 * S, x1 = 6.9 * S, y0 = 3.5 * S, y1 = 5.6 * S; for (let y = y0 | 0; y < y1; y++) for (let x = x0 | 0; x < x1; x++) { const e = Math.min(x - x0, x1 - x, y - y0, y1 - y); if (e < 1 && (x + y) % 2) continue; b.set(x, y, e < 2 ? hx("#e8d8b0") : e < 5 ? tone(RAMP.slate, .5, x, y, .3) : e < 6 ? hx("#e8b84a") : tone(RAMP.red, .5 + ((Math.abs(x % 16 - 8) + Math.abs(y % 16 - 8)) === 6 ? .35 : 0) + (hash(x, y) - .5) * .12, x, y, .2)); } }
  return b;
}

/* ---------- a whole map: the ground as one picture, and the things that stand on it ---------- */
const indoor = m => m.ground.some(r => r.includes("X"));
const fen = (m, x, y) => "fg".includes((m.deco[y] || [])[x] || " ");
const grounds = {};
/* ground, water, fences, ferns, flowers; kept, because painting it takes a moment */
function groundPic(m, sn) {
  const key = m.id + (sn ? "*" : ""); if (grounds[key]) return grounds[key];
  return (grounds[key] = (indoor(m) ? indoorGround(m) : outdoorGround(m, sn)).canvas());
}
function outdoorGround(m, sn) {
  const W = m.w * S, H = m.h * S, b = new Buf(W, H), fo = m.theme === "forest";
  const G = (x, y) => m.ground[Math.max(0, Math.min(m.h - 1, y))][Math.max(0, Math.min(m.w - 1, x))], D = (x, y) => (m.deco[y] || [])[x] || " ";
  const sm = (px, py, f) => { const x = (px + .5) / S - .5, y = (py + .5) / S - .5, X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y; return (f(X, Y) * (1 - u) + f(X + 1, Y) * u) * (1 - v) + (f(X, Y + 1) * (1 - u) + f(X + 1, Y + 1) * u) * v; };
  const isD = (x, y) => "=:".includes(G(x, y)) ? 1 : 0, isS = (x, y) => G(x, y) === ":" ? 1 : 0, isW = (x, y) => "~#".includes(G(x, y)) ? 1 : 0;
  const kind = new Uint8Array(W * H), wd = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = (vn(x, y, 6, 21) - .5) * .42 + (hash(x >> 1, y >> 1, 22) - .5) * .1, w = sm(x, y, isW); wd[y * W + x] = w;
    kind[y * W + x] = w + n * .5 > .5 ? 3 : sm(x, y, isS) + n * .3 > .5 ? 2 : sm(x, y, isD) + n > .5 ? 1 : 0;
  }
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : kind[y * W + x], gr = sn ? RAMP.snow : fo ? RAMP.grassF : m.theme === "field" ? RAMP.dry : RAMP.grass;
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
    if (k === 0 && q < (sn ? .1 : .4)) { const g = fo ? RAMP.grassF : m.theme === "field" ? RAMP.dry : RAMP.grass; for (const [dx, dy, i] of [[0, 0, 1], [0, -1, 3], [-1, -2, 5], [1, 0, 1], [1, -1, 4], [1, -2, 5], [1, -3, 5], [2, 0, 0], [2, -1, 2], [3, -2, 4], [3, -1, 2]]) b.set(x + dx, y + dy, g[i]); }
    else if (k === 0 && fo && !sn && q > .72) { const c = q > .86 ? "#c87838" : "#a85a34"; b.set(x, y, hx(c)); b.set(x + 1, y, hx(c)); b.set(x + 1, y + 1, hx("#6a3a2c")); b.set(x, y - 1, hx("#e8a050")); }
    else if (k === 0 && !sn && q > .93) { b.set(x, y, hx("#fff8f0")); b.set(x + 1, y, hx("#ffd84a")); b.set(x + 2, y, hx("#fff8f0")); b.set(x + 1, y - 1, hx("#fff8f0")); b.set(x + 1, y + 1, hx("#d8d0e0")); }
    else if (k === 1 && q > .72) { b.set(x, y, RAMP.stone[4]); b.set(x + 1, y, RAMP.stone[3]); b.set(x, y + 1, RAMP.dirt[1]); b.set(x + 1, y + 1, RAMP.dirt[1]); if (q > .88) { b.set(x + 2, y, RAMP.stone[2]); b.set(x + 1, y - 1, RAMP.stone[5]); b.set(x + 2, y + 1, RAMP.dirt[1]); } }
  }
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const d = D(x, y), X = x * S, Y = y * S, cx = X + 12;
    if (G(x, y) === "#") { // bridge planks, open where the road joins
      const L = G(x - 1, y) !== "#", Rr = G(x + 1, y) !== "#";
      b.rect(X, Y, S, S, (i, j) => { const p = (Y + j) / 6 | 0, q = (Y + j) % 6; return tone(RAMP.wood, .66 + (hash(p, x >> 1, 8) - .5) * .2 - (q === 5 ? .5 : q === 0 ? -.2 : 0) + (vn((X + i) * 3, Y + j, 12, 2) - .5) * .16, i, j, .2); });
      for (const [on, a] of [[L, 0], [Rr, S - 4]]) if (on) { b.rect(X + a, Y, 4, S, (i, j) => RAMP.wood[[5, 4, 2, 1][i]]); if (y % 1 === 0) b.rect(X + a - 1, Y + 6, 6, 8, (i, j) => RAMP.wood[j < 2 ? 5 : i < 2 ? 3 : i > 4 ? 0 : 2]); }
    }
    if (d === "f") fenceAt(b, X, Y, [fen(m, x - 1, y), fen(m, x + 1, y)], sn);
    if (d === "*" && !sn) b.draw(flowers(hash(x, y, 60) * 9 | 0), X, Y);
    if (d === "e") for (const [a, q] of [[-9, -5], [-5, -10], [0, -12], [5, -10], [9, -5], [-10, 0], [10, 0]]) for (let i = 0; i <= 10; i++) { const px = cx + a * i / 10, py = Y + 18 + q * i / 10 + i * i * .035; b.set(px, py, RAMP.leaf[2 + (i > 4) + (i > 7)]); if (i % 2) { b.set(px, py - 1, RAMP.leaf[4 + (a < 0)]); b.set(px, py + 1, RAMP.leaf[1]); } }
    if (d === "R") for (const rx of [3, 7, 12, 17, 20]) { const hh = 12 + hash(x, y, rx) * 8 | 0; for (let i = 0; i < hh; i++) b.set(X + rx + (i > hh * .7 ? 1 : 0), Y + 22 - i, RAMP.grassF[2 + (i > 6) + (i > 11)]); b.rect(X + rx + 1, Y + 20 - hh, 2, 5, (i) => RAMP.wood[2 - i]); }
  }
  return b;
}
const blobShadow = (rx, ry) => memo("sh" + rx + "," + ry, () => { const w = Math.ceil(rx) * 2 + 3, h = Math.ceil(ry) * 2 + 3, [c, x] = mk(w, h), cx = w >> 1, cy = h >> 1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2; if (q <= 1) { x.fillStyle = `rgba(18,20,60,${q > .72 ? .19 : .34})`; x.fillRect(i, j, 1, 1); } } return c; });
/* everything that stands up: {img, x, y, base (what it sorts by), sh (its shadow)}; lights for the evening */
function things(m, o) {
  const L = [], lights = [], glow = [], sn = o.snow, D = (x, y) => (m.deco[y] || [])[x] || " ";
  const add = (sp, x, y, base, sh, more) => L.push(Object.assign({ img: sp.cv, x: Math.round(x), y: Math.round(y), base, sh }, more));
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const d = D(x, y); if (d === " ") continue;
    const X = x * S, Y = y * S, cx = X + 12, bs = Y + S, h = hash(x, y, 60), jx = (hash(x, y, 61) - .5) * 6, jy = (hash(x, y, 62) - .5) * 4;
    if (d === "T") add(tree(h < .3 ? 2 : h < .65 ? 1 : 0, sn), cx - 19 + jx, bs - 46 + jy, bs + jy, [cx + 3 + jx, bs - 2 + jy, 14, 5]);
    if (d === "t") add(pine(h < .5 ? 1 : 0, sn), cx - 17 + jx, bs - 50 + jy, bs + jy, [cx + 3 + jx, bs - 2 + jy, 13, 4.5]);
    if (d === "L") add(linden(sn), X + 24 - 39, Y + 48 - 84, Y + 46, [X + 28, Y + 43, 32, 9]);
    if (d === "l") { add(lamp(o.lit), cx - 10, bs - 45, bs, [cx + 2, bs - 2, 7, 2.5]); lights.push([cx, bs - 36, 58, 1]); glow.push([lamp(true), cx - 10, bs - 45]); }
    if (d === "W") add(well(sn), cx - 17, bs - 47, bs, [cx + 3, bs - 3, 18, 5]);
    if (d === "b") add(bush(sn, h < .5 ? 1 : 2), cx - 13, bs - 21, bs, [cx + 2, bs - 3, 12, 4]);
    if (d === "r") add(rock(sn), cx - 12, bs - 19, bs, [cx + 2, bs - 3, 11, 4]);
    if (d === "n") add(bench(sn), cx - 13, bs - 22, bs, [cx + 1, bs - 2, 12, 3]);
    if (d === "s") add(sign(sn), cx - 13, bs - 25, bs, [cx + 2, bs - 2, 7, 2.5]);
    if (d === "k") add(barrel, cx - 11, bs - 27, bs, [cx + 2, bs - 2, 10, 3.5]);
    if (d === "c") add(crate, cx - 12, bs - 25, bs, [cx + 2, bs - 2, 12, 3]);
    if (d === "u") add(stump, cx - 13, bs - 23, bs, [cx + 2, bs - 2, 12, 3.5]);
    if (d === "h") add(hay, cx - 14, bs - 25, bs, [cx + 2, bs - 2, 12, 3.5]);
    if (d === "x") add(dummy, cx - 15, bs - 37, bs, [cx + 2, bs - 2, 8, 2.5]);
    if (d === "m") add(mushrooms, cx - 12, bs - 21, bs - 3, [cx + 1, bs - 4, 9, 2.5], { deco: [x, y] });
    if (d === "o") add(bramble(h * 3 | 0), cx - 14, bs - 25, bs, [cx + 1, bs - 3, 13, 4]);
    if (d === "F") add(log(D(x - 1, y) !== "F", D(x + 1, y) !== "F"), X - 1, bs - 23, bs, [cx + 1, bs - 3, 12, 3]);
    if (d === "q") add(tub, cx - 14, bs - 25, bs, [cx + 2, bs - 2, 12, 3]);
    if (d === "V" && D(x - 1, y) !== "V" && D(x, y - 1) !== "V") add(fountain(sn), X + 24 - 28, Y + 48 - 63, Y + 48, [X + 27, Y + 43, 27, 7]);
    if (d === "S" && D(x - 1, y) !== "S") add(stall(x === 20 ? 0 : 1 + (y & 1), sn), X - 2, bs - 50, bs, [X + 26, bs - 2, 25, 4]);
    if (d === "H") add(busStop(sn), cx - 11, bs - 45, bs, [cx + 2, bs - 2, 6, 2.5]);
    if (d === "p") add(planter(sn), cx - 12, bs - 23, bs, [cx + 2, bs - 2, 11, 3]);
    if (d === "i") add(wheat(h < .12 ? 2 : h < .55 ? 1 : 0, sn), cx - 15 + jx * .5, bs - 37 + jy * .5, bs + jy * .5, null);
    if (d === "I") add(shrine(sn), cx - 15, bs - 58, bs, [cx + 2, bs - 3, 12, 4]);
    if (d === "Y") add(xmasTree, cx - 19, bs - 60, bs, [cx + 2, bs - 2, 12, 3.5]);
    if (d === "B") add(counter(D(x - 1, y) !== "B", D(x + 1, y) !== "B"), X - 1, bs - 33, bs, null);
    if (d === "M") add(pubTable, X - 1, bs - 33, bs, [cx + 1, bs - 2, 11, 3]);
    if (d === "N") add(familyTable(D(x - 1, y) !== "N", D(x + 1, y) !== "N"), X - 1, bs - 35, bs, [cx + 1, bs - 2, 12, 3]);
    if (d === "Z") add(dresser, cx - 15, bs - 45, bs, [cx + 1, bs - 2, 13, 3]);
    if (d === "j") add(chair("MN".includes(D(x - 1, y))), cx - 11, bs - 33, bs - 1, [cx + 1, bs - 2, 8, 2.5]);
  }
  for (const bd of m.buildings || []) {
    const r = building(bd, o); add(r.b, bd.x * S, bd.y * S - r.over, (bd.y + bd.h) * S, null, { bd });
    glow.push([building(bd, { snow: sn, lit: true }).b, bd.x * S, bd.y * S - r.over]);
    for (let tx = 0; tx < bd.w; tx++) if (tx % 2 === (bd.w % 2 ? 1 : 0)) lights.push([bd.x * S + tx * S + 12, (bd.y + bd.h) * S - 22, 40, .8]);
  }
  return { list: L, lights, glow };
}
/* the map's ground with every shadow on it */
function dressGround(m, th, o) {
  const src = groundPic(m, o.snow), [c, x] = mk(src.width, src.height); x.drawImage(src, 0, 0);
  for (const it of th.list) if (it.sh && !it.deco) { const [X, Y, rx, ry] = it.sh, s = blobShadow(rx, ry); x.drawImage(s, Math.round(X) - (s.width >> 1), Math.round(Y) - (s.height >> 1)); }
  x.fillStyle = "rgba(18,20,60,.3)";
  for (const bd of m.buildings || []) { const X = (bd.x + bd.w) * S, Y1 = (bd.y + bd.h) * S; for (let y = bd.y * S + 26; y < Y1 + 4; y++) x.fillRect(X - 3, y, 12 - Math.max(0, bd.y * S + 38 - y), 1); x.fillRect(bd.x * S + 3, Y1, bd.w * S - 6, 4); }
  return c;
}
/* evening light, to be multiplied over the picture: blue dusk, warm stepped rings, lit glass left bright */
function duskLight(m, th) {
  const W = m.w * S, H = m.h * S, lum = new Float32Array(W * H), im = new ImageData(W, H), d = im.data;
  for (const [X, Y, r, p] of th.lights) for (let y = Math.max(0, Y + 10 - r | 0); y < Math.min(H, Y + 10 + r); y++) for (let x = Math.max(0, X - r); x < Math.min(W, X + r); x++) { const q = 1 - Math.hypot(x - X, (y - Y - 10) * 1.15) / r; if (q > 0) lum[y * W + x] += q * p; }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const l = Math.max(0, Math.min(1, Math.floor((lum[i] + BAY[(y & 3) * 4 + (x & 3)] * .12) * 7) / 7)); d[i * 4] = 255 * (.40 + l * .60); d[i * 4 + 1] = 255 * (.50 + l * .42); d[i * 4 + 2] = 255 * (.76 - l * .12); d[i * 4 + 3] = 255; }
  for (const [b, bx, by] of th.glow) for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const q = (y * b.w + x) * 4; if (b.d[q + 3] && GLOW.has(b.d[q] + "," + b.d[q + 1] + "," + b.d[q + 2])) { const X = Math.round(bx) + x, Y = Math.round(by) + y; if (X >= 0 && Y >= 0 && X < W && Y < H) { const k = (Y * W + X) * 4; d[k] = d[k + 1] = d[k + 2] = 255; } } }
  const [c, x] = mk(W, H); x.putImageData(im, 0, 0); return c;
}
return { lamp, shrine, wheat, S, Buf, RAMP, INK, R, rampOf, mix, hx, vn, tone, memo, canopy, tree, linden, pine, bush, sign, building, crystal, mushrooms, xmasTree, fires, blobShadow, groundPic, things, dressGround, duskLight, indoor };
})();
