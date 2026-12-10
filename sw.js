// Retired worker. It no longer caches anything: it wipes every old cache,
// unregisters itself, and lets the page load fresh files from the network.
// The app now registers sw2.js (see pwa2.js).
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil((async function(){
    try{ var ks=await caches.keys(); await Promise.all(ks.map(function(k){ return caches.delete(k); })); }catch(_){}
    try{ await self.registration.unregister(); }catch(_){}
    try{
      var cs=await self.clients.matchAll({type:'window'});
      cs.forEach(function(c){ try{ c.navigate(c.url); }catch(_){} });
    }catch(_){}
  })());
});
self.addEventListener('fetch', function(e){ e.respondWith(fetch(e.request)); });
