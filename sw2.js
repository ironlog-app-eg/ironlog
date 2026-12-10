const V='ironlog-v1.9';
const FILES=['./','actions.js', 'core2.js', 'data.js', 'foods.js', 'index.html', 'manifest.webmanifest', 'nutrition2.js', 'pwa2.js', 'style2.css', 'ui2.js', 'workout2.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
