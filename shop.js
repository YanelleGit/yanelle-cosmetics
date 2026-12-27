/* The shop: prices, product list and bag. app.js runs without this file. */
window.YanelleShop = ({ $, store, still, list, colRect, time, now }) => {
const bagIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l1 12h-15zM9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>`;
document.querySelector("header").insertAdjacentHTML("beforeend", `<div class="tools"><button type="button" data-shop>Shop</button><button type="button" id="openBag">Bag <b id="count">0</b></button></div>`);
document.querySelectorAll("footer p, #menu > p").forEach(p => p.append(" Concept store: nothing is for sale."));
document.querySelector("#about").insertAdjacentHTML("beforebegin", `<dialog id="shop" aria-labelledby="shopT">
  <div class="dhead"><h2 id="shopT" tabindex="-1" autofocus>All products <small class="less" id="howMany"></small></h2>
    <button type="button" class="ico less" id="findBtn" aria-label="Search" aria-expanded="false" aria-controls="q"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button>
    <button type="button" class="ico less" data-bag aria-label="Open bag">${bagIcon}<b class="badge" hidden></b></button>
    <button type="button" class="close" data-close aria-label="Close all products"><svg class="more" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><svg class="less" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button></div>
  <div class="find"><label for="q">Search</label><input id="q" type="search" placeholder="Try serum, redness or SPF" autocomplete="off"></div>
  <fieldset class="skin"><legend class="vh">Show products for</legend><div id="filters"></div></fieldset>
  <div id="grid"></div>
</dialog>

<dialog id="bag" aria-labelledby="bagT">
  <div class="dhead"><h2 id="bagT" tabindex="-1" autofocus>Your bag</h2><button type="button" class="close" data-close aria-label="Close bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div id="lines"></div>
</dialog>`);

const tagsOf = p => (p.good.length === 5 ? ["everyday"] : p.good).map(c => `<li>${CONCERNS[c].tag}</li>`).join("");
const short = n => usd(n).replace(".00", ""), sum = ids => ids.reduce((s, k) => s + PRODUCTS[k].price, 0);
let filter = "all";
let bag = Object.fromEntries(Object.entries(store.get("yanelle-bag", {}) || {}).filter(([k, n]) => PRODUCTS[k] && n > 0 && n < 100));
$("#filters").innerHTML = [["all", "Everything"], ...Object.entries(CONCERNS).filter(([k]) => k !== "everyday").map(([k, c]) => [k, c.label])].map(([v, l], i) => `<label><input type="radio" name="filter" value="${v}"${i ? "" : " checked"}><span>${l}</span></label>`).join("");

function drawShop() {
  const words = $("#q").value.toLowerCase().split(/\s+/).filter(Boolean);
  const ps = Object.entries(PRODUCTS).filter(([, p]) => (filter === "all" || p.good.includes(filter))
    && words.every(w => [p.name, p.kind, p.type, p.what, p.when, p.good.map(c => CONCERNS[c].tag + " " + CONCERNS[c].label)].join(" ").toLowerCase().includes(w)));
  $("#grid").innerHTML = ps.map(([id, p]) => `<div class="item"><img src="img/${id}.webp" alt="${p.name}, ${p.kind[0].toLowerCase() + p.kind.slice(1)}" width="480" height="480" loading="lazy"><h3>${p.name}</h3><span class="is">${p.kind}<i class="more">, </i><i class="less"> · </i>${p.size.replace(" ", "&nbsp;")}</span>
    <ul class="tags"><li>${p.when.length === 2 ? "Morning and night" : p.when[0] === "morning" ? "Morning" : "Night"}</li>${tagsOf(p)}</ul><span class="price less">${short(p.price)}</span><button type="button" class="btn" data-add="${id}" aria-label="Add ${p.name} to bag, ${usd(p.price)}"><span class="more">Add, ${usd(p.price)}</span><span class="less plus"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v10M7 12h10"/></svg></span><span class="less pill">${bagIcon}In bag · <b></b></span></button></div>`).join("")
    || `<p style="grid-column:1/-1">No products match. Try a shorter word, or choose Everything.</p>`;
  $("#howMany").textContent = `(${ps.length})`; marks();
}
/* On phones a plus turns into a small "In bag" pill once the product is in the bag. */
function marks() {
  document.querySelectorAll(".item .btn").forEach(b => { const n = bag[b.dataset.add] || 0; b.classList.toggle("in", n > 0); b.querySelector(".pill b").textContent = n; });
  const n = Object.values(bag).reduce((s, q) => s + q, 0), g = $("#shop .badge");
  g.textContent = n; g.hidden = !n; g.parentElement.setAttribute("aria-label", `Open bag, ${n} ${n === 1 ? "item" : "items"}`);
}
function drawBag() {
  const e = Object.entries(bag), n = e.reduce((s, [, q]) => s + q, 0);
  $("#count").textContent = n; $("#openBag").setAttribute("aria-label", `Bag, ${n} ${n === 1 ? "item" : "items"}`);
  $("#lines").innerHTML = e.length ? e.map(([id, q]) => { const p = PRODUCTS[id]; return `<div class="line"><img src="img/${id}.webp" alt=""><div><strong>${p.name}</strong><div class="qty"><button type="button" data-q="${id}" data-d="-1" aria-label="One less ${p.name}">−</button><span>${q}</span><button type="button" data-q="${id}" data-d="1" aria-label="One more ${p.name}">+</button></div></div><strong>${usd(p.price * q)}</strong></div>`; }).join("")
    + `<p class="sum"><span>Total</span><span>${usd(e.reduce((s, [id, q]) => s + PRODUCTS[id].price * q, 0))}</span></p><p>This is a concept store, so there is no checkout. Your bag is saved on this device only.</p>`
    : `<div class="empty"><p>Nothing here yet. Add one product, or start with the 4 steps in your routine.</p><button type="button" class="btn main" data-all>Add my 4 ${time()} steps</button></div>`;
  store.set("yanelle-bag", bag); marks();
}

function fly(id, from) {
  const to = ($("#shop").open && innerWidth <= 600 ? $("#shop [data-bag]") : $("#count")).getBoundingClientRect();
  if (still.matches || !from?.width) return;
  const im = new Image(), s = Math.min(130, from.width); im.src = `img/${id}.webp`; im.alt = ""; im.className = "fly";
  const x0 = from.x + from.width / 2 - s / 2, y0 = from.y + from.height / 2 - s / 2, x1 = to.x + to.width / 2 - s / 2, y1 = to.y + to.height / 2 - s / 2;
  im.style.cssText = `width:${s}px;height:${s}px;left:0;top:0`;
  ($("dialog[open]") || document.body).append(im);
  const k = Array.from({ length: 25 }, (_, i) => { const t = i / 24, e = t * t * (3 - 2 * t); return { transform: `translate(${x0 + (x1 - x0) * e}px,${y0 + (y1 - y0) * e - Math.sin(Math.PI * t) * 90 * (1 - t)}px) scale(${1 - 0.86 * e})`, opacity: t > 0.88 ? (1 - t) / 0.12 : 1 }; });
  im.animate(k, 750).onfinish = () => im.remove();
}
function bump() { const c = $("#count"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
function add(ids, from) {
  ids.forEach((id, i) => { bag[id] = (bag[id] || 0) + 1; fly(id, from(i)); });
  drawBag(); setTimeout(bump, still.matches ? 0 : 650);
  $("#say").textContent = ids.length > 1 ? "All 4 steps added to bag" : `${PRODUCTS[ids[0]].name} added to bag`;
}

$("#q").addEventListener("input", drawShop);
$("#filters").addEventListener("change", e => { filter = e.target.value; drawShop(); });
drawBag();

return {
  addAll: ids => `<button type="button" class="btn main wide" data-all>Add all 4<span class="more"> to bag</span>, <span class="more">${usd(sum(ids))}</span><span class="less">${short(sum(ids))}</span></button>`,
  addOne: (id, last) => `<button type="button" class="btn wide" data-add="${id}">${last ? "Add only this" : "Add to bag"}, ${usd(PRODUCTS[id].price)}</button>`,
  addSmall: id => `<button type="button" class="btn" data-add="${id}" aria-label="Add ${PRODUCTS[id].name} to bag, ${usd(PRODUCTS[id].price)}"><span>Add · ${short(PRODUCTS[id].price)}</span></button>`,
  /* Handles the shop's own buttons; false means the click belongs to the guide. */
  click(b, d) {
    if (d.add) {
      const pic = b.closest(".item")?.querySelector("img");
      add([d.add], () => pic ? pic.getBoundingClientRect() : colRect(now()));
      if (!pic || innerWidth > 600) { const old = d.old || (d.old = b.innerHTML); (b.querySelector(":scope > span") || b).textContent = "Added"; clearTimeout(b.t); b.t = setTimeout(() => b.innerHTML = old, 1300); }
    }
    else if ("all" in d) add(list(), i => $("dialog[open]") ? null : colRect(i));
    else if (d.q) { const k = d.q, dir = d.d; bag[k] += +dir; if (bag[k] < 1) delete bag[k]; drawBag(); ($(`[data-q="${k}"][data-d="${dir}"]`) || $("#bag .close")).focus(); }
    else if ("shop" in d) { drawShop(); $("#shop").showModal(); }
    else if (b.id === "findBtn") { const on = $("#shop").classList.toggle("finding"); b.setAttribute("aria-expanded", on); if (on) $("#q").focus(); else { $("#q").value = ""; drawShop(); } }
    else if (b.id === "openBag" || "bag" in d) { drawBag(); $("#bag").showModal(); }
    else return false;
    return true;
  }
};
};
