const CACHE_NAME = 'max-monster-trucks-v13';
const PRECACHE_URLS = [
  './',
  './index.html',
  './privacy.html',
  './manifest.json',
  './css/styles.css',
  './js/config.js',
  './js/profiles.js',
  './js/rewards.js',
  './js/store.js',
  './js/audio.js',
  './js/voice.js',
  './js/state.js',
  './js/edu.js',
  './js/stickers.js',
  './js/learning-toys.js',
  './js/extra-worlds.js',
  './js/builder.js',
  './js/parent-controls.js',
  './js/family-modes.js',
  './js/stunt-mode.js',
  './js/parent-ui.js',
  './js/world.js',
  './js/physics.js',
  './js/renderer.js',
  './js/main.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const networkResponse =
          request.mode === 'navigate'
            ? await fetch(request.url, { cache: 'no-cache' })
            : await fetch(request);

        if (networkResponse && networkResponse.ok) {
          cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      } catch (err) {
        const cachedResponse = await cache.match(request, {
          ignoreSearch: true,
        });
        if (cachedResponse) {
          return cachedResponse;
        }
        if (request.mode === 'navigate') {
          const fallback =
            (await cache.match('./index.html')) || (await cache.match('./'));
          if (fallback) return fallback;
        }
        throw err;
      }
    })()
  );
});
