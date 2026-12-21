// Never needs editing when you change index.html: pages load fresh from the network when online, and from cache when offline.
var C='cg-v1';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(['./','index.html','manifest.json','icon-192.png','icon-512.png','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'].map(function(u){return c.add(u).catch(function(){})}))}).then(function(){self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;var same=new URL(e.request.url).origin===location.origin;
  if(same){e.respondWith(fetch(e.request).then(function(r){var k=r.clone();caches.open(C).then(function(c){c.put(e.request,k)});return r}).catch(function(){return caches.match(e.request).then(function(h){return h||caches.match('index.html')})}))}
  else{e.respondWith(caches.match(e.request).then(function(h){return h||fetch(e.request).then(function(r){var k=r.clone();caches.open(C).then(function(c){c.put(e.request,k)});return r})}))}});
