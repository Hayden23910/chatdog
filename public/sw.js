// ChatDOG Service Worker (v2.20.0)
// Safe strategy: never cache /api/* or /admin; network-first for HTML/JS; true cache-first for immutable icons/images.
const CACHE_NAME = "chatdog-static-v2.20.0";
const PRECACHE_ASSETS = [
  "/manifest.webmanifest",
  "/chatdog-mark.png",
  "/avatar.webp",
  "/avatar.jpg",
  "/hero-vincent-photo.webp",
  "/hero-vincent-photo.jpg",
  "/admin-transition-poster.jpg"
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
      .then(keys => Promise.all(keys.filter(k => k.startsWith("chatdog-static-") && k !== CACHE_NAME).map(k => caches.delete(k))))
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

  // Only store the known public assets with true cache-first (zero redundant network fetch on hit).
  if (!PRECACHE_ASSETS.includes(url.pathname) || url.search) return;
  event.respondWith(
    caches.open(CACHE_NAME).then(async store => {
      const hit = await store.match(req);
      if (hit) return hit;
      const response = await fetch(req);
      if (response.ok && !response.redirected) {
        store.put(req, response.clone()).catch(() => {});
      }
      return response;
    }).catch(() => fetch(req))
  );
});
