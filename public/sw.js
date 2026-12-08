// ChatDOG Service Worker (v2.1.0)
// Safe strategy: never cache /api/* or /admin; network-first for HTML/JS; cache-first for immutable icons/images.
const CACHE_NAME = "chatdog-static-v2.1.0";
const PRECACHE_ASSETS = [
  "/manifest.webmanifest",
  "/chatdog-mark.png",
  "/avatar.jpg",
  "/hero-vincent-photo.jpg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_ASSETS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never intercept API, Auth, SSE streams, or Admin portal
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;

  // Static media & manifest: stale-while-revalidate / cache-first
  if (/\.(?:png|jpg|jpeg|webp|svg|ico|webmanifest)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then(cached => {
        const net = fetch(req)
          .then(res => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  // HTML / JS: always network-first so fresh deployments and authenticated boot hydration take effect immediately
  if (req.mode === "navigate" || url.pathname === "/app.js") {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
  }
});
