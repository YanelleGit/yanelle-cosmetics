{
const $ = s => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)");
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

const back = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;

/* Where each product stands in the photos: [left, right, top, base] in photo pixels. */
const PHOTO = { w: 1676, h: 1158, home: 1500 }; // the welcome photo is narrower, so the products stand in the middle
const BOX = {
  morning: [[382, 506, 403, 781], [573, 667, 482, 781], [741, 914, 639, 783], [967, 1127, 363, 781]],
  night: [[359, 547, 645, 804], [607, 721, 405, 804], [781, 882, 490, 804], [946, 1133, 645, 804]]
};
/* ---------- state ---------- */
const saved = window.claude?.hot?.data;
const hour = new Date().getHours();
const last = store.get("yanelle-skin", null), skin0 = saved?.skin || last;
let time = saved?.time || (hour >= 4 && hour < 17 ? "morning" : "night"), skin = CONCERNS[skin0] ? skin0 : "everyday", now = saved?.now || 0, view = saved?.view || "home", answers = saved?.answers || [];
window.claude?.hot?.snapshot?.(() => ({ time, now, skin, view, answers }));
const list = () => routine(time, skin);
const colRect = i => document.querySelectorAll("#spots button")[i].getBoundingClientRect();
// The shop is optional: without shop.js this is a guide only.
const shop = window.YanelleShop?.({ $, store, still, list, colRect, time: () => time, now: () => now });

/* ---------- drawing ---------- */
let shown = "";
const photoOf = (t, k) => `img/${t}-${TREAT[t][k]}.webp`, homeOf = (t, k) => photoOf(t, k).replace("img/", "img/home-");
function drawPhoto(k = skin) {
  const src = view === "home" ? homeOf("morning", k) : photoOf(time, k);
  if (view === "home" && !$("#dusk img").src.endsWith(homeOf("night", k))) $("#dusk img").src = homeOf("night", k);
  if (src === shown) return;
  shown = src;
  const [on, off] = [$(".layer.on"), $(".layer:not(.on)")];
  const next = on.getAttribute("src") ? off : on;
  next.src = src;
  next.decode().catch(() => {}).then(() => { if (shown === src && next !== on) { next.classList.add("on"); on.classList.remove("on"); } });
}
function drawRoutine() {
  const going = view === "routine", home = view === "home";
  document.body.className = time + (going ? "" : home ? " home" : " asking");
  document.querySelector("meta[name=theme-color]").content = time === "night" ? "#2c241f" : "#efe8de";
  $("#title").textContent = `Your ${time} routine`;
  document.querySelectorAll("[name=time]").forEach(r => r.checked = r.value === time);
  $("#mine").textContent = CONCERNS[skin].label;
  $("#hello").textContent = time === "night" ? "Good evening" : "Good morning";
  $("#home").hidden = $("#play").hidden = !home; $("#start").hidden = going || home; $(".intro").hidden = $("#card").hidden = !going;
  const ids = list();
  if (!$("#steps").children.length) {
    $("#steps").innerHTML = ids.map((_, i) => `<li><button type="button" data-step="${i}"><i>${i + 1}</i><span><strong></strong><small></small></span></button></li>`).join("");
    $("#spots").innerHTML = ids.map((_, i) => `<button type="button" tabindex="-1" data-step="${i}"></button>`).join("");
  }
  document.querySelectorAll("#steps button").forEach((b, i) => {
    const p = PRODUCTS[ids[i]];
    b.querySelector("strong").textContent = innerWidth > 1000 && innerWidth <= 1240 || innerWidth <= 1000 && innerWidth > 600 ? `${i + 1}. ${p.verb}` : p.verb;
    b.querySelector("small").textContent = p.name;
    b.setAttribute("aria-label", `Step ${i + 1}: ${p.verb}, ${p.name}`);
    b.setAttribute("aria-pressed", i === now);
  });
  drawPhoto(); place();
}
/* Fit the photo to the screen and line everything up with the products in it. */
function place() {
  const r = $("#photo").getBoundingClientRect(), wide = innerWidth > 1000, phone = innerWidth <= 600, box = BOX[time], bar = $("#steps");
  if (!r.width) return;
  const l = box[0][0], e = box[3][1], base = box[0][3];
  let k, ox, oy;
  if (view === "home") {
    // Both photos share one position here so the light can sweep across them.
    const floor = $("#play").offsetHeight + (wide ? 56 : 26);
    k = Math.max(r.width / PHOTO.home, r.height / PHOTO.h, (r.height - floor) / 804, wide ? 0 : (r.width - 36) / 774);
    ox = Math.max(0, Math.min(PHOTO.home * k - r.width, 750 * k - r.width / 2));
    oy = Math.max(0, Math.min(PHOTO.h * k - r.height, 804 * k - (r.height - floor)));
    if (phone) {
      // The photo stands on the bottom of the screen; above it the wall fades into the page.
      k = (r.width - 36) / 774; ox = 750 * k - r.width / 2; oy = PHOTO.h * k - r.height;
      $("#photo").style.setProperty("--sky", -oy + "px");
    }
  } else if (phone) {
    // Below the header and above the sheet.
    const routine = view === "routine", high = routine ? 116 : 62, low = r.height - (routine ? 62 : 40);
    k = Math.max(r.width / PHOTO.w, low / base, Math.min((r.width - 44) / (e - l), (low - high) / (base - Math.min(...box.map(b => b[2])))));
    ox = Math.max(0, Math.min(PHOTO.w * k - r.width, (l + e) / 2 * k - r.width / 2)); oy = base * k - low;
  } else if (view !== "routine") {
    k = Math.max(r.width / PHOTO.w, r.height / PHOTO.h, Math.min((r.width - (wide ? 90 : 36)) / (e - l), r.height * 0.8 / (base - Math.min(...box.map(b => b[2])))));
    ox = Math.max(0, Math.min(PHOTO.w * k - r.width, (l + e) / 2 * k - r.width / 2));
    oy = Math.max(0, Math.min(PHOTO.h * k - r.height, base * k - r.height + Math.min(r.height * 0.14, 130)));
  } else if (wide) {
    const cardL = $("#card").getBoundingClientRect().left - r.left, foot = bar.offsetHeight + 30 + 24;
    k = Math.max(r.width / PHOTO.w, r.height / PHOTO.h, (r.height - foot) / base);
    ox = Math.min(PHOTO.w * k - r.width, Math.max(0, (PHOTO.w * k - r.width) * 0.35, e * k - cardL + 34));
    oy = Math.min(PHOTO.h * k - r.height, Math.max(0, base * k - (r.height - foot)));
  } else {
    k = Math.max((r.width - 36) / (e - l), (r.height - bar.offsetHeight - 32) / base);
    ox = Math.max(0, Math.min(PHOTO.w * k - r.width, (l + e) / 2 * k - r.width / 2));
    oy = Math.max(0, Math.min(PHOTO.h * k - r.height, base * k - (r.height - bar.offsetHeight - 32)));
  }
  document.querySelectorAll(".layer, #dusk img").forEach(i => { i.style.width = (/home-/.test(i.getAttribute("src")) ? PHOTO.home : PHOTO.w) * k + "px"; i.style.height = PHOTO.h * k + "px"; i.style.transform = `translate(${-ox}px,${-oy}px)`; });
  const at = box.map(([a, b, t, d]) => ({ x: a * k - ox, w: (b - a) * k, y: t * k - oy, h: (d - t) * k, c: (a + b) / 2 * k - ox }));
  const pad = wide ? 12 : 5;
  document.querySelectorAll("#spots button").forEach((b, i) => b.style.cssText = `left:${at[i].x - pad}px;top:${at[i].y - pad}px;width:${at[i].w + pad * 2}px;height:${at[i].h + pad * 2}px`);
  const s = at[now], g = $("#glow").style;
  g.width = s.w + pad * 2 + "px"; g.height = s.h + pad * 2 + "px"; g.transform = `translate(${s.x - pad}px,${s.y - pad}px)`;
  const x0 = wide ? at[0].c - 84 : 8, x1 = wide ? at[3].c + 84 : r.width - 8;
  bar.style.left = x0 + "px"; bar.style.width = x1 - x0 + "px"; bar.style.top = at[0].y + at[0].h + (wide ? 18 : 16) + "px";
  document.querySelectorAll("#steps li").forEach((li, i) => li.style.left = (wide ? at[i].c - x0 : (x1 - x0) * (i + .5) / 4) + "px");
}
function drawCard() {
  const ids = list(), id = ids[now], p = PRODUCTS[id], next = ids[now + 1];
  const step = now ? `<button type="button" class="btn back" data-go="${now - 1}" aria-label="Back to step ${now}">${back}</button>` : "";
  $("#card").innerHTML = `<p class="of">Step ${now + 1} of 4: ${p.verb}</p><h2>${p.name}</h2><p class="kind">${p.kind}, ${p.size}</p>
    ${shop?.addSmall(id) || ""}<p class="what">${p.what}</p>
    <dl><div><dt>How much</dt><dd>${p.amount}</dd></div><div><dt>How to use</dt><dd>${p.how}</dd></div>
    <div><dt>${next ? "Then wait" : "Then"}</dt><dd>${next ? p.wait : time === "night" ? "You're done. Sleep well." : "Wait " + p.wait + "."}</dd></div><div><dt>How often</dt><dd>${p.often}</dd></div></dl>
    ${p.care ? `<p class="care">${p.care}</p>` : ""}
    <div class="buy">${next ? `<button type="button" class="btn main wide" data-go="${now + 1}">Next: ${PRODUCTS[next].verb.toLowerCase()}</button>` : shop?.addAll(ids) || `<button type="button" class="btn main wide" data-view="home">Done</button>`}
    ${step || shop ? `<div class="row">${step}${shop?.addOne(id, !next) || ""}</div>` : ""}</div>`;
  $("#card").scrollTop = 0;
}
/* Each answer gives points to a skin need; the highest one wins. */
const QUIZ = [
  ["How does your face feel an hour after washing?", [["Comfortable", {}], ["Tight or itchy", { sensitive: 2 }], ["Oily", { acne: 1 }], ["Warm or flushed", { redness: 2 }]]],
  ["What do you notice most in the mirror?", [["Nothing much", {}], ["Pimples or blackheads", { acne: 3 }], ["Pink or red cheeks", { redness: 2 }], ["Dark marks or patches", { spots: 3 }]]],
  ["What happens when you try a new product?", [["Usually nothing", {}], ["It stings or itches", { sensitive: 2 }], ["I break out", { acne: 1 }], ["I go pink", { redness: 1 }]]]
];
const choice = (attr, title, text) => `<button type="button" class="choice" ${attr}><span><strong>${title}</strong>${text ? `<small>${text}</small>` : ""}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
const goBack = (to) => `<button type="button" class="link" ${to}>${back}Back</button>`;
/* One question on screen at a time: skin, (quiz), time of day. */
function drawStart() {
  const el = $("#start"), n = answers.length;
  if (view === "skin") el.innerHTML = `<h1 tabindex="-1">Choose your skin type</h1><p class="lead">Choose the one that feels like you.<span class="more"> The serum on the counter changes to match.</span></p>
    <div class="choices">${Object.entries(CONCERNS).map(([k, c]) => choice(`data-skin="${k}"`, c.label + (k === last ? ` <em>your last pick</em>` : ""), c.help.replace(/ If it never.*/, s => `<span class="more">${s}</span>`))).join("")}</div><button type="button" class="link" data-view="quiz">I'm not sure, help me choose</button>${goBack('data-view="home"')}<small class="hint less">Redness that never settles? See a doctor.</small>`;
  else if (n < QUIZ.length) el.innerHTML = `<p class="of">Quick check ${n + 1} of ${QUIZ.length}</p><h1 tabindex="-1">${QUIZ[n][0]}</h1>
    <div class="choices">${QUIZ[n][1].map(([l], i) => choice(`data-answer="${i}"`, l, "")).join("")}</div>${goBack("data-undo")}`;
  else {
    const sum = {}; answers.forEach((a, i) => Object.entries(QUIZ[i][1][a][1]).forEach(([k, v]) => sum[k] = (sum[k] || 0) + v));
    const best = Object.entries(sum).sort((a, b) => b[1] - a[1])[0], k = best && best[1] > 1 ? best[0] : "everyday", name = CONCERNS[k].label.toLowerCase();
    el.innerHTML = `<h1 tabindex="-1">${k === "everyday" ? "Keep it simple" : `The ${name} routine fits best`}</h1><p class="lead">${k === "everyday" ? "Your answers don't point to one thing, so the plain routine suits you." : `Your answers point most to ${name}.`} This is a guide, not a diagnosis. Your dermatologist can tell you for sure.</p>
    <button type="button" class="btn main" data-skin="${k}">Show my steps</button>${goBack("data-undo")}`;
  }
}
function show(v) {
  view = v;
  if (v === "routine") { now = 0; drawCard(); } else if (v === "home") light(time === "night" ? 1 : 0); else drawStart();
  drawRoutine(); scrollTo(0, 0);
  $(v === "routine" ? "#title" : v === "home" ? "#hello" : "#start h1").focus({ preventScroll: true });
}
/* ---------- actions ---------- */
function go(i) { now = i; drawCard(); drawRoutine(); if (innerWidth <= 600 && view === "routine") scrollTo(0, 0); }

/* ---------- the opening scene: slide morning into night ---------- */
let glow = 0, run = 0;
function light(p) {
  glow = p = Math.min(1, Math.max(0, p));
  $("#dusk").style.setProperty("--p", p); $("#light").value = p * 100;
  const t = p > 0.5 ? "night" : "morning";
  $("#light").setAttribute("aria-valuetext", t === "night" ? "Night" : "Morning");
  if (t !== time) { time = t; now = 0; touch(-1); drawRoutine(); }
}
function glide(to, ms = 900) {
  cancelAnimationFrame(run);
  if (still.matches) return light(to);
  const from = glow, t0 = performance.now(), span = Math.max(250, ms * Math.abs(to - from));
  (function tick(t) { const x = Math.min(1, Math.max(0, (t - t0) / span)); light(from + (to - from) * x * x * (3 - 2 * x)); if (x < 1) run = requestAnimationFrame(tick); })(t0);
}
function touch(i) {
  const p = i < 0 ? null : PRODUCTS[list()[i]];
  document.body.classList.toggle("touching", !!p);
  $("#tag").innerHTML = p ? `<strong>${i + 1}. ${p.name}</strong> <span class="more">${p.what}</span><span class="less">${p.kind}</span>` : "Slide the light, or touch a product";
  if (p && now !== i) { now = i; place(); }
}
$("#light").addEventListener("input", e => { cancelAnimationFrame(run); light(e.target.value / 100); });
$("#light").addEventListener("change", () => glide(glow > 0.5 ? 1 : 0));
$("#light").addEventListener("keydown", e => {
  const to = { ArrowRight: 1, ArrowUp: 1, End: 1, PageUp: 1, ArrowLeft: 0, ArrowDown: 0, Home: 0, PageDown: 0 }[e.key];
  if (to !== undefined) { e.preventDefault(); glide(to); }
});
{
  // The room itself can be dragged too.
  const room = $("#photo"); let from = null, moved = false;
  room.addEventListener("pointerdown", e => { if (view === "home" && !e.target.closest("#play")) { from = { x: e.clientX, p: glow }; moved = false; } });
  addEventListener("pointermove", e => {
    if (view !== "home") return;
    if (from && Math.abs(e.clientX - from.x) > 8) { moved = true; cancelAnimationFrame(run); touch(-1); }
    if (from && moved) light(from.p + (e.clientX - from.x) / room.clientWidth);
    if (e.pointerType === "mouse") {
      const r = room.getBoundingClientRect(); $("#lamp").style.transform = `translate(${e.clientX - r.x}px,${e.clientY - r.y}px)`;
      const s = !moved && e.target.closest?.("#spots button"); if (!from) touch(s ? +s.dataset.step : -1);
    }
  });
  const drop = () => { if (from && moved) glide(glow > 0.5 ? 1 : 0); from = null; setTimeout(() => moved = false); };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  room.addEventListener("click", e => { if (moved) e.stopPropagation(); }, true);
}
// Changing serum colour while you look through the skin list.
const peek = e => { if (view === "skin") drawPhoto(e.target.closest?.("[data-skin]")?.dataset.skin || skin); };
$("#start").addEventListener("pointerover", peek); $("#start").addEventListener("focusin", peek); $("#start").addEventListener("pointerleave", () => view === "skin" && drawPhoto());

document.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (shop?.click(b, d)) return;
  if (d.step) view === "home" ? touch(+d.step) : go(+d.step);
  else if (d.light) glide(+d.light);
  else if (d.go) { go(+d.go); $("#card .main")?.focus({ preventScroll: true }); }
  else if ("close" in d) b.closest("dialog").close();
  else if (d.open) { b.closest("dialog")?.close(); $("#" + d.open).showModal(); }
  else if (d.view) { answers = []; show(d.view); }
  else if (d.skin) { skin = d.skin; store.set("yanelle-skin", skin); show("routine"); }
  else if (d.answer) { answers.push(+d.answer); show("quiz"); }
  else if ("undo" in d) { if (answers.length) { answers.pop(); show("quiz"); } else show("skin"); }
});
document.querySelectorAll("dialog").forEach(d => d.addEventListener("mousedown", e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.x || e.clientX > r.right || e.clientY < r.y || e.clientY > r.bottom) d.close(); } }));
document.addEventListener("change", e => {
  const { name, value } = e.target;
  if (name === "time") { time = value; go(0); }
});

/* ---------- start ---------- */
drawStart(); light(time === "night" ? 1 : 0); go(now);
new ResizeObserver(() => drawRoutine()).observe($("#photo"));
document.fonts.ready.then(place);
// Once both photos are in, let the light drift a little to show that it moves.
addEventListener("load", () => {
  if (view !== "home") return void (new Image().src = photoOf(time === "morning" ? "night" : "morning", skin));
  if (!still.matches) setTimeout(() => { if (view === "home" && (glow === 0 || glow === 1)) { const end = glow; glide(end ? 0.72 : 0.28, 3600); setTimeout(() => { if (Math.abs(glow - (end ? 0.72 : 0.28)) < 0.01) glide(end, 3600); }, 1150); } }, 900);
});
}
