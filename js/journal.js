/* Vzpomínky – Deník: the hero's notebook. Handwritten diary pages (sealed in story/diary.dat, they appear as things happen),
   then a page for everyone met, with a taped-in picture and the phrases they taught you. */
"use strict";
const J = { page: 0, diary: null };
const wideBook = () => innerWidth / innerHeight > 1.15;
function diaryEntries() {
  if (!J.diary) return [];
  return J.diary[LANG].filter(e => e.c ? S.crystals >= e.c : S.flags[e.f]);
}
/* a small picture for a page: [canvas source, sx, sy, sw, sh] */
function doodleFor(key) {
  const who = id => ANI.face(id).cv, house = id => { const b = MAPS.village && MAPS.village.buildings.find(q => q.id === id); return b ? A16.building(b).b.cv : A16.linden(false).cv; };
  const M = { tip: () => A16.linden(false).cv, talked_horakova: () => who("horakova"), krystal1: () => MONART.crystal(1).cv, sword: () => who("karel"), forestOpen: () => A16.pine(0, false).cv, shopOpen: () => house("obchod"),
    restOpen: () => house("hospoda"), ste_start: () => who("kaprar"), ste_done: () => A16.xmasTree.cv, rod_done: () => who("babicka"), c6: () => MONART.crystal(0).cv, bossDone: () => MONART.big("kralovna", 0).cv };
  return (M[key] || TOWN_DOODLE[key] || (() => who("hero")))();
}
function pictureFor(src) {
  for (const id in NPCS) if (X(NPCS[id].name) === src) return ANI.face(id).cv;
  if (src === MON.kralovna.name) return doodleFor("bossDone");
  if (src === tl("Štědrý den", "Christmas Eve")) return doodleFor("ste_done");
  if (src === tl("Vzpomínky", "Memories")) return doodleFor("krystal1");
  if (src === tl("Jídelní lístek", "The menu")) return doodleFor("restOpen");
  if (MAPS.forest && src === placeName(MAPS.forest)) return doodleFor("forestOpen");
  return doodleFor("tip");
}
const roleOf = src => { for (const id in NPCS) if (X(NPCS[id].name) === src) return X(NPCS[id].role || ""); return ""; };

function journalPages() {
  const P = [], H = innerHeight / (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--k")) || 1), per = Math.max(3, Math.min(9, Math.floor((H - 330) / (62 * (S.settings.text || 1)))));
  const met = Object.keys(S.mastery).filter(k => DICT[k] && S.mastery[k] > 0), known = met.filter(k => S.mastery[k] >= 1).length;
  const groups = {}; for (const k of met) { const g = S.said[k] && NPCS[S.said[k]] ? X(NPCS[S.said[k]].name) : DICT[k].src; (groups[g] = groups[g] || []).push(k); }
  const toc = [];
  favList().forEach(([i, c], n) => { // the lesson pages you starred
    if (!n) toc.push(["★ " + t("My grammar notes", "Moje poznámky"), P.length + 2]);
    P.push({ cls: "jNote", html: `<div class="jDate">${esc(X(LESSONS[i].cz))} ${starBtn(i, c)}</div>${cardHtml(LESSONS[i].cards[c])}` });
  });
  diaryEntries().forEach((e, i) => {
    const key = e.f || "c" + e.c;
    if (!i) toc.push([t("My diary", "Můj deník"), P.length + 2]);
    P.push({ cls: "ruled", pic: doodleFor(key), html: `<div class="jDate">${t("page", "strana")} ${i + 1}</div><h2 class="jT">${lineHtml(e.t)}</h2><canvas class="jPic" data-pic></canvas><p class="jInk">${lineHtml(e.x)}</p>` });
  });
  for (const [g, ks0] of Object.entries(groups)) {
    const ks = ks0.sort((a, b) => S.mastery[b] - S.mastery[a]), n = Math.ceil(ks.length / per);
    toc.push([g, P.length + 2]);
    for (let i = 0; i < n; i++) P.push({ cls: "", pic: i ? null : pictureFor(g), html: `${i ? `<div class="jDate">${esc(g)} · ${i + 1}/${n}</div>`
        : `<div class="jHead"><canvas class="jPic small" data-pic></canvas><div><h2 class="jT">${esc(g)}</h2><small>${esc(roleOf(g))}</small></div></div>`}
      <div class="jList">${ks.slice(i * per, (i + 1) * per).map(k => { const d = DICT[k], v = S.mastery[k], m = Math.min(5, Math.floor(v)); return `
        <button class="jw ${v >= 1 ? "k" : ""}" data-say="${esc(d.cz)}"><span><b>${esc(d.cz)}</b><small>${esc(d.en)}</small></span><i>${"★".repeat(m)}<u>${"☆".repeat(5 - m)}</u></i></button>`; }).join("")}</div>` });
  }
  const cover = { cls: "jCover", pic: doodleFor("hero"), html: `<h1>${tl("Deník", "Journal")}</h1><canvas class="jPic" data-pic></canvas><p class="jInk c">${t("This notebook belongs to", "Tenhle sešit patří:")}<br><b>${esc(heroName())}</b></p>
    <p class="jInk c sm">${t(`${met.length} phrases met, ${known} of them in Czech.`, `Potkaných frází: ${met.length}. Už umím: ${known}.`)}</p>` };
  const index = { cls: "ruled", html: `<h2 class="jT">${tl("Obsah", "Contents")}</h2>${toc.length ? toc.map(([n, p]) => `<button class="jToc" data-jp="${p}"><span>${esc(n)}</span><i></i><b>${p + 1}</b></button>`).join("")
    : `<p class="jInk">${t("Empty pages. Talk to people, and what they say will be written down here.", "Prázdné stránky. Mluv s lidmi a co řeknou, se sem zapíše.")}</p>`}` };
  return [cover, index, ...P];
}
async function openJournal(m) {
  if (!J.diary) { try { J.diary = await loadSealed("diary"); } catch (e) { J.diary = null; } if (menuPage !== "journal") return; }
  drawJournal(m);
}
function drawJournal(m, turn) {
  const pages = journalPages(), step = wideBook() ? 2 : 1;
  J.page = Math.max(0, Math.min(J.page, pages.length - 1)); if (step === 2) J.page -= J.page % 2;
  const show = pages.slice(J.page, J.page + step), last = J.page + step >= pages.length;
  m.className = "screen jr"; m.scrollTop = 0;
  m.innerHTML = `<div class="jBook ${step === 2 ? "two" : ""} ${turn ? "turn" + turn : ""}">${show.map((p, i) => `<section class="jPage ${p.cls}">${p.html}${J.page + i ? `<div class="jNo">${J.page + i + 1}</div>` : ""}</section>`).join("")}</div>
    <div class="jNav"><button class="box" data-jn="-1" ${J.page ? "" : "disabled"} aria-label="previous page">◀</button><button class="box" data-jp="1">${tl("Obsah", "Contents")}</button><button class="box" data-go="main">✕ ${t("Close", "Zavřít")}</button><button class="box" data-jn="1" ${last ? "disabled" : ""} aria-label="next page">▶</button></div>`;
  m.querySelectorAll(".jPage").forEach((el, i) => {
    const c = el.querySelector("[data-pic]"), src = show[i].pic; if (!c || !src) return;
    c.width = src.width; c.height = src.height; c.style.aspectRatio = `${src.width}/${src.height}`;
    const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0);
  });
}
function turnPage(d) {
  const n = journalPages().length, step = wideBook() ? 2 : 1, to = J.page + d * step;
  if (to < 0 || to >= n) return;
  J.page = to; sfx("blip"); drawJournal($("menu"), d > 0 ? "R" : "L");
}
$("menu").addEventListener("click", e => {
  if (menuPage !== "journal") return;
  const c = e.target.closest(".ck"); if (c) return showGloss(c);
  const st = e.target.closest(".star"); if (st) { toggleStar(st); return; }
  const b = e.target.closest("[data-jn],[data-jp]"); if (!b) return;
  if (b.dataset.jn) return turnPage(+b.dataset.jn);
  J.page = +b.dataset.jp; sfx("blip"); drawJournal($("menu"), "R");
});
(() => { // swipe to turn the page
  let x0 = null, y0 = 0; const m = $("menu");
  m.addEventListener("pointerdown", e => { x0 = menuPage === "journal" ? e.clientX : null; y0 = e.clientY; });
  m.addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(e.clientY - y0)) turnPage(dx < 0 ? 1 : -1); });
})();
