/* global self, caches, fetch, URL */
const CACHE_NAME = 'farhetna-app-v1';
const PRECACHE_URLS = [
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/favicon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;

  const url = new URL(req.url);
  // Never intercept cross-origin APIs (Supabase, Google Fonts, Maps)
  if (url.origin !== self.location.origin) return;

  // Cache-first for static brand icons & royal imagery, network-first for pages/JS/API
  const isStaticMedia =
    url.pathname.startsWith('/royal-card/') ||
    url.pathname.startsWith('/sound-sticker/') ||
    url.pathname === '/icon-192.png' ||
    url.pathname === '/icon-512.png' ||
    url.pathname === '/apple-touch-icon.png';

  if (isStaticMedia) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((resp) => {
            if (resp.ok) {
              const copy = resp.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
            }
            return resp;
          }),
      ),
    );
    return;
  }

  // Network-first for HTML navigations so fresh updates always load immediately
  event.respondWith(
    fetch(req).catch(() => caches.match(req).then((cached) => cached || caches.match('/'))),
  );
});
