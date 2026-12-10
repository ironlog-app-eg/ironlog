const V='ironlog-v1.4';
const FILES=['./','actions.js', 'core.js', 'data.js', 'foods.js', 'index.html', 'manifest.webmanifest', 'nutrition.js', 'pwa.js', 'style.css', 'ui.js', 'workout.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
