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
  /* Same-origin only: intercepting cross-origin requests put
     this worker in the path of the TV HLS manifest/segments
     and the weather/news APIs; the NHK manifest then failed
     in Brave (manifestLoadError, 2026-12-29). Let the browser
     fetch other origins directly. */
  if(new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request, {cache:"no-store"}).then(function(res){
      /* Perf/offline (1.32.0): network-first stays (freshness
         unchanged), but actually fill the offline cache for
         the page shell. config.json is excluded: it is polled
         every 10s and must never be served stale. */
      var path = new URL(e.request.url).pathname;
      if(res.ok && !/config\.json$/.test(path)){
        var copy = res.clone();
        caches.open("kaoru-shell-v1").then(function(c){
          c.put(e.request, copy);
        }).catch(function(){});
      }
      return res;
    }).catch(function(){
      return caches.match(e.request);
    })
  );
});
