// ChatDOG Service Worker (v2.8.0)
// Safe strategy: never cache /api/* or /admin; network-first for HTML/JS; cache-first for immutable icons/images.
const CACHE_NAME = "chatdog-static-v2.8.0";
const PRECACHE_ASSETS = [
  "/manifest.webmanifest",
  "/chatdog-mark.png",
  "/avatar.jpg",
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

  // Only store the known public assets. Let navigations and app.js use the network directly.
  if (!PRECACHE_ASSETS.includes(url.pathname) || url.search) return;
  const cache = caches.open(CACHE_NAME).catch(() => null);
  const cached = cache.then(store => store?.match(req)).catch(() => null);
  const network = fetch(req);
  event.waitUntil(network.then(async response => {
    if (!response.ok || response.redirected) return;
    const copy = response.clone();
    await (await cache)?.put(req, copy);
  }).catch(() => {}));
  event.respondWith(cached.then(hit => hit || network));
});
