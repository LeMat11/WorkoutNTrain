// Only the handbook owns this scope. Never read or clear training data.
const PREFIX = 'workoutntrain-handbook-';
const VERSION = '__VERSION__';
const CACHE = PREFIX + VERSION;
const FILES = __FILES__;
const root = new URL(self.registration.scope);
const paths = new Set(FILES.map(file => new URL(file, root).pathname));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(file => new Request(new URL(file, root), {cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== root.origin) return;
  if (url.pathname === root.pathname) url.pathname += 'index.html';
  if (!paths.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(url, {ignoreSearch:true});
    return cached || fetch(request);
  })());
});
