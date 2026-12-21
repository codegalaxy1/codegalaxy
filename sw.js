// Network-first for game files (always fresh online, playable offline)
// Cache-first for external assets (Three.js, Google Fonts)
var C = 'cg-v2';
var CORE = [
  './',
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(C)
      .then(function (c) {
        return Promise.all(
          CORE.map(function (u) {
            return c.add(u).catch(function () {});
          })
        );
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys.map(function (k) {
            return k !== C ? caches.delete(k) : null;
          })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  var same = url.origin === location.origin;

  if (same) {
    // Network-first for your app files
    e.respondWith(
      fetch(e.request)
        .then(function (r) {
          if (r && r.ok) {
            var k = r.clone();
            caches.open(C).then(function (c) { c.put(e.request, k); });
          }
          return r;
        })
        .catch(function () {
          return caches.match(e.request).then(function (h) {
            return h || caches.match('index.html');
          });
        })
    );
  } else {
    // Cache-first for Three.js & Google Fonts
    e.respondWith(
      caches.match(e.request).then(function (h) {
        if (h) return h;
        return fetch(e.request)
          .then(function (r) {
            if (r && (r.ok || r.type === 'opaque')) {
              var k = r.clone();
              caches.open(C).then(function (c) { c.put(e.request, k); });
            }
            return r;
          })
          .catch(function () {
            return new Response('', { status: 503, statusText: 'Offline' });
          });
      })
    );
  }
});
