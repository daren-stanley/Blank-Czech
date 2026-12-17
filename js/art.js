/* Vzpomínky – pixel art drawn in code (16 x 16 tiles). Our own designs. */
"use strict";
const T = 16;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; };
function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const P = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
/* filled circle-ish blob with outline */
function blob(c, cx, cy, rx, ry, fill, line) {
  for (let y = -ry - 1; y <= ry + 1; y++) for (let x = -rx - 1; x <= rx + 1; x++) {
    const d = (x * x) / ((rx + .5) * (rx + .5)) + (y * y) / ((ry + .5) * (ry + .5));
    const dO = (x * x) / ((rx + 1.5) * (rx + 1.5)) + (y * y) / ((ry + 1.5) * (ry + 1.5));
    if (d <= 1) P(c, fill, cx + x, cy + y); else if (line && dO <= 1) P(c, line, cx + x, cy + y);
  }
}
const COL = {
  ol: "#1c1622",
  grass: "#5da349", grassD: "#4c8d3b", grassL: "#74b95a",
  dirt: "#c9a86b", dirtD: "#ab8b52", dirtL: "#dcc08a",
  stone: "#9a958a", stoneL: "#a9a498", stoneLL: "#b8b3a6", stoneD: "#858075",
  water: "#3b74c4", waterL: "#6aa6e6", waterD: "#2a5596", foam: "#cfe6ff",
  leaf: "#2f7d3a", leafL: "#4aa04a", leafLL: "#6cbc5a", leafD: "#1f5a2c",
  pine: "#23663a", pineL: "#3a8a4a", pineD: "#16472a",
  bark: "#6a4a30", barkD: "#4a3220", wood: "#a0703e", woodD: "#6a4426", woodL: "#c2925a",
  straw: "#d8b84a", strawD: "#a8882a"
};

/* ---------------- ground ---------------- */
const isPathCh = ch => ch === "=" || ch === ":";
function drawGround(c, map, x, y, frame) {
  const X = x * T, Y = y * T, ch = map.ground[y][x];
  const at = (ax, ay) => (ay < 0 || ay >= map.h || ax < 0 || ax >= map.w) ? "." : map.ground[ay][ax];
  if ("wXvOKAD".includes(ch)) return drawIndoor(c, map, x, y, X, Y, ch, frame);
  // grass under everything
  P(c, COL.grass, X, Y, T, T);
  for (let i = 0; i < 7; i++) {
    const r = hash(x, y, i), q = hash(x, y, i + 20);
    P(c, r < .5 ? COL.grassD : COL.grassL, X + (q * 15 | 0), Y + (hash(x, y, i + 40) * 15 | 0));
  }
  if (hash(x, y, 99) < .25) { const tx = X + 3 + (hash(x, y, 98) * 9 | 0), ty = Y + 4 + (hash(x, y, 97) * 8 | 0); P(c, COL.grassD, tx, ty + 1); P(c, COL.grassD, tx + 2, ty + 1); P(c, COL.grassD, tx + 1, ty + 2); }
  if (map.theme === "forest" && hash(x, y, 77) < .45) {
    for (let i = 0; i < 3; i++) P(c, hash(x, y, i + 80) < .5 ? "#7a5a30" : "#8a6a3a", X + (hash(x, y, i + 84) * 14 | 0), Y + (hash(x, y, i + 88) * 14 | 0), 2, 1);
  }
  if (ch === "#") { // bridge planks over water
    P(c, COL.water, X, Y, T, T);
    P(c, COL.ol, X + 1, Y, 14, T); P(c, COL.wood, X + 2, Y, 12, T);
    for (let i = 0; i < T; i += 4) { P(c, COL.woodD, X + 2, Y + i + 3, 12, 1); P(c, COL.woodL, X + 2, Y + i, 12, 1); }
    const at2 = (ax) => (ax < 0 || ax >= map.w) ? "." : map.ground[y][ax];
    if (at2(x - 1) !== "#") { P(c, COL.woodD, X, Y, 2, T); P(c, COL.barkD, X, Y + 2, 2, 2); P(c, COL.barkD, X, Y + 10, 2, 2); }
    if (at2(x + 1) !== "#") { P(c, COL.woodD, X + 14, Y, 2, T); P(c, COL.barkD, X + 14, Y + 2, 2, 2); P(c, COL.barkD, X + 14, Y + 10, 2, 2); }
    return;
  }
  if (ch === "=") {
    P(c, COL.dirt, X, Y, T, T);
    for (let i = 0; i < 5; i++) P(c, hash(x, y, i + 5) < .5 ? COL.dirtD : COL.dirtL, X + (hash(x, y, i + 60) * 15 | 0), Y + (hash(x, y, i + 70) * 15 | 0));
    fringe(c, x, y, X, Y, (ax, ay) => isPathCh(at(ax, ay)) || at(ax, ay) === "~");
  } else if (ch === ":") {
    P(c, COL.stoneD, X, Y, T, T);
    for (let r = 0; r < 4; r++) {
      const off = ((y * 4 + r) % 2) * 3;
      for (let sx = -off; sx < T; sx += 6) {
        const sh = hash(x * 7 + sx, y * 5 + r, 3);
        const x0 = Math.max(0, sx), x1 = Math.min(T, sx + 5);
        if (x1 > x0) { P(c, sh < .45 ? COL.stone : sh < .93 ? COL.stoneL : COL.stoneLL, X + x0, Y + r * 4, x1 - x0, 3); }
      }
    }
    fringe(c, x, y, X, Y, (ax, ay) => isPathCh(at(ax, ay)));
  } else if (ch === "~") {
    P(c, COL.water, X, Y, T, T);
    for (let i = 0; i < 3; i++) {
      const wy = (hash(x, y, i + 1) * 13 | 0) + 1, wx = ((hash(x, y, i + 9) * 12 | 0) + frame * 2) % 12;
      P(c, COL.waterL, X + wx, Y + wy, 4, 1);
    }
    const land = (ax, ay) => at(ax, ay) !== "~" && at(ax, ay) !== "#";
    if (land(x, y - 1)) { P(c, COL.waterD, X, Y, T, 3); P(c, COL.foam, X, Y + 3, T, 1); }
    if (land(x, y + 1)) P(c, COL.foam, X, Y + 15, T, 1);
    if (land(x - 1, y)) { P(c, COL.waterD, X, Y, 2, T); P(c, COL.foam, X + 2, Y, 1, T); }
    if (land(x + 1, y)) { P(c, COL.foam, X + 13, Y, 1, T); P(c, COL.waterD, X + 14, Y, 2, T); }
  }
}
/* inside the inn: floor, walls, window, fireplace, bar shelves */
function drawIndoor(c, map, x, y, X, Y, ch, frame) {
  if (ch === "w" || ch === "D") {
    P(c, "#c09560", X, Y, T, T);
    for (let r = 0; r < 4; r++) {
      P(c, "#a37646", X, Y + r * 4 + 3, T, 1); P(c, "#cda470", X, Y + r * 4, T, 1);
      P(c, "#a37646", X + ((r * 7 + x * 5) % T), Y + r * 4, 1, 3);
    }
    if (map.ground[y - 1] && "vOKA".includes(map.ground[y - 1][x])) P(c, "rgba(0,0,0,.25)", X, Y, T, 2);
    if (ch === "D") { P(c, "#7d1f26", X, Y + 2, T, 11); P(c, "#b8323a", X, Y + 4, T, 7); for (let i = 1; i < T; i += 4) P(c, "#f2c14e", X + i, Y + 7, 2, 1); }
    return;
  }
  if (ch === "X") { P(c, "#2c1d16", X, Y, T, T); P(c, "#3c2a20", X + 1, Y + 1, T - 2, T - 2); P(c, "#2c1d16", X, Y + 8, T, 1); return; }
  // wall face: plaster over wooden panelling
  P(c, "#e6d5ae", X, Y, T, T); P(c, "#4a3220", X, Y, T, 2); P(c, "#8a5a30", X, Y + 10, T, 6); P(c, "#a8744a", X, Y + 10, T, 1);
  for (let i = 3; i < T; i += 5) P(c, "#6a4426", X + i, Y + 11, 1, 5);
  if (ch === "O") {
    P(c, COL.ol, X + 2, Y + 2, 12, 11); P(c, "#f3e6bf", X + 3, Y + 3, 10, 9); P(c, "#24386a", X + 4, Y + 4, 8, 7);
    for (let i = 0; i < 6; i++) P(c, "#eef6ff", X + 4 + (hash(i, 3) * 8 | 0), Y + 4 + ((hash(i, 4) * 7 | 0)) % 7);
    P(c, "#f3e6bf", X + 8, Y + 4, 1, 7); P(c, "#b8323a", X + 2, Y + 2, 2, 8); P(c, "#b8323a", X + 12, Y + 2, 2, 8);
  } else if (ch === "K") {
    P(c, COL.ol, X, Y + 1, T, 15); P(c, COL.stone, X + 1, Y + 2, 14, 14); P(c, COL.stoneLL, X, Y + 2, T, 2);
    for (let i = 0; i < 4; i++) P(c, COL.stoneD, X + 1, Y + 6 + i * 3, 2, 1), P(c, COL.stoneD, X + 13, Y + 5 + i * 3, 2, 1);
    P(c, "#17100e", X + 3, Y + 6, 10, 10); P(c, "#5a361c", X + 4, Y + 14, 8, 2);
    const f = frame; P(c, "#d7541a", X + 5, Y + 10 - f, 6, 4 + f); P(c, "#f29a2e", X + 6, Y + 9 + f, 4, 5 - f); P(c, "#ffe08a", X + 7, Y + 11, 2, 3); P(c, "#d7541a", X + 6 + f * 3, Y + 8, 1, 2);
  } else if (ch === "A") {
    P(c, COL.woodD, X, Y + 2, T, 12); P(c, "#4a2e18", X, Y + 3, T, 4); P(c, "#4a2e18", X, Y + 9, T, 4); P(c, COL.woodL, X, Y + 7, T, 1); P(c, COL.woodL, X, Y + 13, T, 1);
    const cols = ["#3f8a4a", "#c8a040", "#b8323a", "#8ac0f0", "#f2efe6"];
    for (let i = 0; i < 4; i++) { P(c, cols[hash(x, i, 5) * 5 | 0], X + 1 + i * 4, Y + 4, 2, 3); P(c, cols[hash(x, i, 6) * 5 | 0], X + 2 + i * 4, Y + 10, 2, 3); }
  }
}
/* jagged grass edge where a path meets grass */
function fringe(c, x, y, X, Y, same) {
  const g = (px, py) => P(c, COL.grass, px, py);
  for (let i = 0; i < T; i++) {
    const r = hash(x, y, i + 200);
    if (!same(x, y - 1)) { g(X + i, Y); if (r < .5) g(X + i, Y + 1); }
    if (!same(x, y + 1)) { g(X + i, Y + 15); if (r > .6) g(X + i, Y + 14); }
    if (!same(x - 1, y)) { g(X, Y + i); if (r < .4) g(X + 1, Y + i); }
    if (!same(x + 1, y)) { g(X + 15, Y + i); if (r > .55) g(X + 14, Y + i); }
  }
}

/* ---------------- small deco baked into the ground ---------------- */
function drawDeco(c, map, x, y) {
  const X = x * T, Y = y * T, ch = map.deco[y][x];
  const at = (ax, ay) => (ay < 0 || ay >= map.h || ax < 0 || ax >= map.w) ? " " : map.deco[ay][ax];
  if (ch === "*") {
    const cols = ["#e8484f", "#f2d04e", "#f4f0f0", "#b06ad8"];
    for (let i = 0; i < 4; i++) {
      const fx = X + 2 + (hash(x, y, i + 30) * 11 | 0), fy = Y + 2 + (hash(x, y, i + 35) * 11 | 0);
      P(c, COL.grassD, fx, fy + 2); P(c, cols[(hash(x, y, i) * 4) | 0], fx - 1, fy, 3, 1); P(c, cols[(hash(x, y, i) * 4) | 0], fx, fy - 1, 1, 3); P(c, "#f6e27a", fx, fy);
    }
  } else if (ch === "b") {
    blob(c, X + 8, Y + 9, 6, 5, "#3f8a3a", COL.leafD); blob(c, X + 6, Y + 7, 2, 1, "#5aaa4a"); P(c, "#d84a4a", X + 10, Y + 10); P(c, "#d84a4a", X + 5, Y + 11);
  } else if (ch === "r") {
    blob(c, X + 8, Y + 10, 6, 4, "#8a8a92", "#3e3e48"); blob(c, X + 6, Y + 9, 2, 1, "#aeaeb6");
  } else if (ch === "f" || ch === "g") {
    if (ch === "g") { P(c, COL.woodD, X + 0, Y + 4, 3, 11); P(c, COL.woodD, X + 13, Y + 4, 3, 11); return; }
    const fen = (ax, ay) => "fg".includes(at(ax, ay));
    if (fen(x - 1, y) || fen(x + 1, y)) {
      P(c, "rgba(0,0,0,.18)", X, Y + 14, T, 2);
      P(c, COL.wood, X, Y + 6, T, 2); P(c, COL.wood, X, Y + 10, T, 2); P(c, COL.woodD, X, Y + 8, T, 1); P(c, COL.woodD, X, Y + 12, T, 1);
      P(c, COL.woodD, X + 6, Y + 3, 4, 12); P(c, COL.woodL, X + 7, Y + 3, 2, 10);
    } else {
      P(c, "rgba(0,0,0,.18)", X + 9, Y, 2, T);
      P(c, COL.wood, X + 6, Y, 2, T); P(c, COL.woodD, X + 8, Y, 1, T);
      P(c, COL.woodD, X + 5, Y + 4, 5, 8); P(c, COL.woodL, X + 6, Y + 4, 3, 6);
    }
  } else if (ch === "n") {
    P(c, "rgba(0,0,0,.2)", X + 1, Y + 12, 14, 2);
    P(c, COL.woodD, X + 2, Y + 9, 2, 4); P(c, COL.woodD, X + 12, Y + 9, 2, 4);
    P(c, COL.wood, X + 1, Y + 7, 14, 3); P(c, COL.woodL, X + 1, Y + 7, 14, 1);
    P(c, COL.wood, X + 1, Y + 3, 14, 2); P(c, COL.woodD, X + 1, Y + 5, 14, 1); P(c, COL.woodD, X + 2, Y + 3, 1, 4); P(c, COL.woodD, X + 13, Y + 3, 1, 4);
  } else if (ch === "h") {
    blob(c, X + 8, Y + 9, 7, 6, COL.straw, COL.strawD);
    for (let i = 0; i < 5; i++) P(c, COL.strawD, X + 3 + i * 2, Y + 6 + (i % 2) * 3, 1, 3);
  } else if (ch === "k") {
    P(c, "rgba(0,0,0,.2)", X + 3, Y + 14, 11, 2);
    P(c, COL.ol, X + 3, Y + 2, 10, 13); P(c, "#8a5a30", X + 4, Y + 3, 8, 11); P(c, "#a8744a", X + 5, Y + 3, 3, 11);
    P(c, "#3a3a44", X + 4, Y + 5, 8, 1); P(c, "#3a3a44", X + 4, Y + 11, 8, 1); P(c, "#6a4426", X + 4, Y + 2, 8, 2);
  } else if (ch === "c") {
    P(c, "rgba(0,0,0,.2)", X + 2, Y + 14, 13, 2);
    P(c, COL.ol, X + 2, Y + 3, 12, 12); P(c, "#b08048", X + 3, Y + 4, 10, 10);
    P(c, "#7a5228", X + 3, Y + 8, 10, 1); P(c, "#7a5228", X + 7, Y + 4, 1, 10); P(c, "#cf9e62", X + 3, Y + 4, 10, 1);
  } else if (ch === "s") {
    P(c, "rgba(0,0,0,.2)", X + 6, Y + 14, 5, 2);
    P(c, COL.barkD, X + 7, Y + 8, 2, 7);
    P(c, COL.ol, X + 1, Y + 2, 14, 8); P(c, "#c09858", X + 2, Y + 3, 12, 6); P(c, "#d8b070", X + 2, Y + 3, 12, 1);
    P(c, "#6a4a2a", X + 4, Y + 5, 8, 1); P(c, "#6a4a2a", X + 4, Y + 7, 6, 1);
  } else if (ch === "x") {
    P(c, "rgba(0,0,0,.2)", X + 4, Y + 14, 8, 2);
    P(c, COL.barkD, X + 7, Y + 6, 2, 9); P(c, COL.barkD, X + 2, Y + 7, 12, 2);
    blob(c, X + 8, Y + 9, 3, 3, COL.straw, COL.strawD); blob(c, X + 8, Y + 3, 2, 2, "#e8d8a8", COL.strawD);
    P(c, "#c83a3a", X + 7, Y + 9, 2, 2);
  } else if (ch === "B") { // bar counter
    P(c, "rgba(0,0,0,.25)", X, Y + 14, T, 2); P(c, COL.ol, X, Y + 1, T, 14); P(c, "#c2925a", X, Y + 2, T, 4); P(c, "#dcb07a", X, Y + 2, T, 1);
    P(c, "#7a4a28", X, Y + 6, T, 8); for (let i = 2; i < T; i += 6) P(c, "#5a361c", X + i, Y + 7, 1, 6);
    if (at(x - 1, y) !== "B") { P(c, COL.ol, X, Y + 1, 1, 14); P(c, "#f2c14e", X + 5, Y + 1, 3, 4); P(c, "#fff6e0", X + 5, Y, 3, 2); }
    if (at(x + 1, y) !== "B") P(c, COL.ol, X + 15, Y + 1, 1, 14);
  } else if (ch === "M") { // table with a checked cloth and a candle
    P(c, "rgba(0,0,0,.25)", X + 1, Y + 14, 14, 2); P(c, COL.woodD, X + 2, Y + 11, 2, 4); P(c, COL.woodD, X + 12, Y + 11, 2, 4);
    P(c, COL.ol, X, Y + 2, T, 11); P(c, "#f4f0e8", X + 1, Y + 3, 14, 9);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) P(c, "#d0565c", X + 1 + i * 2, Y + 3 + j * 2, 2, 2);
    P(c, "#c9bea6", X + 1, Y + 11, 14, 1); P(c, "#f4f0e8", X + 7, Y + 4, 2, 4); P(c, "#f29a2e", X + 7, Y + 2, 2, 2); P(c, "#ffe08a", X + 7, Y + 3, 1, 1);
  } else if (ch === "N") { // the family table: lace cloth, plates, a candle in the middle
    const l = at(x - 1, y) !== "N", rr = at(x + 1, y) !== "N", mid = at(x - 1, y) === "N" && at(x + 1, y) === "N";
    P(c, "rgba(0,0,0,.25)", X + (l ? 1 : 0), Y + 14, T - (l ? 1 : 0) - (rr ? 1 : 0), 2); P(c, COL.woodD, X + 2, Y + 11, 2, 4); P(c, COL.woodD, X + 12, Y + 11, 2, 4);
    P(c, COL.ol, X + (l ? 0 : -1), Y + 2, T + (l ? 0 : 1) + (rr ? 0 : 0), 11);
    P(c, "#f6f2ea", X + (l ? 1 : 0), Y + 3, T - (l ? 1 : 0) - (rr ? 1 : 0), 9); P(c, "#dcd2bc", X, Y + 11, T, 1);
    for (let i = 0; i < T; i += 3) P(c, "#cfc4aa", X + i, Y + 3, 1, 1);
    P(c, "#7d1f26", X, Y + 6, T, 1);
    if (mid) { P(c, "#f4f0e8", X + 7, Y + 4, 2, 4); P(c, "#f29a2e", X + 7, Y + 2, 2, 2); P(c, "#ffe08a", X + 7, Y + 3, 1, 1); P(c, "#3f8a4a", X + 5, Y + 8, 6, 2); P(c, "#b8323a", X + 6, Y + 8); P(c, "#b8323a", X + 9, Y + 9); }
    else { blob(c, X + 8, Y + 8, 4, 2, "#ffffff", "#b8b3a6"); P(c, "#d8d2c2", X + 6, Y + 8, 4, 1); }
  } else if (ch === "Z") { // dresser with a lace runner, a candle and a framed photograph
    P(c, "rgba(0,0,0,.25)", X + 1, Y + 14, 14, 2);
    P(c, COL.ol, X + 1, Y + 4, 14, 11); P(c, "#8a5a30", X + 2, Y + 5, 12, 9); P(c, "#a8744a", X + 2, Y + 5, 12, 1);
    P(c, COL.ol, X + 2, Y + 9, 12, 1); P(c, "#6a4426", X + 3, Y + 7, 4, 1); P(c, "#6a4426", X + 9, Y + 7, 4, 1);
    P(c, "#f2c14e", X + 4, Y + 8); P(c, "#f2c14e", X + 11, Y + 8); P(c, "#f2c14e", X + 4, Y + 12); P(c, "#f2c14e", X + 11, Y + 12);
    P(c, "#f6f2ea", X + 2, Y + 4, 12, 2);
    P(c, COL.ol, X + 3, Y - 1, 6, 6); P(c, "#d8b070", X + 4, Y, 4, 4); P(c, "#7aa86a", X + 4, Y, 4, 2); P(c, "#8a5a30", X + 5, Y + 2, 2, 2);
    P(c, "#f4f0e8", X + 11, Y + 1, 2, 3); P(c, "#f29a2e", X + 11, Y - 1, 2, 2); P(c, "#ffe08a", X + 11, Y, 1, 1);
  } else if (ch === "q") { // a tub of live carp at the stall
    P(c, "rgba(0,0,0,.25)", X + 2, Y + 14, 13, 2);
    blob(c, X + 8, Y + 9, 7, 5, "#8a5a30", COL.ol); P(c, "#a8744a", X + 3, Y + 6, 3, 1);
    blob(c, X + 8, Y + 8, 5, 3, "#3b74c4"); P(c, "#6aa6e6", X + 5, Y + 7, 3, 1);
    blob(c, X + 8, Y + 8, 3, 1, "#d98a3a", "#8a4a1a"); P(c, "#d98a3a", X + 11, Y + 7, 2, 2); P(c, COL.ol, X + 6, Y + 8); P(c, "#cfe6ff", X + 11, Y + 6);
  } else if (ch === "j") { // chair, its back away from the table
    const r = "MN".includes(at(x - 1, y)), bx = r ? X + 11 : X + 3;
    P(c, "rgba(0,0,0,.2)", X + 3, Y + 14, 10, 1); P(c, COL.woodD, X + 4, Y + 11, 1, 4); P(c, COL.woodD, X + 11, Y + 11, 1, 4);
    P(c, COL.ol, X + 3, Y + 8, 10, 4); P(c, COL.wood, X + 4, Y + 9, 8, 2); P(c, COL.ol, bx - 1, Y + 1, 3, 9); P(c, COL.woodL, bx, Y + 2, 1, 7);
  } else if (ch === "m") { // two porcini mushrooms
    for (const [mx, my, r] of [[5, 9, 3], [11, 11, 2]]) {
      P(c, "rgba(0,0,0,.2)", X + mx - r, Y + my + r + 1, r * 2 + 1, 1);
      P(c, COL.ol, X + mx - 1, Y + my, 3, r + 2); P(c, "#efe2c0", X + mx, Y + my, 1, r + 1);
      blob(c, X + mx, Y + my - 1, r, Math.max(1, r - 1), "#8a4a24", COL.ol); P(c, "#b0683a", X + mx - 1, Y + my - r + 0, 2, 1);
    }
  } else if (ch === "u") { // stump
    P(c, "rgba(0,0,0,.22)", X + 2, Y + 13, 13, 3);
    P(c, COL.ol, X + 3, Y + 5, 10, 10); P(c, COL.bark, X + 4, Y + 8, 8, 6); P(c, COL.barkD, X + 6, Y + 9, 1, 5);
    blob(c, X + 8, Y + 6, 4, 2, "#c9a066", COL.ol); P(c, "#a07a48", X + 7, Y + 6, 3, 1);
    P(c, COL.leafL, X + 2, Y + 13, 2, 1); P(c, COL.leafL, X + 12, Y + 12, 2, 1);
  } else if (ch === "e") { // fern
    for (const [a, b] of [[-5, -4], [-2, -6], [2, -6], [5, -4], [-6, 0], [6, 0]]) {
      for (let i = 0; i <= 4; i++) P(c, i % 2 ? COL.leafL : COL.leaf, X + 8 + Math.round(a * i / 4), Y + 11 + Math.round(b * i / 4));
    }
  } else if (ch === "R") { // reeds
    for (const rx of [3, 6, 9, 12]) {
      const h = 6 + (hash(x, y, rx) * 4 | 0);
      P(c, "#5a7a3a", X + rx, Y + 15 - h, 1, h); P(c, "#6a3a1a", X + rx, Y + 14 - h, 1, 3);
    }
  } else if (ch === "o") { // brambles
    blob(c, X + 8, Y + 9, 7, 6, "#2a4a2a", COL.ol);
    for (let i = 0; i < 9; i++) P(c, i % 3 ? "#4a2a2a" : "#6a8a4a", X + 2 + (hash(x, y, i) * 12 | 0), Y + 4 + (hash(x, y, i + 9) * 10 | 0), 2, 1);
    P(c, "#8a2a5a", X + 5, Y + 7); P(c, "#8a2a5a", X + 11, Y + 10); P(c, "#8a2a5a", X + 8, Y + 12);
  } else if (ch === "F") {
    const left = at(x - 1, y) !== "F", right = at(x + 1, y) !== "F";
    P(c, "rgba(0,0,0,.22)", X, Y + 13, T, 3);
    P(c, COL.ol, X, Y + 3, T, 11); P(c, COL.bark, X, Y + 4, T, 9); P(c, "#8a6440", X, Y + 5, T, 2); P(c, COL.barkD, X, Y + 10, T, 2);
    for (let i = 1; i < T; i += 5) P(c, COL.barkD, X + i, Y + 6, 2, 1);
    if (left) { blob(c, X + 2, Y + 8, 2, 4, "#c9a066", COL.ol); P(c, "#8a6440", X + 2, Y + 8); }
    if (right) { blob(c, X + 13, Y + 8, 2, 4, "#c9a066", COL.ol); P(c, "#8a6440", X + 13, Y + 8); }
    if (left) { P(c, COL.leafD, X + 6, Y + 1, 3, 3); P(c, COL.leafL, X + 7, Y + 1, 1, 1); }
  }
}

/* ---------------- tall sprites (drawn y-sorted) ---------------- */
const SPR = {};
function makeSprites() {
  let [c, x] = mk(16, 24); // deciduous tree
  P(x, "rgba(0,0,0,.25)", 2, 20, 12, 3);
  P(x, COL.ol, 5, 14, 6, 9); P(x, COL.bark, 6, 14, 4, 9); P(x, COL.barkD, 8, 15, 1, 7);
  blob(x, 8, 8, 7, 7, COL.leaf, COL.leafD); blob(x, 6, 6, 3, 3, COL.leafL); blob(x, 5, 5, 1, 1, COL.leafLL);
  P(x, COL.leafD, 9, 11, 3, 1); P(x, COL.leafD, 11, 9, 1, 2);
  SPR.T = c;
  [c, x] = mk(16, 24); // pine
  P(x, "rgba(0,0,0,.25)", 3, 21, 10, 2);
  P(x, COL.barkD, 7, 18, 2, 5);
  for (let i = 0; i < 4; i++) { const top = 1 + i * 4, half = 2 + i * 2; for (let r = 0; r < 6; r++) { const w = Math.min(half, 1 + r); P(x, r === 5 ? COL.pineD : COL.pine, 8 - w, top + r, w * 2, 1); P(x, COL.pineL, 8 - w, top + r, 1, 1); } }
  SPR.t = c;
  [c, x] = mk(32, 44); // big linden on the green
  P(x, "rgba(0,0,0,.25)", 3, 38, 26, 5);
  P(x, COL.ol, 12, 26, 8, 17); P(x, COL.bark, 13, 26, 6, 17); P(x, COL.barkD, 16, 28, 1, 13); P(x, COL.barkD, 11, 41, 3, 2); P(x, COL.barkD, 18, 41, 3, 2);
  blob(x, 16, 15, 15, 13, COL.leaf, COL.leafD); blob(x, 11, 10, 6, 5, COL.leafL); blob(x, 9, 8, 2, 2, COL.leafLL); blob(x, 22, 14, 3, 3, COL.leafL);
  P(x, COL.leafD, 18, 22, 6, 1); P(x, COL.leafD, 6, 18, 4, 1);
  SPR.L = c;
  [c, x] = mk(16, 28); // lamp
  P(x, "rgba(0,0,0,.25)", 5, 26, 7, 2);
  P(x, "#2a2a34", 7, 8, 2, 19); P(x, "#2a2a34", 5, 25, 6, 2);
  P(x, COL.ol, 4, 1, 8, 8); P(x, "#f6dc7a", 5, 3, 6, 5); P(x, "#fff4c0", 6, 4, 2, 2); P(x, "#2a2a34", 4, 0, 8, 2);
  SPR.l = c;
  [c, x] = mk(16, 26); // well
  P(x, "rgba(0,0,0,.25)", 1, 23, 15, 3);
  P(x, COL.woodD, 2, 3, 2, 18); P(x, COL.woodD, 12, 3, 2, 18);
  P(x, COL.ol, 0, 0, 16, 5); P(x, "#a8432e", 1, 1, 14, 3); P(x, "#c8604a", 1, 1, 14, 1);
  P(x, COL.woodD, 4, 7, 8, 1); P(x, "#5a5a62", 7, 8, 1, 6); P(x, "#8a5a30", 6, 13, 3, 3);
  P(x, COL.ol, 1, 15, 14, 10); P(x, COL.stone, 2, 16, 12, 8); P(x, COL.stoneL, 2, 16, 12, 2);
  for (let i = 0; i < 3; i++) P(x, COL.stoneD, 3 + i * 4, 19, 3, 1); P(x, "#1d2c4a", 4, 17, 8, 1);
  SPR.W = c;
  [c, x] = mk(16, 24); // Christmas tree: a small spruce with baubles, candles and a star
  P(x, "rgba(0,0,0,.25)", 2, 21, 12, 3);
  P(x, COL.ol, 4, 17, 8, 6); P(x, "#8a3a2a", 5, 18, 6, 4); P(x, "#b8523a", 5, 18, 6, 1);
  for (let i = 0; i < 4; i++) { const top = 3 + i * 4, half = 2 + i * 2; for (let r = 0; r < 5; r++) { const w = Math.min(half, 1 + r); P(x, r === 4 ? COL.pineD : COL.pine, 8 - w, top + r, w * 2, 1); P(x, COL.pineL, 8 - w, top + r, 1, 1); } }
  for (const [px, py, col] of [[7, 6, "#e8484f"], [5, 10, "#f2c14e"], [10, 11, "#e8484f"], [7, 14, "#8ac0f0"], [4, 16, "#e8484f"], [11, 16, "#f2c14e"], [8, 9, "#fff6c0"], [6, 13, "#fff6c0"], [10, 14, "#fff6c0"]]) P(x, col, px, py, 1, 1);
  P(x, "#f2c14e", 7, 0, 2, 2); P(x, "#f2c14e", 6, 1, 4, 1); P(x, "#fff6c0", 7, 1);
  SPR.Y = c;
}

/* ---------------- buildings ---------------- */
const ROOF = { red: ["#b5452f", "#87301f", "#d0624a"], brown: ["#8a5a34", "#62401f", "#a8744a"], grey: ["#5a6070", "#3e4350", "#767c8c"] };
const WALL = { white: ["#ece3cf", "#c9bea6"], yellow: ["#e8cf86", "#c4a960"] };
function drawBuilding(b) {
  const over = b.kind === "chapel" ? 22 : 6;
  const [c, x] = mk(b.w * T, b.h * T + over);
  const R = (b.h - 2) * T + over, Wd = b.w * T, [rb, rd, rl] = ROOF[b.roof], [wb, wd] = WALL[b.wall];
  const dx = (b.door[0] - b.x) * T;
  // wall
  P(x, COL.ol, 0, R, Wd, 2 * T); P(x, wb, 1, R, Wd - 2, 2 * T - 1); P(x, wd, 1, R + 2 * T - 5, Wd - 2, 4);
  P(x, "#8a857a", 1, R + 2 * T - 4, Wd - 2, 3);
  // windows (skip door column)
  for (let tx = 0; tx < b.w; tx++) {
    if (tx * T === dx || (b.kind === "shop" && Math.abs(tx * T - dx) === T)) continue;
    if (tx % 2 === (b.w % 2 ? 1 : 0) || b.w <= 4) {
      const wx = tx * T + 4, wy = R + 7;
      P(x, "#3a7a4a", wx - 3, wy - 1, 2, 11); P(x, "#3a7a4a", wx + 9, wy - 1, 2, 11);
      P(x, COL.ol, wx - 1, wy - 1, 10, 11); P(x, "#f3e6bf", wx, wy, 8, 9); P(x, "#2d4a78", wx + 1, wy + 1, 6, 7);
      P(x, "#5a7ab0", wx + 1, wy + 1, 2, 2); P(x, "#f3e6bf", wx + 4, wy + 1, 1, 7); P(x, "#f3e6bf", wx + 1, wy + 4, 6, 1);
      P(x, "#7a4a28", wx - 1, wy + 10, 10, 2); P(x, "#e8484f", wx, wy + 9, 2, 1); P(x, "#f2d04e", wx + 4, wy + 9, 2, 1); P(x, "#e8484f", wx + 7, wy + 9, 1, 1);
    }
  }
  // door
  P(x, "#8a857a", dx + 2, R + T + 1, 12, 15); P(x, COL.ol, dx + 3, R + T + 2, 10, 14);
  P(x, "#7a4a28", dx + 4, R + T + 3, 8, 13); P(x, "#5a361c", dx + 7, R + T + 3, 1, 13); P(x, "#f2c14e", dx + 10, R + T + 9, 1, 2);
  P(x, "#5a361c", dx + 4, R + T + 3, 8, 1);
  // roof
  const roofTop = over;
  P(x, COL.ol, 0, roofTop, Wd, R - roofTop + 2);
  for (let y = roofTop + 1; y < R; y++) {
    const band = (y - roofTop - 1) % 4;
    P(x, band === 3 ? rd : rb, 1, y, Wd - 2, 1);
    if (band !== 3) for (let sx = ((((y - roofTop) / 4) | 0) % 2) * 3 + 1; sx < Wd - 1; sx += 6) P(x, rd, sx, y, 1, 1);
  }
  P(x, rl, 1, roofTop + 1, Wd - 2, 2); P(x, rd, 1, R - 1, Wd - 2, 2); P(x, "rgba(0,0,0,.28)", 1, R + 1, Wd - 2, 2);
  P(x, rl, 1, roofTop + 1, 2, R - roofTop - 1); P(x, rd, Wd - 3, roofTop + 1, 2, R - roofTop - 1);
  if (b.kind !== "chapel") { // chimney
    const cx = Wd - 22; P(x, COL.ol, cx, roofTop - 5, 8, 12); P(x, "#a04a3a", cx + 1, roofTop - 4, 6, 10); P(x, "#c0604a", cx + 1, roofTop - 4, 6, 2); P(x, "#2a2a30", cx + 1, roofTop - 6, 6, 2);
  }
  if (b.kind === "inn") { // hanging sign with a mug
    const sx = dx - 13, sy = R + 6;
    P(x, "#2a2a34", sx + 1, sy - 2, 12, 1); P(x, COL.ol, sx, sy, 12, 11); P(x, "#c09858", sx + 1, sy + 1, 10, 9);
    P(x, "#f2c14e", sx + 3, sy + 3, 5, 6); P(x, "#fff6e0", sx + 3, sy + 2, 5, 2); P(x, "#f2c14e", sx + 8, sy + 4, 1, 3);
  }
  if (b.kind === "shop") { // striped awning + bread sign
    const ax = dx - T, aw = 3 * T, ay = R + 1;
    for (let i = 0; i < aw; i += 4) P(x, (i / 4) % 2 ? "#f4f0e8" : "#c8323a", ax + i, ay, 4, 7);
    P(x, "rgba(0,0,0,.25)", ax, ay + 7, aw, 2);
    const sx = dx + T + 2, sy = R + T + 2;
    P(x, COL.ol, sx, sy, 12, 10); P(x, "#c09858", sx + 1, sy + 1, 10, 8); blob(x, sx + 6, sy + 5, 3, 2, "#c98a3a", "#7a4a1a");
  }
  if (b.kind === "chapel") { // tower with a cross
    const tx = dx + 2, tw = 12, ttop = 8;
    P(x, COL.ol, tx - 1, ttop, tw + 2, R - ttop + 12); P(x, wb, tx, ttop + 1, tw, R - ttop + 10); P(x, wd, tx + tw - 3, ttop + 1, 3, R - ttop + 10);
    for (let r = 0; r < 8; r++) P(x, r === 7 ? rd : "#4a5060", tx + 6 - r * .8, ttop - 7 + r, r * 1.6 + 1, 1);
    P(x, "#f2c14e", tx + 5, 0, 2, 6); P(x, "#f2c14e", tx + 3, 2, 6, 1);
    blob(x, tx + 6, ttop + 8, 2, 2, "#2d4a78", COL.ol); P(x, "#5a7ab0", tx + 5, ttop + 7);
  }
  return { canvas: c, over };
}

/* ---------------- characters ---------------- */
/* letters: o outline, h hair, s skin, e eye, c shirt, d shirt shade, w belt, p trousers, b boots */
const TPL = {
  down: [
    "................", ".....oooooo.....", "....ohhhhhho....", "...ohhhhhhhho...",
    "...ohhsssshho...", "...ohsessesho...", "...osssssssso...", "....osssssso....",
    "...occcccccco...", "..ocdccccccdco..", "..osdccccccdso..", "...owwwwwwwwo...",
    "...oppppppppo...", "...opppoopppo...", "...obbo..obbo...", "...oooo..oooo..."],
  up: [
    "................", ".....oooooo.....", "....ohhhhhho....", "...ohhhhhhhho...",
    "...ohhhhhhhho...", "...ohhhhhhhho...", "...ohhhhhhhho...", "....ohhhhhho....",
    "...occcccccco...", "..ocdccccccdco..", "..osdccccccdso..", "...owwwwwwwwo...",
    "...oppppppppo...", "...opppoopppo...", "...obbo..obbo...", "...oooo..oooo..."],
  right: [
    "................", ".....oooooo.....", "....ohhhhhho....", "...ohhhhhhhho...",
    "...ohhhhsssso...", "...ohhhssseso...", "...ohhsssssso...", "....ohsssso.....",
    "....occcccco....", "....occcccco....", "....occsscco....", "....owwwwwwo....",
    "....oppppppo....", "....oppppppo....", "....obbo.obbbo..", "....oooo.ooooo.."]
};
const STEP = {
  down: { 14: "...obbo..oooo...", 15: "...oooo........." },
  up: { 14: "...obbo..oooo...", 15: "...oooo........." },
  right: { 13: "...oppo..oppo...", 14: "..obbo....obbbo.", 15: "..oooo....ooooo." }
};
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  r = Math.max(0, Math.min(255, r * f | 0)); g = Math.max(0, Math.min(255, g * f | 0)); b = Math.max(0, Math.min(255, b * f | 0));
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
function charGrid(look, dir, step) {
  const base = dir === "left" ? "right" : dir;
  let g = TPL[base].map(r => r.split(""));
  if (step) for (const [row, s] of Object.entries(STEP[base])) g[row] = s.split("");
  const set = (x, y, v) => { if (g[y] && x >= 0 && x < 16) g[y][x] = v; };
  if (look.long) for (let y = 4; y <= 9; y++) {
    if (base === "right") { if (g[y][3] === "o" || g[y][4] === "o") { set(3, y, "h"); set(2, y, "o"); } }
    else { set(3, y, "h"); set(2, y, "o"); set(12, y, "h"); set(13, y, "o"); }
  }
  if (look.dress) for (let y = 11; y <= 13; y++) for (let x = 0; x < 16; x++) if ("wp".includes(g[y][x])) g[y][x] = "D";
  if (look.apron) {
    const xs = base === "right" ? [7, 10] : base === "down" ? [5, 10] : null;
    if (xs) for (let y = 9; y <= 13; y++) for (let x = xs[0]; x <= xs[1]; x++) if ("cdwpsD".includes(g[y][x])) g[y][x] = "A";
  }
  if (look.beard && base !== "up") {
    const xs = base === "right" ? [7, 10] : [5, 10];
    for (const y of look.beard === "full" ? [6, 7] : [6]) for (let x = xs[0]; x <= xs[1]; x++) if (g[y][x] === "s" && !(look.beard !== "full" && (x === xs[0] || x === xs[1]))) g[y][x] = "B";
    if (look.beard === "full" && base === "down") { set(4, 6, "B"); set(11, 6, "B"); }
  }
  if (look.scarf) { // headscarf over grey hair, knotted under the chin
    for (let y = 1; y <= 9; y++) for (let x = 0; x < 16; x++) if (g[y][x] === "h" && (y <= 3 || base === "up" || x <= 4 || x >= 11)) g[y][x] = "H";
    if (base !== "up") { set(3, 6, "H"); set(12, 6, "H"); set(7, 8, "H"); set(8, 8, "H"); }
  }
  if (look.hat) {
    const rows = { 0: ".....oooooo.....", 1: "....oHHHHHHo....", 2: "....oHHHHHHo....", 3: "..ooHHHHHHHHoo.." };
    for (const [r, s] of Object.entries(rows)) g[r] = s.split("");
    if (look.feather) { set(10, 0, "o"); set(11, 0, "F"); set(11, 1, "F"); set(12, 0, "o"); }
  }
  if (look.kid) { g.splice(12, 1); g.splice(9, 1); g.unshift(new Array(16).fill(".")); g.unshift(new Array(16).fill(".")); }
  if (dir === "left") g = g.map(r => r.slice().reverse());
  return g;
}
const charCache = {};
function charSprite(id, look, dir, step) {
  const key = id + dir + (step ? 1 : 0);
  if (charCache[key]) return charCache[key];
  const [c, x] = mk(16, 16);
  const col = {
    o: COL.ol, e: COL.ol, h: look.hair, s: look.skin || "#f0c8a0", c: look.shirt, d: shade(look.shirt, .78),
    w: shade(look.pants, .7), p: look.pants, b: look.boots || "#4a3020", D: look.dress || look.pants,
    A: "#f2efe6", B: look.beardCol || look.hair, H: look.hatCol || "#7a6a3a", F: "#d84a3a"
  };
  const g = charGrid(look, dir, step);
  g.forEach((row, y) => row.forEach((ch, xx) => { if (ch !== "." && col[ch]) P(x, col[ch], xx, y); }));
  return (charCache[key] = c);
}
/* animals – small, drawn with blobs */
function animalSprite(kind, frame) {
  const key = kind + frame; if (charCache[key]) return charCache[key];
  const [c, x] = mk(16, 16);
  P(x, "rgba(0,0,0,.2)", 3, 14, 10, 2);
  if (kind === "kocka") {
    blob(x, 8, 11, 4, 3, "#8a8a96", COL.ol); blob(x, 8, 6, 3, 3, "#9a9aa6", COL.ol);
    P(x, COL.ol, 4, 1, 2, 3); P(x, COL.ol, 10, 1, 2, 3); P(x, "#9a9aa6", 5, 3, 1, 1); P(x, "#9a9aa6", 10, 3, 1, 1);
    P(x, frame ? "#6a6a74" : "#e8d84a", 6, 6); P(x, frame ? "#6a6a74" : "#e8d84a", 10, 6); P(x, "#e88aa0", 8, 7);
    P(x, "#6a6a74", 6, 10, 1, 3); P(x, "#6a6a74", 9, 10, 1, 3);
    P(x, COL.ol, 12, 10 + frame, 1, 4); P(x, "#8a8a96", 13, 9 + frame, 1, 3);
  } else {
    blob(x, 8, 11, 5, 3, "#a8703a", COL.ol); blob(x, 8, 6, 3, 3, "#b8804a", COL.ol);
    P(x, "#6a4020", 4, 4, 2, 5); P(x, "#6a4020", 10, 4, 2, 5); P(x, COL.ol, 7, 6); P(x, COL.ol, 9, 6); P(x, COL.ol, 8, 8);
    P(x, "#f2efe6", 7, 10, 3, 3); P(x, "#c83a3a", 7, 9, 3, 1);
    P(x, "#a8703a", 13 - frame, 7, 1, 4);
  }
  return (charCache[key] = c);
}

/* ---------------- forest palette ---------------- */
const FOREST_COL = { grass: "#3f7a3a", grassD: "#326632", grassL: "#4c8a44" };
function withTheme(map, fn) {
  if (map.theme !== "forest") return fn();
  const keep = { grass: COL.grass, grassD: COL.grassD, grassL: COL.grassL };
  Object.assign(COL, FOREST_COL);
  try { return fn(); } finally { Object.assign(COL, keep); }
}

/* ---------------- monsters (our own designs, from Czech folklore) ---------------- */
/* big: 32 x 32 for battles; small: 16 x 16 for the map. f = animation frame 0/1 */
function drawMonster(x, kind, big, f) {
  const s = big ? 2 : 1, o = COL.ol;
  if (kind === "skritek") { // little house goblin: mossy hood, big nose, grey beard, wooden spoon
    if (big) {
      P(x, "rgba(0,0,0,.25)", 8, 29, 16, 2);
      P(x, o, 10, 26, 5, 4); P(x, o, 17, 26, 5, 4); P(x, "#4a3020", 11, 27, 3, 2); P(x, "#4a3020", 18, 27, 3, 2);
      blob(x, 16, 21, 7, 6, "#8a5a30", o); P(x, "#6a4220", 11, 24, 10, 1); P(x, "#c8a040", 15, 24, 2, 1);
      blob(x, 16, 13, 6, 5, "#e0b088", o);
      for (let i = 0; i < 9; i++) P(x, i === 8 ? o : "#4a7a3a", 9 + i * 0.5 | 0, 9 - i, 15 - i * 1.3 | 0, 1);
      P(x, o, 8, 9, 17, 1); P(x, "#3a6a2a", 9, 8, 15, 1); P(x, "#6a9a4a", 11, 5, 3, 2); P(x, "#e8d84a", 19, 1 - f, 2, 2);
      P(x, o, 12, 12, 2, 2); P(x, o, 18, 12, 2, 2); P(x, "#fff", 12, 12); P(x, "#fff", 18, 12);
      blob(x, 16, 15, 2, 2, "#c8805a", o); P(x, "#e8a07a", 15, 14);
      blob(x, 16, 19, 4, 2, "#d8d4c8", o); P(x, "#b8b4a8", 14, 20, 4, 1);
      P(x, o, 23, 14 + f, 2, 12); P(x, COL.woodL, 23, 15 + f, 1, 10); blob(x, 24, 13 + f, 2, 2, COL.wood, o);
      P(x, "#e0b088", 22, 20, 2, 2); P(x, "#e0b088", 8, 20, 2, 2);
    } else {
      P(x, "rgba(0,0,0,.25)", 4, 14, 8, 2);
      blob(x, 8, 11, 4, 3, "#8a5a30", o); blob(x, 8, 7, 3, 3, "#e0b088", o);
      P(x, o, 4, 4, 9, 1); P(x, "#4a7a3a", 5, 3, 7, 1); P(x, "#4a7a3a", 6, 2, 5, 1); P(x, "#4a7a3a", 7, 1, 3, 1); P(x, "#4a7a3a", 9, 0, 2, 1);
      P(x, o, 6, 6); P(x, o, 10, 6); P(x, "#c8805a", 8, 7, 1, 2); P(x, "#d8d4c8", 6, 9, 5, 1);
      P(x, o, 5, 14 - f, 2, 1); P(x, o, 9, 13 + f, 2, 1);
    }
  } else if (kind === "bludicka") { // will-o'-the-wisp: a floating cold flame with a small face
    const b = f ? 1 : 0;
    if (big) {
      P(x, "rgba(120,255,220,.15)", 6, 26, 20, 3);
      blob(x, 16, 17 - b, 10, 10, "rgba(120,240,210,.18)");
      blob(x, 16, 18 - b, 7, 7, "#6fe0c4", "#1d6a62");
      for (let i = 0; i < 9; i++) { const w = Math.max(1, 6 - i * 0.7 | 0); P(x, i % 2 ? "#6fe0c4" : "#9ff4dc", 16 - w + ((i + f) % 3 === 0 ? 1 : 0), 11 - i - b, w * 2 - 1, 1); }
      P(x, "#1d6a62", 15 + f, 2 - b, 2, 1);
      blob(x, 16, 19 - b, 4, 4, "#dffff6");
      P(x, "#1d4a5a", 13, 17 - b, 2, 3); P(x, "#1d4a5a", 18, 17 - b, 2, 3); P(x, "#fff", 13, 17 - b); P(x, "#fff", 18, 17 - b);
      P(x, "#1d4a5a", 15, 21 - b, 3, 2);
      for (const [px, py] of [[5, 10], [27, 14], [8, 26], [25, 5]]) P(x, "#bff8ea", px + f, py - b);
    } else {
      blob(x, 8, 8 - b, 6, 6, "rgba(120,240,210,.2)");
      blob(x, 8, 9 - b, 4, 4, "#6fe0c4", "#1d6a62");
      P(x, "#9ff4dc", 7, 3 - b, 3, 2); P(x, "#9ff4dc", 8, 1 - b + f, 1, 2);
      blob(x, 8, 10 - b, 2, 2, "#dffff6");
      P(x, "#1d4a5a", 6, 9 - b); P(x, "#1d4a5a", 10, 9 - b);
    }
  } else if (kind === "hejkal") { // forest howler: shaggy moss-green, glowing eyes, twiggy hair
    if (big) {
      P(x, "rgba(0,0,0,.28)", 5, 29, 22, 2);
      P(x, COL.barkD, 9, 2, 1, 6); P(x, COL.barkD, 7, 3, 2, 1); P(x, COL.barkD, 22, 1, 1, 7); P(x, COL.barkD, 23, 3, 2, 1); P(x, "#7aaa4a", 6, 2, 2, 1); P(x, "#7aaa4a", 24, 2, 2, 1);
      blob(x, 16, 18, 10, 11, "#557a44", o);
      for (let i = 0; i < 40; i++) P(x, hash(i, 3) < .5 ? "#6f9658" : "#3c5e36", 7 + (hash(i, 1) * 18 | 0), 9 + (hash(i, 2) * 19 | 0), 1, 2);
      blob(x, 16, 7, 6, 3, "#6a8a4a"); P(x, "#8aaa5a", 13, 5, 3, 1);
      blob(x, 16, 15, 5, 4, "#203420");
      P(x, "#f2e04e", 12, 13, 3, 2); P(x, "#f2e04e", 18, 13, 3, 2); P(x, "#fffbe0", 13, 13); P(x, "#fffbe0", 19, 13);
      blob(x, 16, 18, 2, 1 + f, "#120c10");
      P(x, "#557a44", 4, 16, 3, 10); P(x, "#557a44", 25, 16, 3, 10); P(x, o, 4, 26 + f, 1, 2); P(x, o, 6, 26 + f, 1, 2); P(x, o, 25, 26 - f, 1, 2); P(x, o, 27, 26 - f, 1, 2);
      P(x, o, 11, 28, 4, 2); P(x, o, 18, 28, 4, 2);
    } else {
      P(x, "rgba(0,0,0,.25)", 3, 14, 10, 2);
      P(x, COL.barkD, 4, 0, 1, 3); P(x, COL.barkD, 11, 0, 1, 3);
      blob(x, 8, 8, 5, 6, "#557a44", o); P(x, "#6a8a4a", 5, 3, 6, 1);
      for (let i = 0; i < 8; i++) P(x, "#4e7448", 4 + (hash(i, 5) * 8 | 0), 6 + (hash(i, 6) * 7 | 0));
      P(x, "#f2e04e", 6, 6, 1 + f, 1); P(x, "#f2e04e", 9, 6, 1 + f, 1);
      P(x, o, 5, 14, 2, 1); P(x, o, 9, 14, 2, 1);
    }
  } else if (kind === "kralovna") { // Queen of the Wisps: a pale lady in a gown of cold flame, a crown of small flames and a green lantern
    const b = f ? 1 : 0;
    if (big) {
      P(x, "rgba(120,255,220,.16)", 5, 28, 22, 3);
      blob(x, 16, 15 - b, 14, 14, "rgba(120,240,210,.12)");
      for (let i = 0; i < 15; i++) { // the gown: a tapering flame, tongues flicking
        const w = 6 + i, y0 = 14 + i - b; if (y0 > 29) break;
        P(x, i % 2 ? "#2fa89a" : "#4cc8b4", 16 - (w >> 1) + ((i + f) % 3 === 0 ? 1 : 0), y0, w, 1);
        P(x, "#1d6a62", 16 - (w >> 1) - 1, y0, 1, 1); P(x, "#1d6a62", 16 + (w >> 1), y0, 1, 1);
      }
      for (let i = 0; i < 5; i++) P(x, "#9ff4dc", 13 + i * 2 - f, 17 + i * 2.2 | 0, 1, 2); // bright streaks in the skirt
      for (let i = 0; i < 9; i++) { P(x, "#6fe0c4", 9 - (i >> 2) + f, 7 + i, 2, 1); P(x, "#6fe0c4", 21 + (i >> 2) - f, 7 + i, 2, 1); } // long flame hair
      blob(x, 16, 16 - b, 4, 3, "#dffff6", "#1d6a62");
      blob(x, 16, 9 - b, 4, 4, "#e8f4ee", "#1d4a5a");
      P(x, "#1d4a5a", 14, 9 - b, 1, 2); P(x, "#1d4a5a", 18, 9 - b, 1, 2); P(x, "#6fe0c4", 14, 9 - b); P(x, "#6fe0c4", 18, 9 - b); P(x, "#1d4a5a", 16, 12 - b, 1, 1);
      P(x, "#e8d84a", 12, 5 - b, 9, 1); // crown band, five little flames above it
      for (let i = 0; i < 5; i++) { const fx = 12 + i * 2; P(x, "#fff6c0", fx, 3 - b - (i % 2 ? f : 1 - f), 1, 2); P(x, "#9ff4dc", fx, 2 - b - (i % 2 ? f : 1 - f)); }
      P(x, "#dffff6", 22, 15 - b, 3, 2); P(x, o, 26, 13 - b, 1, 8); // arm and the lantern's pole
      P(x, "#2a3a3a", 24, 20 - b, 6, 6); P(x, "#fff6c0", 25, 21 - b, 4, 4); P(x, "#9ff4dc", 26, 22 - b, 2, 2); P(x, o, 25, 19 - b, 4, 1);
      for (const [px, py] of [[4, 8], [28, 11], [6, 24], [27, 3]]) P(x, "#bff8ea", px + f, py - b);
    } else {
      blob(x, 8, 8 - b, 7, 7, "rgba(120,240,210,.18)");
      for (let i = 0; i < 8; i++) { const w = 3 + i; P(x, i % 2 ? "#2fa89a" : "#4cc8b4", 8 - (w >> 1), 7 + i - b, w, 1); }
      blob(x, 8, 5 - b, 2, 2, "#e8f4ee", "#1d4a5a"); P(x, "#1d4a5a", 7, 5 - b); P(x, "#1d4a5a", 9, 5 - b);
      P(x, "#e8d84a", 6, 3 - b, 5, 1); P(x, "#fff6c0", 6, 1 - b + f); P(x, "#fff6c0", 8, 0 - b + 1 - f); P(x, "#fff6c0", 10, 1 - b + f);
      P(x, "#fff6c0", 13, 9 - b, 2, 3); P(x, "#2a3a3a", 13, 8 - b, 2, 1);
    }
  } else if (kind === "panak") { // straw training dummy with a sack head
    if (big) {
      P(x, "rgba(0,0,0,.25)", 9, 29, 14, 2);
      P(x, o, 15, 10, 3, 20); P(x, COL.bark, 16, 10, 1, 20);
      P(x, o, 5, 13, 22, 3); P(x, COL.bark, 6, 14, 20, 1);
      blob(x, 16, 19, 6, 6, COL.straw, COL.strawD); for (let i = 0; i < 6; i++) P(x, COL.strawD, 12 + i * 2, 15 + (i % 2) * 4, 1, 4);
      blob(x, 16, 19, 2, 2, "#c83a3a"); P(x, "#f4f0e8", 16, 19);
      blob(x, 16, 7, 5, 5, "#d8c8a0", "#8a7a5a"); P(x, "#5a4a3a", 13, 6, 2, 1); P(x, "#5a4a3a", 18, 6, 2, 1); P(x, "#5a4a3a", 14, 10, 5, 1);
      P(x, COL.straw, 4, 12 - f, 2, 3); P(x, COL.straw, 26, 12 + f, 2, 3); P(x, "#8a7a5a", 13, 2, 7, 1);
    } else {
      P(x, COL.barkD, 7, 6, 2, 9); P(x, COL.barkD, 2, 7, 12, 2);
      blob(x, 8, 9, 3, 3, COL.straw, COL.strawD); blob(x, 8, 3, 2, 2, "#d8c8a0", COL.strawD); P(x, "#c83a3a", 7, 9, 2, 2);
    }
  }
}
function monsterSprite(kind, big, f) {
  const key = "mon" + kind + (big ? "B" : "s") + f; if (charCache[key]) return charCache[key];
  const [c, x] = mk(big ? 32 : 16, big ? 32 : 16);
  drawMonster(x, kind, big, f);
  return (charCache[key] = c);
}
/* battle backdrop, 80 x 48 */
function drawBackdrop(x, where) {
  if (where === "bog") { // night over the bog: dark water, reeds, drifting cold lights
    ["#0f2230", "#14303a", "#1a3e44"].forEach((c, i) => P(x, c, 0, i * 9, 80, 9));
    for (let i = 0; i < 9; i++) x.drawImage(SPR.t, i * 10 - 3 + (hash(i, 7) * 4 | 0), 2 + (hash(i, 8) * 5 | 0));
    P(x, "#1c4a50", 0, 27, 80, 21);
    for (let i = 0; i < 46; i++) P(x, hash(i, 9) < .5 ? "#2c6a68" : "#143a40", hash(i, 11) * 80 | 0, 28 + (hash(i, 10) * 19 | 0), 3, 1);
    blob(x, 40, 40, 19, 4, "#123238");
    for (const rx of [6, 14, 63, 72]) { P(x, "#2a5a3a", rx, 22, 1, 7); P(x, "#2a5a3a", rx + 2, 24, 1, 5); P(x, "#5a4a2a", rx, 20, 1, 3); }
    for (const [px, py] of [[10, 14], [28, 20], [58, 12], [70, 20], [46, 8]]) { P(x, "rgba(120,240,210,.35)", px, py, 3, 3); P(x, "#dffff6", px + 1, py + 1); }
    return;
  }
  const forest = where !== "yard";
  const sky = forest ? ["#1d3a2e", "#244836", "#2c5640"] : ["#6aa6e6", "#8ac0f0", "#b8dcf8"];
  sky.forEach((c, i) => P(x, c, 0, i * 9, 80, 9));
  for (let i = 0; i < 9; i++) { const tx = i * 10 - 3 + (hash(i, 7) * 4 | 0); x.drawImage(forest ? SPR.t : SPR.T, tx, 4 + (hash(i, 8) * 6 | 0)); }
  P(x, forest ? "#2f6230" : COL.grass, 0, 27, 80, 21);
  for (let i = 0; i < 40; i++) P(x, forest ? "#3f7a3a" : COL.grassL, hash(i, 9) * 80 | 0, 28 + (hash(i, 10) * 19 | 0), 2, 1);
  blob(x, 40, 40, 17, 4, forest ? "#264f28" : COL.grassD);
}
