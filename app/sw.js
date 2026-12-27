// Keeps the whole app on the phone so it opens without internet. Change the number when any file changes.
const CACHE = "yanelle-4";
const FILES = ["./", "index.html", "privacy.html", "terms.html", "cookies.html", "policy.css", "app.css", "app.js", "data.js", "manifest.webmanifest", "favicon.svg", "icon-192.png", "icon-512.png", "fonts/newsreader.woff2", "fonts/instrument-sans.woff2",
  ...["dew", "calm", "bal", "glow"].map(k => `img/morning-${k}.webp`), ...["dew", "calm", "clear", "even"].map(k => `img/night-${k}.webp`)];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("yanelle-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method === "GET") e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
