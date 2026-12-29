/* Network-first with no-store: GitHub Pages sends
   Cache-Control: max-age=600, so a plain fetch() here could
   serve a stale page/config from HTTP cache for 10 minutes and
   self-update would look broken (2026-12-29). Cache is only an
   offline fallback. */
self.addEventListener("install", function(e){ self.skipWaiting(); });
self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).then(function(){ return clients.claim(); })
  );
});
self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request, {cache:"no-store"}).catch(function(){
      return caches.match(e.request);
    })
  );
});
