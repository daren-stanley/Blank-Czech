/* Vzpomínky – core: save state, audio (TTS + sound effects), layout, input. */
"use strict";
const VERSION = "v3.1";

/* ===================== SAVE ===================== */
const KEY = EN ? "vzp_v2_en" : "vzp_v2", OLD_KEY = "czc_v1";
const freshSave = () => ({
  v: 2, lang: LANG, names: Object.assign({}, DEFAULT_NAMES), map: "village", x: null, y: null, dir: "down",
  flags: {}, mastery: {}, said: {}, xp: 0,
  hp: 30, maxHp: 30, lvl: 1, bxp: 0, kc: 0, items: { lektvar: 0, houby: 0, napoveda: 0, kouzlo: 0, krystal: 0 }, crystals: 0, bought: {}, fav: [], skill: {}, review: {}, defeated: {}, picked: {}, streak: 0, lastDay: null, minutes: 0,
  settings: { sfx: true, speed: 0.85, fog: true, text: 1, font: null },
  created: Date.now()
});
let S = null;
function normKey(s) {
  return String(s).toLowerCase().replace(/[.,!?…:;„“"()]/g, "").replace(/\s+/g, " ").trim();
}
function loadSave() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (s && s.v === 2) { S = Object.assign(freshSave(), s); fixSave(); return true; }
  S = freshSave(); setNames(S.names);
  importLegacy();
  return false;
}
function fixSave() {
  const f = freshSave();
  S.settings = Object.assign(f.settings, S.settings || {});
  S.items = Object.assign(f.items, S.items || {});
  S.lang = LANG; setNames(S.names);
  S.bought = S.bought || {}; S.fav = Array.isArray(S.fav) ? S.fav : []; S.crystals = S.crystals || 0;
  if (!(S.hp > 0)) S.hp = S.maxHp;
}
/* Carry XP, streak, time and phrase mastery over from Czech Championship. */
function importLegacy() {
  if (EN) return; // the old course was Czech
  let o = null;
  try { o = JSON.parse(localStorage.getItem(OLD_KEY)); } catch (e) {}
  if (!o) return;
  S.xp = o.xp || 0; S.streak = o.streak || 0; S.lastDay = o.lastDay || null; S.minutes = o.minutes || 0;
  for (const [k, v] of Object.entries(o.mastery || {})) S.mastery[normKey(k)] = Math.min(5, v);
  if (o.speed) S.settings.speed = o.speed;
  S.flags.legacy = true;
}
function hasSave() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
function save() {
  if (typeof W !== "undefined" && W.player && W.map) { S.x = W.player.x; S.y = W.player.y; S.dir = W.player.dir; S.map = W.map.id; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function saveCode() { return "VZP1:" + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function loadCode(code) {
  code = String(code).trim();
  if (!code.startsWith("VZP1:")) throw new Error(t("Not a Vzpomínky save code", "Tohle není kód uložení"));
  const o = JSON.parse(decodeURIComponent(escape(atob(code.slice(5)))));
  if (o.v !== 2) throw new Error("Unknown save version");
  if ((o.lang || "cs") !== LANG) { // a code from the other language: store it there and switch
    localStorage.setItem(o.lang === "en" ? "vzp_v2_en" : "vzp_v2", JSON.stringify(o)); save(); setLang(o.lang || "cs"); return;
  }
  const font = S && S.settings.font;
  S = Object.assign(freshSave(), o); fixSave();
  S.settings.font = S.settings.font || font;
  if (typeof W !== "undefined") W.player = null; // keep the loaded position
  save();
}
const dayStr = (d = new Date()) => d.toISOString().slice(0, 10);
function bumpStreak() {
  const t = dayStr(); if (S.lastDay === t) return;
  const y = dayStr(new Date(Date.now() - 864e5));
  S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = t;
}
function streakNow() {
  const alive = S.lastDay === dayStr() || S.lastDay === dayStr(new Date(Date.now() - 864e5));
  return alive ? S.streak : 0;
}
/* time on task, only while visible and recently active */
let lastAct = Date.now();
["pointerdown", "keydown"].forEach(e => addEventListener(e, () => lastAct = Date.now(), { passive: true }));
setInterval(() => { if (!S || document.hidden || Date.now() - lastAct > 90000) return; S.minutes += 0.25; }, 15000);
addEventListener("visibilitychange", () => { if (document.hidden && S) save(); });

/* ===================== HELPERS ===================== */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let toastT = 0;
function toast(msg, ms = 2200) {
  const t = $("toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), ms);
}

/* ===================== AUDIO ===================== */
/* csVoice: the voice for the language being learned */
let csVoice = null;
function pickVoice() {
  const v = speechSynthesis.getVoices();
  csVoice = EN ? v.find(x => /^en[-_]GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null : v.find(x => /^cs/i.test(x.lang)) || null;
}
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(t, opt = {}) {
  if (!("speechSynthesis" in window) || !t) return;
  if (!opt.queue) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = EN ? "en-GB" : "cs-CZ"; if (csVoice) u.voice = csVoice;
  u.rate = opt.rate || S.settings.speed; speechSynthesis.speak(u);
}
let AC = null;
function sfx(kind) {
  if (!S || !S.settings.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume();
    const N = {
      blip: [[880, .04]], ok: [[660, .07], [990, .1]], bad: [[220, .12], [160, .16]],
      bump: [[110, .05]], hit: [[300, .04], [180, .07]], crit: [[400, .04], [600, .04], [200, .1]], heal: [[523, .06], [784, .06], [1046, .1]], coin: [[988, .05], [1318, .1]], open: [[520, .06], [780, .08]], menu: [[440, .05], [660, .05]], xp: [[523, .07], [659, .07], [784, .12]], crystal: [[1046, .06], [1318, .06], [1568, .06], [2093, .14]]
    }[kind] || [[440, .05]];
    let t = AC.currentTime;
    for (const [f, d] of N) {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = kind === "bump" ? "triangle" : "square"; o.frequency.value = f;
      g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); t += d;
    }
  } catch (e) {}
}

/* ===================== LAYOUT =====================
   Chrome on the Fold can switch to "desktop site" (≈980 px wide), which would shrink every control.
   --k scales the controls back to the phone's real size. Portrait (cover screen): the view fills
   the screen, controls on top of it. Wide (unfolded / desktop): view in the middle, d-pad and buttons at the sides. */
const FONTS = [
  { id: "clear", fam: "VzClear", name: t("Clear", "Čitelné"), what: t("made to keep letters apart", "písmena se nepletou") },
  { id: "school", fam: "VzSchool", name: t("Schoolbook", "Školní"), what: t("made for learning to read", "na učení čtení") },
  { id: "pixel", fam: "VzPixel", name: t("Chunky pixel", "Velké pixely"), what: t("16-bit look", "vzhled 16bitových her") },
  { id: "retro", fam: "VzRetro", name: t("Retro screen", "Retro obrazovka"), what: t("thin, old computer", "tenké, starý počítač") }
];
const fontNow = () => FONTS.find(f => f.id === (S && S.settings.font)) || FONTS[0];
function layout() {
  const W = innerWidth, H = innerHeight, sw = screen.width || W, r = W / sw;
  const zoom = (r > 1.25 && r < 4.5) ? r : 1;
  // Upright: the d-pad and buttons need 370 units side by side, so a narrower screen (the Fold closed) scales
  // everything down until they fit. Text shrinks less than the controls.
  const narrow = W / H > 1.15 ? Infinity : W / zoom;
  const k = zoom * Math.min(1, narrow / 375), textK = zoom * Math.min(1, narrow / 355);
  const root = document.documentElement.style;
  root.setProperty("--k", k.toFixed(3));
  root.setProperty("--t", (((S && S.settings.text) || 1) * textK / k).toFixed(3));
  root.setProperty("--font", `"${fontNow().fam}"`);
  const game = $("game"), wrap = $("viewWrap");
  const wide = W / H > 1.15;
  game.classList.toggle("wide", wide);
  let cw, ch;
  if (wide) {
    const side = 190 * k;
    ch = H - 30 * k; cw = ch * 10 / 9;
    const maxW = W - 2 * side;
    if (cw > maxW) { cw = Math.max(maxW, W * 0.5); ch = cw * 9 / 10; }
  }
  // phone: the village always fills the screen, with see-through controls on top, so nothing resizes when someone talks
  const full = !wide;
  game.classList.toggle("full", full);
  game.classList.toggle("busy", typeof talkingNow === "function" && talkingNow());
  if (full) { cw = W; ch = H; }
  if (typeof setViewHeight === "function") setViewHeight(full ? Math.ceil(240 * H / W) : 216);
  wrap.style.width = Math.floor(cw) + "px"; wrap.style.height = Math.floor(ch) + "px";
}
addEventListener("resize", () => { layout(); if (typeof placeTalk === "function") placeTalk(); });

/* ===================== INPUT ===================== */
const input = { dir: null, keys: [], onA: null, onB: null };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
(function setupPad() {
  const pad = $("dpad"); let pid = null;
  const arms = { up: pad.querySelector(".up"), down: pad.querySelector(".down"), left: pad.querySelector(".left"), right: pad.querySelector(".right") };
  function setDir(d) {
    if (input.padDir === d) return;
    input.padDir = d;
    for (const k in arms) arms[k].classList.toggle("on", k === d);
  }
  function fromEvent(e) {
    const r = pad.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < r.width * 0.1) return input.padDir;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
  }
  pad.addEventListener("pointerdown", e => { e.preventDefault(); pid = e.pointerId; pad.setPointerCapture(pid); setDir(fromEvent(e)); });
  pad.addEventListener("pointermove", e => { if (e.pointerId === pid) setDir(fromEvent(e)); });
  const end = e => { if (e.pointerId === pid) { pid = null; setDir(null); } };
  pad.addEventListener("pointerup", end); pad.addEventListener("pointercancel", end); pad.addEventListener("lostpointercapture", end);
  for (const [id, key] of [["btnA", "onA"], ["btnB", "onB"]]) {
    const b = $(id);
    b.addEventListener("pointerdown", e => { e.preventDefault(); b.classList.add("on"); input[key] && input[key](); });
    // without this the same tap also "clicks" whatever has just opened under the finger (and closes it again)
    b.addEventListener("touchend", e => e.preventDefault(), { passive: false });
    const up = () => b.classList.remove("on");
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("pointerleave", up);
  }
  const KM = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
  addEventListener("keydown", e => {
    if (["TEXTAREA", "INPUT"].includes(e.target.tagName)) return;
    const d = KM[e.key];
    if (d) { e.preventDefault(); if (!input.keys.includes(d)) input.keys.push(d); return; }
    if (e.repeat) return;
    if (["z", "Z", "Enter", " "].includes(e.key)) { e.preventDefault(); keyA(); }
    if (["x", "X", "Escape", "Backspace"].includes(e.key)) { e.preventDefault(); keyB(); }
  });
  addEventListener("keyup", e => { const d = KM[e.key]; if (d) input.keys = input.keys.filter(k => k !== d); });
  addEventListener("blur", () => { input.keys = []; setDir(null); });
  addEventListener("contextmenu", e => e.preventDefault());
})();
function heldDir() { return input.padDir || input.keys[input.keys.length - 1] || null; }
/* A/B from the keyboard go to whatever screen is open */
function keyA() { if (typeof screenKey === "function" && screenKey("A")) return; input.onA && input.onA(); }
function keyB() { if (typeof screenKey === "function" && screenKey("B")) return; input.onB && input.onB(); }

/* Offline: network first, cached copy when there is no signal. */
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
