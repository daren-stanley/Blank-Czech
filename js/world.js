/* Vzpomínky – world: tile map, movement, NPCs, interaction, rendering. */
"use strict";
const VIEW_W = 10, VIEW_H = 9, STEP_TIME = 0.21;
const SOLID_DECO = "TtbrfnlxhkcWsFumoBMNZYq";
const MAPS = {};
const RESPAWN_MS = 120000;
const W = { map: null, solid: null, ground: [], gctx: [], statics: [], npcs: [], mons: [], player: null, cam: { x: 0, y: 0 }, t: 0, paused: true, grace: 0, fade: 0 };
const view = $("view"), vctx = view.getContext("2d");
vctx.imageSmoothingEnabled = false;
function setViewHeight(h) { if (view.height !== h) { view.height = h; vctx.imageSmoothingEnabled = false; } }

function loadMap(src) {
  // a working copy: deco as editable rows, gates opened by story flags, picked mushrooms removed
  const m = Object.assign({}, src, { deco: src.deco.map(r => r.split("")) });
  for (const g of m.gates || []) if (S.flags[g.flag]) for (const [x, y] of g.clear) m.deco[y][x] = " ";
  for (const g of m.sets || []) if (S.flags[g.flag]) for (const [x, y, ch] of g.at) m.deco[y][x] = ch; // things that appear with the story
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++)
    if (m.deco[y][x] === "m" && S.picked[`${m.id}:${x},${y}`] === dayStr()) m.deco[y][x] = " ";
  W.map = m;
  const solid = new Uint8Array(m.w * m.h);
  const setS = (x, y, v = 1) => { if (x >= 0 && y >= 0 && x < m.w && y < m.h) solid[y * m.w + x] = v; };
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const d = m.deco[y][x];
    if ("~XvOKA".includes(m.ground[y][x]) || SOLID_DECO.includes(d)) setS(x, y);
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
  W.gctx = [];
  W.ground = [0, 1].map(f => {
    const [c, x] = mk(m.w * T, m.h * T); W.gctx.push(x);
    withTheme(m, () => {
      for (let y = 0; y < m.h; y++) for (let xx = 0; xx < m.w; xx++) drawGround(x, m, xx, y, f);
      for (let y = 0; y < m.h; y++) for (let xx = 0; xx < m.w; xx++) drawDeco(x, m, xx, y);
    });
    return c;
  });
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const d = m.deco[y][x];
    if (d === "T" || d === "t") W.statics.push({ img: SPR[d], x: x * T, y: y * T - 8, base: (y + 1) * T });
    if (d === "l") W.statics.push({ img: SPR.l, x: x * T, y: y * T - 12, base: (y + 1) * T });
    if (d === "W") W.statics.push({ img: SPR.W, x: x * T, y: y * T - 10, base: (y + 1) * T });
    if (d === "Y") W.statics.push({ img: SPR.Y, x: x * T, y: y * T - 8, base: (y + 1) * T });
    if (d === "L") W.statics.push({ img: SPR.L, x: x * T, y: y * T - 12, base: (y + 2) * T });
  }
  W.npcs = m.npcs.filter(n => !(n.gone && S.flags[n.gone]) && !(n.when && !S.flags[n.when])).map(n0 => {
    const n = Object.assign({}, n0, n0.moved && S.flags[n0.moved.flag] ? n0.moved : {});
    return { ...n, home: { x: n.x, y: n.y }, px: n.x * T, py: n.y * T, moving: false, mt: 0, step: false, timer: 1 + Math.random() * 3, def: NPCS[n.id] };
  });
  W.mons = (m.monsters || []).map((mo, i) => ({ ...mo, id: `${m.id}:${i}`, mon: true, def: MON[mo.kind],
    home: { x: mo.x, y: mo.y }, px: mo.x * T, py: mo.y * T, dir: "down", moving: false, mt: 0, step: false, timer: 1 + Math.random() * 2 }))
    .filter(mo => !(mo.when && !S.flags[mo.when]) && !(mo.gone && S.flags[mo.gone]) && !(S.defeated[mo.id] && Date.now() - S.defeated[mo.id] < RESPAWN_MS));
  // a saved spot you can't walk out of (e.g. inside the trees) goes back to the map's start
  const lost = S.x != null && !reachable(m, solid, S.x, S.y);
  if (lost) { S.x = m.start.x; S.y = m.start.y; S.dir = m.start.dir; }
  const sx = S.x != null ? S.x : m.start.x, sy = S.y != null ? S.y : m.start.y;
  W.player = { x: sx, y: sy, px: sx * T, py: sy * T, dir: S.dir || m.start.dir, moving: false, mt: 0, step: false, hold: 0, lastDir: null, bumpT: 0 };
  S.map = m.id;
  $("hudPlace").textContent = placeName(m);
}
/* can you walk between the map's start and this tile? */
function reachable(m, solid, x, y) {
  if (!(x >= 0 && y >= 0 && x < m.w && y < m.h)) return false;
  const seen = new Uint8Array(m.w * m.h), todo = [[m.start.x, m.start.y]];
  seen[m.start.y * m.w + m.start.x] = 1;
  while (todo.length) {
    const [cx, cy] = todo.pop();
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = cx + dx, ny = cy + dy, i = ny * m.w + nx;
      if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || solid[i] || seen[i]) continue;
      seen[i] = 1; todo.push([nx, ny]);
    }
  }
  return !!seen[y * m.w + x];
}
function rebakeTile(x, y) {
  const m = W.map;
  withTheme(m, () => W.gctx.forEach((c, f) => { drawGround(c, m, x, y, f); drawDeco(c, m, x, y); }));
}
/* walk to another map: fade out, load, fade in */
function goMap(id, x, y, dir) {
  W.paused = true; W.fade = 1.6;
  setTimeout(() => {
    // no save() between these lines: it copies the old map's position back over S.x / S.y
    S.x = x; S.y = y; S.dir = dir;
    loadMap(MAPS[id]); hud(); save();
    W.paused = false; W.grace = 1.2;
    if (id === "forest" && !S.flags.forestTip) { S.flags.forestTip = true; setTimeout(() => toast(t("Walk into a monster to fight it", "Bojuj s příšerou: vejdi do ní")), 500); }
  }, 220);
}

/* ---------- queries ---------- */
const inMap = (x, y) => x >= 0 && y >= 0 && x < W.map.w && y < W.map.h;
const npcAt = (x, y) => W.npcs.find(n => (n.x === x && n.y === y) || (n.moving && n.tx === x && n.ty === y));
const monAt = (x, y) => W.mons.find(n => (n.x === x && n.y === y) || (n.moving && n.tx === x && n.ty === y));
function blocked(x, y, self) {
  if (!inMap(x, y) || W.solid[y * W.map.w + x]) return true;
  const n = npcAt(x, y) || monAt(x, y); if (n && n !== self) return true;
  const p = W.player; if (self && ((p.x === x && p.y === y) || (p.moving && p.tx === x && p.ty === y))) return true;
  return false;
}
function facing() { const p = W.player, [dx, dy] = DIRS[p.dir]; return [p.x + dx, p.y + dy]; }
function thingAt(x, y) {
  if (!inMap(x, y)) return null;
  const n = npcAt(x, y); if (n) return { kind: "npc", n };
  const mo = monAt(x, y); if (mo) return { kind: "mon", n: mo };
  if (W.map.deco[y][x] === "B") { const h = npcAt(x, y - 1); if (h) return { kind: "npc", n: h }; } // across the bar
  if (W.map.deco[y][x] === "M") return { kind: "table", x, y };
  const pu = pickupAt(x, y); if (pu) return { kind: "pickup", pu };
  for (const b of W.map.buildings) if (b.door[0] === x && b.door[1] === y) return { kind: b.id === "obchod" && S.flags.shopOpen ? "shop" : b.id === "hospoda" && S.flags.restOpen ? "inn" : b.id === "dum" && S.flags.houseOpen ? "home" : "door", b };
  const s = W.map.signs.find(s => s.x === x && s.y === y); if (s) return { kind: "sign", s };
  const d = W.map.deco[y][x];
  if (d === "m") return { kind: "pick", x, y };
  if (W.map.items[d]) return { kind: "item", say: W.map.items[d] };
  if (W.map.items[W.map.ground[y][x]]) return { kind: "item", say: W.map.items[W.map.ground[y][x]] };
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
  if (th.kind === "mon") return fight(th.n);
  if (th.kind === "pick") return pickMushroom(th.x, th.y);
  if (th.kind === "pickup") return pickUp(th.pu);
  if (th.kind === "shop") return openShop();
  if (th.kind === "inn") { sfx("open"); return enterInn(); }
  if (th.kind === "home") { sfx("open"); return enterHome(); }
  if (th.kind === "table") return sitDown(th.x, th.y);
  if (th.kind === "door") { const b = th.b; return sayNarration(b.door_say, x => x.drawImage(b._img, (b.door[0] - b.x) * T, b._img.height - T, T, T, 0, 0, 16, 16), t("dveře · door", "door · dveře")); }
  if (th.kind === "sign") return sayNarration(th.s.say, x => drawDeco(x, { deco: ["s"], ground: ["."], w: 1, h: 1 }, 0, 0), t("cedule · sign", "sign · cedule"));
  if (th.kind === "item") return sayNarration(th.say, x => x.drawImage(W.ground[0], fx * T, fy * T, T, T, 0, 0, 16, 16));
}
function sitDown(x, y) {
  if (W.npcs.some(n => n.id !== "cisnik" && n.y === y && Math.abs(n.x - x) === 1)) return sayNarration("[Obsazeno|Taken|obsazeno=occupied]. [Ostatní stoly jsou volné|The other tables are free|ostatní=the other, remaining · stoly=tables (plural) · jsou=are · volné=free (plural)].", c => c.drawImage(W.ground[0], x * T, y * T, T, T, 0, 0, 16, 16), t("stůl · table", "table · stůl"));
  // take the nearer chair and face the table
  const p = W.player, near = p.x > x ? 1 : -1;
  const side = [near, -near].find(s => !blocked(x + s, y) || (p.x === x + s && p.y === y));
  if (side) Object.assign(p, { x: x + side, y, px: (x + side) * T, py: y * T, dir: side > 0 ? "left" : "right" });
  return dine();
}
function talkTo(n) {
  const p = W.player, def = n.def;
  n.dir = { up: "down", down: "up", left: "right", right: "left" }[p.dir];
  n.timer = 4;
  const first = !S.flags["talked_" + n.id];
  const q = def.quest && def.quest();
  const steps = q || (first ? def.first : pick(def.againFn ? def.againFn() : def.again).map(s => ({ s })));
  const portrait = x => def.animal ? x.drawImage(animalSprite(def.animal, 0), 0, 0) : x.drawImage(charSprite(n.id, def.look, "down", false), 0, 0);
  W.paused = true;
  startTalk({ name: def.name, role: def.role, portrait, id: n.id }, steps, done => {
    W.paused = false;
    if (first && done) {
      S.flags["talked_" + n.id] = true; S.xp += def.animal ? 2 : 10; bumpStreak(); save(); hud();
      setTimeout(() => { sfx("xp"); toast(`+${def.animal ? 2 : 10} ⭐ ${def.name}`); }, 150);
    }
  });
}

/* ---------- monsters and mushrooms ---------- */
function fight(mo) {
  if (W.paused || !W.mons.includes(mo)) return;
  if (mo.boss) return bossFight(mo); // a boss has a scene first, and never respawns
  if (S.hp <= 0) S.hp = 1;
  mo.moving = false; mo.px = mo.x * T; mo.py = mo.y * T;
  startBattle(mo.kind, res => {
    if (res === "win") { S.defeated[mo.id] = Date.now(); W.mons = W.mons.filter(m => m !== mo); }
    if (res === "lose") return wakeAtInn();
    W.paused = false; W.grace = 1.5; hud(); save();
  });
}
function wakeAtInn() {
  S.hp = S.maxHp; S.x = 23; S.y = 13; S.dir = "down";
  loadMap(MAPS.village); hud(); save();
  const h = NPCS.hostinsky;
  W.paused = true;
  startTalk({ name: h.name, role: h.role, portrait: x => x.drawImage(charSprite("hostinsky", h.look, "down", false), 0, 0) }, [
    { s: "[Myslivec vás našel v lese|The forester found you in the forest|myslivec=forester · vás=you (vy, as the object) · našel=found (najít, past, he)]." },
    { s: "[Odpočiňte si|Get some rest|odpočiňte si=rest (said to vy)]. [Teď jste v pořádku|Now you're all right|teď=now · jste=you are (být · vy) · v pořádku=all right, OK]." }
  ], () => { W.paused = false; hud(); });
}
const HOUBY = ["jednu houbu", "dvě houby", "tři houby", "čtyři houby", "pět hub", "šest hub", "sedm hub", "osm hub", "devět hub"];
function pickMushroom(x, y) {
  W.map.deco[y][x] = " "; W.solid[y * W.map.w + x] = 0; rebakeTile(x, y);
  S.picked[`${W.map.id}:${x},${y}`] = dayStr();
  S.items.houby++; save(); sfx("coin");
  const n = S.items.houby, form = HOUBY[Math.min(n, 9) - 1];
  const why = n === 1 ? "jednu houbu=one mushroom (accusative: houba → houbu)" : n <= 4 ? `${form}=${n} mushrooms (after 2, 3, 4: plural houby)` : `${form}=${n} mushrooms (after 5 and up: genitive plural hub)`;
  sayNarration(`[Houba|A mushroom|houba=mushroom (feminine)]! [Mám ${form}|I've got ${n} mushroom${n > 1 ? "s" : ""}|mám=I have · ${why}].`,
    c => withTheme(W.map, () => { const mini = { theme: W.map.theme, deco: ["m"], ground: ["."], w: 1, h: 1 }; drawGround(c, mini, 0, 0, 0); drawDeco(c, mini, 0, 0); }), t("houba · mushroom", "mushroom · houba"));
}

/* things lying on the ground that you walk over or pick up with A (e.g. the crystal under the linden) */
const pickupAt = (x, y) => (W.map.pickups || []).find(p => p.x === x && p.y === y && !S.flags[p.flag]);
function pickUp(pu) {
  S.flags[pu.flag] = true; S.items[pu.item] = (S.items[pu.item] || 0) + 1; save(); sfx("crystal");
  W.paused = true;
  startTalk({ name: t("krystal · crystal", "crystal · krystal"), role: "", portrait: x => x.drawImage(crystalSprite(1), 0, 0) }, [
    { s: "[Krystal|A crystal|krystal=crystal (masculine)]! [Svítí|It's glowing|svítí=it shines (svítit · on)]." },
    { s: "[Je studený|It's cold|je=it is · studený=cold (masculine, matches krystal)]. Something stirs, just out of reach…" }
  ], () => { W.paused = false; if (S.crystals === 0 && S.items.krystal) setTimeout(() => useCrystal(() => toast(t("💎 More crystals: the shop · Menu → Vzpomínky", "💎 Další krystaly: obchod · Menu → Memories"), 3500)), 200); });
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
/* snow over the village once Christmas Eve has begun; dusk once everything is ready */
const snowOn = () => !!(W.map && W.map.id === "village" && S.flags.ste_start);
const duskOn = () => !!(W.map && W.map.id === "village" && S.flags.ste_start && !S.flags.ste_done && typeof steDoneN === "function" && steDoneN() >= 4);
function snowStep(dt) {
  if (!W.flakes) W.flakes = Array.from({ length: 46 }, (_, i) => ({ x: hash(i, 1) * 160, y: hash(i, 2) * 144, v: 9 + hash(i, 3) * 12, p: hash(i, 4) * 6.3 }));
  for (const f of W.flakes) { f.y += f.v * dt; f.x += Math.sin(W.t * 1.3 + f.p) * 7 * dt; if (f.y > 146) { f.y = -2; f.x = Math.random() * 160; } if (f.x < -2) f.x += 164; if (f.x > 162) f.x -= 164; }
}
function update(dt) {
  W.t += dt;
  if (snowOn()) snowStep(dt);
  const p = W.player;
  if (W.fade > 0) W.fade = Math.max(0, W.fade - dt * 2.5);
  if (!W.paused) {
    p.bumpT -= dt; W.grace -= dt;
    if (p.moving) {
      advance(p, dt);
      if (!p.moving) {
        S.x = p.x; S.y = p.y; S.dir = p.dir;
        const pu = pickupAt(p.x, p.y); if (pu) return pickUp(pu);
        const ex = (W.map.exits || []).find(e => e.x === p.x && e.y === p.y);
        if (ex && ex.soon) return roadSoon(ex);
        if (ex) return goMap(ex.to, ex.tx, ex.ty, ex.dir);
        const d = heldDir(); if (d) tryMove(p, d, STEP_TIME);
      }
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
            if (th && ["door", "shop", "inn", "home"].includes(th.kind) && d === "up") interact();
            if (th && th.kind === "mon" && W.grace <= 0) return fight(th.n);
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
    for (const mo of W.mons) {
      if (mo.boss) continue; // bosses wait where they are
      if (mo.moving) { advance(mo, dt); continue; }
      mo.timer -= dt;
      if (mo.timer > 0) continue;
      mo.timer = 0.9 + Math.random() * 1.8;
      // hejkal and bludička drift towards you when you are close
      const dx = p.x - mo.x, dy = p.y - mo.y, near = Math.abs(dx) + Math.abs(dy);
      let d = pick(Object.keys(DIRS));
      if (near <= 3 && mo.kind !== "skritek" && Math.random() < 0.6) d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
      const [mx, my] = DIRS[d], tx = mo.x + mx, ty = mo.y + my;
      if (tx === p.x && ty === p.y && !p.moving) { mo.dir = d; if (W.grace <= 0) return fight(mo); continue; }
      if (Math.abs(tx - mo.home.x) <= mo.wander + 1 && Math.abs(ty - mo.home.y) <= mo.wander + 1) tryMove(mo, d, 0.4);
    }
    saveT += dt;
    if (saveT > 3) { saveT = 0; save(); }
  }
  const m = W.map, vw = VIEW_W * T, vh = view.height;
  // while a text box covers the bottom of the picture, the camera keeps the speakers in the part you can still see
  W.cover = W.cover || 0; W.coverNow = (W.coverNow || 0) + (W.cover - (W.coverNow || 0)) * Math.min(1, dt * 9);
  if (Math.abs(W.cover - W.coverNow) < 0.4) W.coverNow = W.cover;
  const seen = vh - W.coverNow, sp = W.cover ? speakerNpc() : null, fy = sp ? (p.py + sp.py) / 2 : p.py;
  W.cam.x = Math.max(0, Math.min(m.w * T - vw, p.px + 8 - vw / 2));
  const ty = m.h * T <= seen ? (m.h * T - seen) / 2 : Math.max(0, Math.min(m.h * T - seen, fy + 8 - seen / 2));
  let cy = ty;
  if (!W.cover) { // full screen: never let the see-through controls hide the hero, even at the bottom of a map
    const pad = padCover(); if (pad) cy = Math.max(cy, p.py + 18 - (vh - pad));
  }
  if (W.ease > 0 && W.easeMap === m) { W.ease -= dt; W.cam.y += (cy - W.cam.y) * Math.min(1, dt * 10); } else W.cam.y = cy;
  W.easeMap = m; if (W.cover) W.ease = 0.5;
}

/* how much of the picture (in game pixels) the d-pad and buttons lie over */
function padCover() {
  const g = $("game"); if (!g.classList.contains("full")) return 0;
  const d = $("dpad").getBoundingClientRect(), v = view.getBoundingClientRect();
  return v.height ? Math.max(0, (v.bottom - d.top) / v.height * view.height) : 0;
}

/* ---------- render ---------- */
/* the villager who is talking right now, if they are on this map */
const speakerNpc = () => typeof D !== "undefined" && D && D.speaker ? W.npcs.find(n => n.id === D.speaker) || W.mons.find(m => m.kind === D.speaker) || null : null;
/* candlelight in the house on Christmas Eve */
const candleOn = () => !!(W.map && W.map.id === "dum" && S.flags.ste_ready && !S.flags.ste_done);
function drawCandlelight(cx, cy) {
  const f = 1 + Math.sin(W.t * 7) * 0.02 + Math.sin(W.t * 11.3) * 0.015;
  const g = vctx.createRadialGradient(80 - cx, 74 - cy, 8, 80 - cx, 74 - cy, 92 * f);
  g.addColorStop(0, "rgba(255,190,90,.20)"); g.addColorStop(.45, "rgba(120,60,30,.12)"); g.addColorStop(1, "rgba(14,8,40,.62)");
  vctx.fillStyle = g; vctx.fillRect(0, 0, 160, view.height);
}
function drawSpeaker(n, cx, cy) { // a small speech bubble with three dots
  const p = W.player, above = p.x === n.x && p.y === n.y - 1; // do not cover the hero
  const x = Math.round(n.px - cx + (above ? 16 : 3)), y = above ? Math.round(n.py - cy - 4) : Math.round(n.py - cy - 12), k = (W.t * 4 | 0) % 4;
  vctx.fillStyle = COL.ol; vctx.fillRect(x - 1, y, 12, 7); vctx.fillRect(x, y - 1, 10, 9); vctx.fillRect(x + 4, y + 8, 3, 1);
  vctx.fillStyle = "#fff"; vctx.fillRect(x, y, 10, 7); vctx.fillRect(x + 4, y + 7, 2, 1);
  vctx.fillStyle = "#3a6ab8"; for (let i = 0; i < 3; i++) if (i < k || k === 0) vctx.fillRect(x + 1 + i * 3, y + 3, 2, 2);
}
function shadow(x, y) { vctx.fillStyle = "rgba(0,0,0,.22)"; vctx.fillRect(x + 3, y + 14, 10, 2); vctx.fillRect(x + 4, y + 13, 8, 1); }
function render() {
  const cx = Math.round(W.cam.x), cy = Math.round(W.cam.y);
  if (W.coverNow || view.height > 144) { vctx.fillStyle = "#10131c"; vctx.fillRect(0, 0, 160, view.height); }
  vctx.drawImage(W.ground[(W.t / 0.7 | 0) % 2], -cx, -cy);
  const list = [];
  for (const s of W.statics) if (s.x - cx < 170 && s.x + s.img.width - cx > -10 && s.y - cy < view.height + 16 && s.base - cy > -10) list.push(s);
  for (const pu of W.map.pickups || []) if (!S.flags[pu.flag]) list.push({ img: crystalSprite((W.t * 2 | 0) % 2), x: pu.x * T, y: pu.y * T - 2 - (Math.sin(W.t * 3) > 0 ? 1 : 0), base: pu.y * T + 1 });
  const chars = [...W.npcs, ...W.mons, W.player];
  for (const e of chars) list.push({ e, base: e.py + T + (e === W.player ? 0.5 : 0) });
  list.sort((a, b) => a.base - b.base);
  for (const it of list) {
    if (it.img) { vctx.drawImage(it.img, it.x - cx, it.y - cy); continue; }
    const e = it.e, x = e.px - cx, y = e.py - cy - 2;
    if (x < -16 || x > 176 || y < -20 || y > view.height + 16) continue;
    if (!e.mon) shadow(x, y + 2);
    let img;
    if (e.mon) { vctx.drawImage(monsterSprite(e.kind, false, (W.t * 2 + e.home.x) % 2 < 1 ? 0 : 1), x, y - (e.kind === "bludicka" ? 3 : 0)); continue; }
    if (e === W.player) img = charSprite("hero", heroLook(), e.dir, e.moving && e.mt > 0.2 && e.mt < 0.8);
    else if (e.def.animal) img = animalSprite(e.def.animal, (W.t * 1.2 + e.x) % 3 < 0.4 ? 1 : 0);
    else img = charSprite(e.id, e.def.look, e.dir, e.moving && e.mt > 0.2 && e.mt < 0.8);
    const flip = e.moving && e.step && (e.dir === "up" || e.dir === "down");
    if (flip) { vctx.save(); vctx.translate(x + 16, y); vctx.scale(-1, 1); vctx.drawImage(img, 0, 0); vctx.restore(); }
    else vctx.drawImage(img, x, y);
  }
  if (duskOn()) { vctx.fillStyle = "rgba(28,22,78,.34)"; vctx.fillRect(0, 0, 160, view.height); }
  if (snowOn() && W.flakes) { vctx.fillStyle = "rgba(255,255,255,.92)"; for (let oy = 0; oy < view.height; oy += 146) for (const f of W.flakes) vctx.fillRect(Math.round(f.x), Math.round(f.y) + oy, f.v > 15 ? 2 : 1, f.v > 15 ? 2 : 1); }
  if (candleOn()) drawCandlelight(cx, cy);
  const spk = speakerNpc(); if (spk) drawSpeaker(spk, cx, cy);
  // "!" over whatever you can talk to
  if (!W.paused && !W.player.moving) {
    const [fx, fy] = facing(), th = thingAt(fx, fy);
    if (th) {
      let bx = fx * T - cx + 9, by = fy * T - cy - 9 + (Math.sin(W.t * 6) > 0 ? 0 : 1);
      if (th.kind === "npc" || th.kind === "mon") { bx = th.n.px - cx + 9; by = th.n.py - cy - 11 + (Math.sin(W.t * 6) > 0 ? 0 : 1); }
      vctx.fillStyle = "#1c1622"; vctx.fillRect(bx - 1, by - 1, 7, 9);
      vctx.fillStyle = "#fff"; vctx.fillRect(bx, by, 5, 7);
      vctx.fillStyle = th.kind === "npc" ? "#c8323a" : th.kind === "mon" ? "#e07a1a" : "#3a6ab8"; vctx.fillRect(bx + 2, by + 1, 1, 3); vctx.fillRect(bx + 2, by + 5, 1, 1);
    }
  }
}
function hud() { $("hudStats").textContent = `❤ ${Math.max(0, S.hp)}/${S.maxHp}  💰 ${EN ? "£" : ""}${S.kc}  ⭐ ${S.xp}`; }

let lastT = 0;
function loop(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t;
  if (W.map) {
    update(dt); render();
    if (W.fade > 0) { vctx.fillStyle = `rgba(0,0,0,${Math.min(1, W.fade)})`; vctx.fillRect(0, 0, 160, view.height); }
  }
  requestAnimationFrame(loop);
}
