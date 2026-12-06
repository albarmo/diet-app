/* Offline service worker. Built by the `sw` plugin in vite.config.ts, which injects the file list and version. */
const PRECACHE = self.__PRECACHE__;
const CACHE = `ritme-${self.__VERSION__}`;

// Cache every built file and public asset up front, so the app works offline right after the first visit.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
  self.skipWaiting();
});

// A new build has a new cache name: drop the old ones.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // Videos go straight to the network: their range requests can't be answered from this cache.
  if (/\.(mp4|webm)$/.test(new URL(request.url).pathname)) return;

  // Pages: network first so a new deploy shows up; offline, every route gets the app shell (client-side routing).
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/index.html', { ignoreVary: true })));
    return;
  }
  // Built assets are content-hashed: cache first, network for anything not precached.
  // ignoreVary: module scripts send an Origin header the precache requests didn't, and `Vary: Origin` would miss.
  event.respondWith(caches.match(request, { ignoreVary: true }).then((hit) => hit ?? fetch(request)));
});
