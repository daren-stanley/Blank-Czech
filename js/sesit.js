/* Vzpomínky – sešit: lesson pages the player starred. They live in the Deník (journal.js) and open in a battle, free of charge. */
"use strict";
/* which battle topic each lesson teaches, in lesson order */
const LESSON_TOPIC = ["vy", "byt", "rod", "sloveso", "akuz", "vok", "ot", "kam", "min", "roz", "cas", "kon"];
/* starred pages as [lesson, card], in lesson order */
const favList = () => S.fav.map(k => k.split(":").map(Number)).filter(([i, c]) => LESSONS[i] && LESSONS[i].cards[c]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const isFav = (i, c) => S.fav.includes(`${i}:${c}`);
const starInner = on => `${on ? "★" : "☆"}<small>${on ? t("saved", "uloženo") : t("notebook", "do sešitu")}</small>`;
const starBtn = (i, c) => `<button class="tool star ${isFav(i, c) ? "on" : ""}" data-star="${i}:${c}" aria-pressed="${isFav(i, c)}">${starInner(isFav(i, c))}</button>`;
function toggleStar(b) {
  const k = b.dataset.star, on = !S.fav.includes(k);
  S.fav = on ? [...S.fav, k] : S.fav.filter(q => q !== k); save(); sfx(on ? "ok" : "blip");
  b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.innerHTML = starInner(on);
}
/* the notebook over a battle: pages for the question's own topic are open and on top */
function openNotes(topic) {
  const el = $("notes"), all = favList(), now = all.filter(([i]) => LESSON_TOPIC[i] === topic), rest = all.filter(p => !now.includes(p)); hideGloss();
  const page = open => ([i, c]) => `<details class="box note" ${open ? "open" : ""}><summary><b>${LESSONS[i].cards[c].h}</b><small>${esc(X(LESSONS[i].cz))} · ${esc(LESSONS[i].en)}</small></summary><div class="lCard">${cardHtml(LESSONS[i].cards[c])}</div></details>`;
  el.innerHTML = `<div class="nHead"><div class="mTitle">📓 ${tl("Sešit", "Notebook")}</div><button class="tool" id="nX" aria-label="close">✕</button></div>
    ${now.length ? `<div class="lbl">${t("For this question", "K téhle otázce")}</div>${now.map(page(true)).join("")}` : ""}
    ${rest.length ? `<div class="lbl">${now.length ? t("Your other pages", "Další stránky") : t("Your pages (tap to open)", "Tvoje stránky (klepni a otevři)")}</div>${rest.map(page(rest.length === 1 && !now.length)).join("")}` : ""}
    ${all.length ? "" : `<div class="msg">${t("Nothing here yet. Open a lesson (Menu → Vzpomínky → 📖) and tap ☆ on a page. It will wait for you here, also in battles.", "Zatím nic. Otevři lekci (Menu → Memories → 📖) a klepni na ☆ na stránce. Bude na tebe čekat tady, i v boji.")}</div>`}
    <button class="opt go" id="nBack">${topic ? t("‹ Back to the battle", "‹ Zpět do boje") : BACK}</button>`;
  el.classList.remove("hidden"); el.scrollTop = 0; sfx("menu");
  $("nX").onclick = $("nBack").onclick = closeNotes;
}
function closeNotes() { $("notes").classList.add("hidden"); sfx("blip"); }
$("notes").addEventListener("click", e => { const ex = e.target.closest(".ex"); if (ex) speak(ex.dataset.say); });
