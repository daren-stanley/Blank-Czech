/* Vzpomínky – world: tile map, movement, NPCs, interaction, rendering. */
"use strict";
const VIEW_W = 10, VIEW_H = 9, STEP_TIME = 0.21;
const SOLID_DECO = "TtbrfnlxhkcWsF";
const W = { map: null, solid: null, ground: [], statics: [], npcs: [], player: null, cam: { x: 0, y: 0 }, t: 0, paused: true };
const view = $("view"), vctx = view.getContext("2d");
vctx.imageSmoothingEnabled = false;

function loadMap(m) {
  W.map = m;
  const solid = new Uint8Array(m.w * m.h);
  const setS = (x, y, v = 1) => { if (x >= 0 && y >= 0 && x < m.w && y < m.h) solid[y * m.w + x] = v; };
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const d = m.deco[y][x];
    if (m.ground[y][x] === "~" || SOLID_DECO.includes(d)) setS(x, y);
    if (d === "L") { setS(x, y + 1); setS(x + 1, y + 1); }
  }
  W.statics = [];
  for (const b of m.buildings) {
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) setS(x, y);
    const r = drawBuilding(b); b._img = r.canvas;
    W.statics.push({ img: r.canvas, x: b.x * T, y: b.y * T - r.over, base: (b.y + b.h) * T });
  }
  W.solid = solid;
  // pre-rendered ground with small deco baked in, two water frames
  W.ground = [0, 1].map(f => {
    const [c, x] = mk(m.w * T, m.h * T);
    for (let y = 0; y < m.h; y++) for (let xx = 0; xx < m.w; xx++) drawGround(x, m, xx, y, f);
    for (let y = 0; y < m.h; y++) for (let xx = 0; xx < m.w; xx++) drawDeco(x, m, xx, y);
    return c;
  });
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const d = m.deco[y][x];
    if (d === "T" || d === "t") W.statics.push({ img: SPR[d], x: x * T, y: y * T - 8, base: (y + 1) * T });
    if (d === "l") W.statics.push({ img: SPR.l, x: x * T, y: y * T - 12, base: (y + 1) * T });
    if (d === "W") W.statics.push({ img: SPR.W, x: x * T, y: y * T - 10, base: (y + 1) * T });
    if (d === "L") W.statics.push({ img: SPR.L, x: x * T, y: y * T - 12, base: (y + 2) * T });
  }
  W.npcs = m.npcs.map(n => ({ ...n, home: { x: n.x, y: n.y }, px: n.x * T, py: n.y * T, moving: false, mt: 0, step: false, timer: 1 + Math.random() * 3, def: NPCS[n.id] }));
  const sx = S.x != null ? S.x : m.start.x, sy = S.y != null ? S.y : m.start.y;
  W.player = { x: sx, y: sy, px: sx * T, py: sy * T, dir: S.dir || m.start.dir, moving: false, mt: 0, step: false, hold: 0, lastDir: null, bumpT: 0 };
  $("hudPlace").textContent = m.name;
}

/* ---------- queries ---------- */
const inMap = (x, y) => x >= 0 && y >= 0 && x < W.map.w && y < W.map.h;
const npcAt = (x, y) => W.npcs.find(n => (n.x === x && n.y === y) || (n.moving && n.tx === x && n.ty === y));
function blocked(x, y, self) {
  if (!inMap(x, y) || W.solid[y * W.map.w + x]) return true;
  const n = npcAt(x, y); if (n && n !== self) return true;
  const p = W.player; if (self && ((p.x === x && p.y === y) || (p.moving && p.tx === x && p.ty === y))) return true;
  return false;
}
function facing() { const p = W.player, [dx, dy] = DIRS[p.dir]; return [p.x + dx, p.y + dy]; }
function thingAt(x, y) {
  if (!inMap(x, y)) return null;
  const n = npcAt(x, y); if (n) return { kind: "npc", n };
  for (const b of W.map.buildings) if (b.door[0] === x && b.door[1] === y) return { kind: "door", b };
  const s = W.map.signs.find(s => s.x === x && s.y === y); if (s) return { kind: "sign", s };
  const d = W.map.deco[y][x];
  if (W.map.items[d]) return { kind: "item", say: W.map.items[d] };
  if (W.map.ground[y][x] === "~") return { kind: "item", say: "[Voda|Water|voda=water (feminine)]. [Je studená|It's cold|je=is · studená=cold (feminine, matches voda)]." };
  const up = W.map.deco[y - 1] || "";
  if (up[x] === "L" || up[x - 1] === "L") return { kind: "item", say: "[Lípa|A linden tree|lípa=linden, the Czech national tree (feminine)]." };
  if (d === "W") return { kind: "item", say: "[Studna|A well|studna=well (feminine)]." };
  return null;
}

/* ---------- interaction ---------- */
function sayNarration(line, portrait, name = "") {
  W.paused = true;
  startTalk({ name, role: "", portrait }, [{ s: line }], () => { W.paused = false; });
}
function interact() {
  if (W.paused || W.player.moving) return;
  const [fx, fy] = facing(), th = thingAt(fx, fy);
  if (!th) return;
  if (th.kind === "npc") return talkTo(th.n);
  if (th.kind === "door") { const b = th.b; return sayNarration(b.door_say, x => x.drawImage(b._img, (b.door[0] - b.x) * T, b._img.height - T, T, T, 0, 0, 16, 16), "dveře · door"); }
  if (th.kind === "sign") return sayNarration(th.s.say, x => drawDeco(x, { deco: ["s"], ground: ["."], w: 1, h: 1 }, 0, 0), "cedule · sign");
  if (th.kind === "item") return sayNarration(th.say, x => x.drawImage(W.ground[0], fx * T, fy * T, T, T, 0, 0, 16, 16));
}
function talkTo(n) {
  const p = W.player, def = n.def;
  n.dir = { up: "down", down: "up", left: "right", right: "left" }[p.dir];
  n.timer = 4;
  const first = !S.flags["talked_" + n.id];
  const steps = first ? def.first : pick(def.again).map(s => ({ s }));
  const portrait = x => def.animal ? x.drawImage(animalSprite(def.animal, 0), 0, 0) : x.drawImage(charSprite(n.id, def.look, "down", false), 0, 0);
  W.paused = true;
  startTalk({ name: def.name, role: def.role, portrait }, steps, done => {
    W.paused = false;
    if (first && done) {
      S.flags["talked_" + n.id] = true; S.xp += def.animal ? 2 : 10; bumpStreak(); save(); hud();
      setTimeout(() => { sfx("xp"); toast(`+${def.animal ? 2 : 10} ⭐ ${def.name}`); }, 150);
    }
  });
}

/* ---------- update ---------- */
let saveT = 0;
function tryMove(e, d, time) {
  const [dx, dy] = DIRS[d]; e.dir = d;
  const tx = e.x + dx, ty = e.y + dy;
  if (blocked(tx, ty, e === W.player ? null : e)) return false;
  e.tx = tx; e.ty = ty; e.moving = true; e.mt = 0; e.time = time;
  return true;
}
function advance(e, dt) {
  e.mt += dt / e.time;
  if (e.mt >= 1) { e.x = e.tx; e.y = e.ty; e.moving = false; e.mt = 0; e.step = !e.step; }
  const k = e.moving ? e.mt : 0, ox = e.moving ? e.tx - e.x : 0, oy = e.moving ? e.ty - e.y : 0;
  e.px = Math.round((e.x + ox * k) * T); e.py = Math.round((e.y + oy * k) * T);
}
function update(dt) {
  W.t += dt;
  const p = W.player;
  if (!W.paused) {
    p.bumpT -= dt;
    if (p.moving) {
      advance(p, dt);
      if (!p.moving) { S.x = p.x; S.y = p.y; S.dir = p.dir; const d = heldDir(); if (d) tryMove(p, d, STEP_TIME); }
    } else {
      const d = heldDir();
      if (d !== p.lastDir) { p.hold = 0; p.lastDir = d; }
      if (d) {
        p.hold += dt;
        if (d !== p.dir && p.hold < 0.09) p.dir = d;
        else if (!tryMove(p, d, STEP_TIME)) {
          p.dir = d;
          if (p.bumpT <= 0) {
            p.bumpT = 0.45; sfx("bump");
            const [fx, fy] = facing(), th = thingAt(fx, fy);
            if (th && th.kind === "door" && d === "up") interact();
          }
        }
      }
    }
    for (const n of W.npcs) {
      if (n.moving) { advance(n, dt); continue; }
      if (!n.wander) continue;
      n.timer -= dt;
      if (n.timer <= 0) {
        n.timer = 1.5 + Math.random() * 3;
        const d = pick(Object.keys(DIRS)), [dx, dy] = DIRS[d];
        if (Math.abs(n.x + dx - n.home.x) <= n.wander && Math.abs(n.y + dy - n.home.y) <= n.wander) tryMove(n, d, 0.36);
        else n.dir = d;
      }
    }
    saveT += dt;
    if (saveT > 3) { saveT = 0; save(); }
  }
  const m = W.map, vw = VIEW_W * T, vh = VIEW_H * T;
  W.cam.x = Math.max(0, Math.min(m.w * T - vw, p.px + 8 - vw / 2));
  W.cam.y = Math.max(0, Math.min(m.h * T - vh, p.py + 8 - vh / 2));
}

/* ---------- render ---------- */
function shadow(x, y) { vctx.fillStyle = "rgba(0,0,0,.22)"; vctx.fillRect(x + 3, y + 14, 10, 2); vctx.fillRect(x + 4, y + 13, 8, 1); }
function render() {
  const cx = Math.round(W.cam.x), cy = Math.round(W.cam.y);
  vctx.drawImage(W.ground[(W.t / 0.7 | 0) % 2], -cx, -cy);
  const list = [];
  for (const s of W.statics) if (s.x - cx < 170 && s.x + s.img.width - cx > -10 && s.y - cy < 160 && s.base - cy > -10) list.push(s);
  const chars = [...W.npcs, W.player];
  for (const e of chars) list.push({ e, base: e.py + T + (e === W.player ? 0.5 : 0) });
  list.sort((a, b) => a.base - b.base);
  for (const it of list) {
    if (it.img) { vctx.drawImage(it.img, it.x - cx, it.y - cy); continue; }
    const e = it.e, x = e.px - cx, y = e.py - cy - 2;
    if (x < -16 || x > 176 || y < -20 || y > 160) continue;
    shadow(x, y + 2);
    let img;
    if (e === W.player) img = charSprite("hero", HERO, e.dir, e.moving && e.mt > 0.2 && e.mt < 0.8);
    else if (e.def.animal) img = animalSprite(e.def.animal, (W.t * 1.2 + e.x) % 3 < 0.4 ? 1 : 0);
    else img = charSprite(e.id, e.def.look, e.dir, e.moving && e.mt > 0.2 && e.mt < 0.8);
    const flip = e.moving && e.step && (e.dir === "up" || e.dir === "down");
    if (flip) { vctx.save(); vctx.translate(x + 16, y); vctx.scale(-1, 1); vctx.drawImage(img, 0, 0); vctx.restore(); }
    else vctx.drawImage(img, x, y);
  }
  // "!" over whatever you can talk to
  if (!W.paused && !W.player.moving) {
    const [fx, fy] = facing(), th = thingAt(fx, fy);
    if (th) {
      let bx = fx * T - cx + 9, by = fy * T - cy - 9 + (Math.sin(W.t * 6) > 0 ? 0 : 1);
      if (th.kind === "npc") { bx = th.n.px - cx + 9; by = th.n.py - cy - 11 + (Math.sin(W.t * 6) > 0 ? 0 : 1); }
      vctx.fillStyle = "#1c1622"; vctx.fillRect(bx - 1, by - 1, 7, 9);
      vctx.fillStyle = "#fff"; vctx.fillRect(bx, by, 5, 7);
      vctx.fillStyle = th.kind === "npc" ? "#c8323a" : "#3a6ab8"; vctx.fillRect(bx + 2, by + 1, 1, 3); vctx.fillRect(bx + 2, by + 5, 1, 1);
    }
  }
}
function hud() { $("hudStats").textContent = `⭐ ${S.xp}  🔥 ${streakNow()}`; }

let lastT = 0;
function loop(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t;
  if (W.map) { update(dt); render(); }
  requestAnimationFrame(loop);
}
