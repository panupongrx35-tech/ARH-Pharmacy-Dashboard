// Service worker: app shell precached; PDFs and the PDF reader cached when opened, and checked with the server each time.
const VER = "arh-pharm-2027-01-02z";
const SHELL = ["./", "index.html", "manifest.webmanifest", "history.js", "lots.js", "cloud.js", "chat.js",
  "vendor/firebase/10.14.1/firebase-app-compat.js", "vendor/firebase/10.14.1/firebase-auth-compat.js", "vendor/firebase/10.14.1/firebase-firestore-compat.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png", "icons/icon-32.png",
  "fonts/Sarabun-Regular.woff2", "fonts/Sarabun-Medium.woff2", "fonts/Sarabun-SemiBold.woff2", "fonts/Sarabun-Bold.woff2", "fonts/Sarabun-ExtraBold.woff2", "fonts/print-regular.woff2", "fonts/print-bold.woff2"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Page: network first so updates show, cache when offline.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { if (r.ok && (r.headers.get("content-type") || "").includes("text/html")) { const cp = r.clone(); caches.open(VER).then(c => c.put("index.html", cp)); } return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  // Formulas, SOPs and forms carry doses: ask the server each time (a 304 when unchanged) and use the copy only when offline.
  // GitHub Pages can serve an old file for 10 minutes after a deploy, and cache first would keep that old file.
  if (/\/(docs|data|forms)\/[^/]+$/.test(url.pathname) && !req.headers.has("range")) {
    e.respondWith(fetch(req, { cache: "no-cache" }).then(r => {
      if (r.status === 200) { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); }
      return r.ok ? r : caches.match(req).then(hit => hit || r);
    }).catch(() => caches.match(req).then(hit => hit || Response.error())));
    return;
  }
  // Everything else: cache first, then network (and keep a copy).
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && r.status === 200) { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); }
    return r;
  })));
});
