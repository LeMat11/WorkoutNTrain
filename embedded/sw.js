// Only the handbook owns this scope. Never read or clear training data.
const PREFIX = 'workoutntrain-handbook-';
const VERSION = 'a2bcbffd220e4572';
const CACHE = PREFIX + VERSION;
const FILES = [
  "./assets/C.jpg",
  "./assets/D.jpg",
  "./assets/L.jpg",
  "./assets/Q.jpg",
  "./assets/R.jpg",
  "./assets/U.jpg",
  "./assets/VR.jpg",
  "./assets/b1.jpg",
  "./assets/b2.jpg",
  "./assets/b3.jpg",
  "./assets/book.css",
  "./assets/cmp.jpg",
  "./assets/content.js",
  "./assets/fet.jpg",
  "./assets/p1.jpg",
  "./assets/p3.jpg",
  "./assets/p7.jpg",
  "./assets/reader.js",
  "./assets/relay.jpg",
  "./assets/s1.jpg",
  "./assets/s2.jpg",
  "./assets/s4.jpg",
  "./assets/s6.jpg",
  "./assets/s7.jpg",
  "./assets/s8.jpg",
  "./assets/xb1.jpg",
  "./assets/xb2.jpg",
  "./assets/xb3.jpg",
  "./assets/xb4.jpg",
  "./assets/xb5.jpg",
  "./assets/xb6.jpg",
  "./assets/xb7.jpg",
  "./assets/xmix.jpg",
  "./assets/xp1.jpg",
  "./assets/xp2.jpg",
  "./assets/xp3.jpg",
  "./assets/xp4.jpg",
  "./assets/xp5.jpg",
  "./assets/xs1.jpg",
  "./assets/xs2.jpg",
  "./assets/xs3.jpg",
  "./assets/xs4.jpg",
  "./assets/xs5.jpg",
  "./assets/xs6.jpg",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon.svg",
  "./index.html",
  "./manifest.webmanifest"
];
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
