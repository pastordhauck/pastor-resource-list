const CACHE = "pastor-list-202612282312";
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"]))); self.skipWaiting(); });
// only this app's own old copies: the other list's app shares the web address
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("pastor-list-") && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin || e.request.url.includes("/meaning/")) return;  // model files keep their own cache
  // audit 10 Dec (M10): keep only good full answers (status 200: no 404s, 503s or 206 parts). PRL-41 (28 Dec): pictures are kept too, as on the live app; a shared ?e= link opens offline
  e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => { if (r.status === 200) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)).catch(() => {}); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: e.request.mode === "navigate"})));
});
