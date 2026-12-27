{
const $ = s => document.querySelector(s), app = $("#app");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const tick = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>`;

/* Where each product stands in the photos: [left, right, top, base]. */
const W = 1616, H = 1158;
const BOX = {
  morning: [[322, 446, 403, 781], [513, 607, 482, 781], [681, 854, 639, 783], [907, 1067, 363, 781]],
  night: [[299, 487, 645, 804], [547, 661, 405, 804], [721, 822, 490, 804], [886, 1073, 645, 804]]
};
const hour = new Date().getHours();
let time = hour >= 4 && hour < 17 ? "morning" : "night", glow = time === "night" ? 1 : 0;
let skin = store.get("yanelle-app-skin", null); if (!CONCERNS[skin]) skin = null;
let finished = store.get("yanelle-app-done", {}) || {}, view = "today", now = 0, quiz = null;
const list = () => routine(time, skin || "everyday");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}-${time}`; };

/* ---------- photo and camera ---------- */
function photo(el, t) {
  const src = `img/${t}-${TREAT[t][skin || "everyday"]}.webp`;
  if (el.getAttribute("src") === src) return;
  if (!el.getAttribute("src")) return void (el.src = src);
  const im = new Image(); im.src = src;
  im.decode().catch(() => {}).then(() => {
    if (src !== `img/${t}-${TREAT[t][skin || "everyday"]}.webp`) return;
    if (!still.matches && (t === "night") === (glow > 0.5)) {
      const old = el.cloneNode(); old.removeAttribute("id"); old.style.cssText = ""; $("#cam").append(old);
      old.animate({ opacity: [1, 0] }, { duration: 500, easing: "ease" }).onfinish = () => old.remove();
    }
    el.src = src;
  });
}
let cam = null, goal = null, raf = 0;
/* Frame product i, or the whole row (i = null), standing on y. */
function shot(i, y) {
  const w = app.clientWidth, all = BOX[time], b = i === null ? [299, 1073, 400, 804] : all[i], base = i === null ? 804 : b[3], room = y - (i === null ? 0 : 74);
  let k = i === null ? Math.min(w / 800, y * 0.92 / 404) : Math.min(room * 0.86 / (base - b[2]), w * 0.56 / (b[1] - b[0]), 1.5);
  k = Math.max(k, w / W);
  return { k, x: Math.min(0, Math.max(w - W * k, w / 2 - (b[0] + b[1]) / 2 * k)), y: y - base * k };
}
function aim() {
  const h = app.clientHeight, top = s => { const e = $(s); return e.offsetTop || h * 0.5; };
  if (view === "today") return shot(null, top("#today .sheet") - 26);
  if (view === "skin") return shot(null, top("#skinBody") - 18);
  if (view === "more") return shot(null, top("#more .sheet") - 18);
  if (view === "done") return shot(null, top("#done .sheet") - 40);
  const p = $("#pages"), f = p.clientWidth ? p.scrollLeft / p.clientWidth : now, y = h * (1 - high()) - 24, i = Math.min(3, Math.max(0, Math.floor(f))), a = shot(i, y), b = shot(Math.min(3, i + 1), y), t = f - i;
  return { k: a.k + (b.k - a.k) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
const high = () => app.clientHeight < 700 ? 0.65 : app.clientHeight < 800 ? 0.57 : 0.53;
function put() { $("#cam").style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.k})`; }
function move(snap) {
  goal = aim();
  if (snap || !cam || still.matches) { cam = goal; return put(); }
  cancelAnimationFrame(raf);
  (function run() {
    let far = 0; const n = {};
    for (const a of ["k", "x", "y"]) { n[a] = cam[a] + (goal[a] - cam[a]) * 0.13; far += Math.abs(goal[a] - cam[a]) * (a === "k" ? 500 : 1); }
    cam = far < 0.4 ? goal : n; put(); if (cam !== goal) raf = requestAnimationFrame(run);
  })();
}

/* ---------- light ---------- */
let sweep = 0;
function light(p) {
  glow = p = Math.min(1, Math.max(0, p));
  const k = cam?.k || 0.5, x0 = -(cam?.x || 0) / k, w = app.clientWidth / k;
  $("#night").style.setProperty("--e", p >= 1 ? "4000px" : p <= 0 ? "-600px" : x0 - 260 + (w + 330) * p + "px");
  $("#light").value = p * 100;
  const t = p > 0.5 ? "night" : "morning"; $("#light").setAttribute("aria-valuetext", t === "night" ? "Night" : "Morning");
  if (t !== time) { time = t; draw(); }
}
function glide(to) {
  cancelAnimationFrame(sweep); if (still.matches) return light(to);
  const from = glow, t0 = performance.now(), ms = Math.max(250, 900 * Math.abs(to - from));
  (function run(t) { const x = Math.min(1, Math.max(0, (t - t0) / ms)); light(from + (to - from) * x * x * (3 - 2 * x)); if (x < 1) sweep = requestAnimationFrame(run); })(t0);
}
$("#light").addEventListener("input", e => { cancelAnimationFrame(sweep); light(e.target.value / 100); });
$("#light").addEventListener("change", () => glide(glow > 0.5 ? 1 : 0));
$("#light").addEventListener("keydown", e => { const to = { ArrowRight: 1, ArrowUp: 1, End: 1, ArrowLeft: 0, ArrowDown: 0, Home: 0 }[e.key]; if (to !== undefined) { e.preventDefault(); glide(to); } });
let drag = null;
$("#stage").addEventListener("pointerdown", e => { if (view === "today") { drag = { x: e.clientX, p: glow }; cancelAnimationFrame(sweep); } });
addEventListener("pointermove", e => { if (drag) light(drag.p + (e.clientX - drag.x) / app.clientWidth); });
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { if (drag) { drag = null; glide(glow > 0.5 ? 1 : 0); } });

/* ---------- screens ---------- */
function draw() {
  document.body.className = time;
  document.querySelector("meta[name=theme-color]").content = time === "night" ? "#2a211c" : "#efe8de";
  photo($("#day"), "morning"); photo($("#night"), "night");
  $("#hello").textContent = time === "night" ? "Good evening" : "Good morning";
  const did = finished[today()];
  $("#state").textContent = did ? `Your ${time} routine is done` : skin && skin !== "everyday" ? `Four steps for ${CONCERNS[skin].label.toLowerCase()}` : "Four easy steps";
  $("[data-start]").textContent = !skin ? "Choose my skin type" : did ? `See ${time} steps again` : `Show my ${time} steps`;
}
function drawSkin() {
  const el = $("#skinBody"); let html;
  if (!quiz) html = `<h1 id="skinT" tabindex="-1">My skin</h1><p class="lead">Your serum changes to match.</p>${Object.entries(CONCERNS).map(([k, c]) => `<button type="button" class="opt" data-skin="${k}" aria-pressed="${k === skin}"><span><strong>${c.label}</strong><small>${c.help}</small></span>${tick}</button>`).join("")}${skin ? `<button type="button" class="go" data-start>Show my ${time} steps</button>` : ""}<button type="button" class="plain" data-quiz>Help me choose</button>`;
  else if (quiz.length < QUIZ.length) html = `<div class="q"><p class="of">${quiz.length + 1} of ${QUIZ.length}</p><h1 id="skinT" tabindex="-1">${QUIZ[quiz.length][0]}</h1>${QUIZ[quiz.length][1].map(([l], i) => `<button type="button" class="opt" data-answer="${i}">${l}</button>`).join("")}<button type="button" class="plain" data-undo>Back</button></div>`;
  else {
    const sum = {}; quiz.forEach((a, i) => Object.entries(QUIZ[i][1][a][1]).forEach(([k, v]) => sum[k] = (sum[k] || 0) + v));
    const best = Object.entries(sum).sort((a, b) => b[1] - a[1])[0], k = best && best[1] > 1 ? best[0] : "everyday", n = CONCERNS[k].label.toLowerCase();
    html = `<div class="q"><h1 id="skinT" tabindex="-1">${k === "everyday" ? "Keep it simple" : `The ${n} routine fits best`}</h1><p style="margin-bottom:18px">${k === "everyday" ? "Your answers don't point to one thing, so the plain routine suits you." : `Your answers point most to ${n}.`} This is a guide, not a diagnosis. Your dermatologist can tell you for sure.</p><button type="button" class="go" data-skin="${k}">Use this</button><button type="button" class="plain" data-undo>Back</button></div>`;
  }
  el.innerHTML = html;
}
function drawPlay() {
  const ids = list();
  $("#pages").innerHTML = ids.map((id, i) => {
    const p = PRODUCTS[id], last = i === 3, m = /(\d+) minute/.exec(p.wait), out = id === "spf";
    return `<article class="page" aria-label="Step ${i + 1} of 4"><div class="step"><h1 tabindex="-1">${p.verb}</h1><p class="name">${p.name}, ${p.kind[0].toLowerCase() + p.kind.slice(1)}</p>
      <p class="much">${p.amount}</p><p class="how">${p.how}</p>
      ${m && !out && !last ? `<button type="button" class="time" data-secs="${m[1] * 60}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 1.500M9.500 2.500h5"/></svg><span>Wait ${m[1]} min</span></button>` : out ? `<p class="wait">Wait ${p.wait}.</p>` : last ? "" : `<p class="wait">${/^No/.test(p.wait) ? p.wait : "Wait " + p.wait.toLowerCase() + "."}</p>`}
      <p class="often">${p.often}.${p.care ? " " + p.care : ""}</p></div></article>`.replace("..", ".");
  }).join("");
  $("#play").style.setProperty("--h", high() * 100 + "%");
}
function step() {
  const p = $("#pages"), f = p.scrollLeft / (p.clientWidth || 1), i = Math.min(3, Math.round(f));
  document.querySelectorAll("#dots i").forEach((d, n) => d.style.setProperty("--f", Math.min(1, Math.max(0, f - n + 1))));
  if (i !== now || !p.dataset.ready) { now = i; p.dataset.ready = 1; [...p.children].forEach((c, n) => c.inert = n !== i); }
  $("#next").textContent = now === 3 ? "Finish" : `Next: ${PRODUCTS[list()[now + 1]].verb.toLowerCase()}`;
}
$("#pages").addEventListener("scroll", () => { step(); if (view === "play") move(); }, { passive: true });

function render(v, focus = true) {
  view = v; app.dataset.view = v;
  for (const s of ["today", "skin", "play", "done", "more"]) $("#" + s).hidden = s !== v;
  document.querySelectorAll("#tabs button").forEach(b => b.dataset.tab === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  stop(); draw();
  if (v === "skin") drawSkin();
  if (v === "play") { now = 0; drawPlay(); delete $("#pages").dataset.ready; $("#pages").scrollLeft = 0; step(); }
  if (v === "done") { $("#doneT").textContent = time === "night" ? "All done. Sleep well." : "All done."; $("#doneP").textContent = time === "night" ? "Your morning routine is ready when you wake up." : "Put sunscreen on again every 2 hours outdoors. See you tonight."; }
  move(); if (focus) $(`#${v} h1`)?.focus({ preventScroll: true });
}
/* Each screen is a history entry, so Android's back button works. */
function open(v, swap) { try { history[swap ? "replaceState" : "pushState"]({ v }, ""); } catch {} render(v); }
function close() { if (history.state?.v && history.state.v !== "today") history.back(); else render("today"); }
addEventListener("popstate", e => { quiz = null; const v = e.state?.v || "today"; render(v === "done" ? "today" : v); });

/* ---------- wait timer ---------- */
let clock = 0;
function stop() { clearInterval(clock); clock = 0; }
function wait(b) {
  stop(); const s = b.querySelector("span"), end = Date.now() + b.dataset.secs * 1000;
  const show = () => { const n = Math.max(0, Math.ceil((end - Date.now()) / 1000)); s.textContent = n ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}` : "Ready"; if (!n) { stop(); try { navigator.vibrate?.(120); } catch {} $("#say").textContent = "Ready for the next step"; } };
  show(); clock = setInterval(show, 250);
}

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.tab) { quiz = null; if (d.tab !== view) open(d.tab, view !== "today"); }
  else if (d.light) glide(+d.light);
  else if ("start" in d) skin ? open("play", view !== "today") : open("skin");
  else if (d.skin) { skin = d.skin; quiz = null; store.set("yanelle-app-skin", skin); draw(); drawSkin(); move(); $(`[data-skin="${skin}"]`).focus({ preventScroll: true }); $("#skinBody .go").scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" }); }
  else if ("quiz" in d) { quiz = []; again(); }
  else if (d.answer) { quiz.push(+d.answer); again(); }
  else if ("undo" in d) { quiz.length ? quiz.pop() : quiz = null; again(); }
  else if ("close" in d) close();
  else if (d.secs) wait(b);
  else if (b.id === "next") {
    if (now === 3) { finished = Object.fromEntries([...Object.entries(finished), [today(), 1]].slice(-14)); store.set("yanelle-app-done", finished); open("done", true); }
    else { const p = $("#pages"); p.scrollTo({ left: (now + 1) * p.clientWidth, behavior: still.matches ? "auto" : "smooth" }); }
  }
  else if (b.id === "wipe") { try { ["yanelle-app-skin", "yanelle-app-done"].forEach(k => localStorage.removeItem(k)); } catch {} skin = null; finished = {}; draw(); b.textContent = "Deleted"; }
});
function again() { drawSkin(); move(); $("#skinT").focus({ preventScroll: true }); }

/* ---------- start ---------- */
try { history.replaceState({ v: "today" }, ""); } catch {}
render("today", false); move(true); light(glow);
new ResizeObserver(() => { if (view === "play") { $("#play").style.setProperty("--h", high() * 100 + "%"); $("#pages").scrollLeft = now * $("#pages").clientWidth; } move(true); light(glow); }).observe(app);
document.fonts.ready.then(() => move(true));
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname)) navigator.serviceWorker.register("sw.js").catch(() => {});
}
