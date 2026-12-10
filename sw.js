// Pass-through worker. No caching: every request goes to the network, and any
// old cache is wiped once on activation. The app now registers sw2.js.
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil((async function(){
    try{ var ks=await caches.keys(); await Promise.all(ks.map(function(k){ return caches.delete(k); })); }catch(_){}
  })().then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){ if(e.request.method!=="GET"){ return; } e.respondWith(fetch(e.request)); });
