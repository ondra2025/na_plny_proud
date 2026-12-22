const V="npp-v10";
const FILES=["./","index.html","styles.css","app.js","manifest.webmanifest","sources.js","ex_strength.js","ex_plyo.js","ex_sprint.js","ex_mob.js","workouts.js","season.js","guide1.js","guide2.js","figure.js","poses.js","icon-192-g.png","icon-512-g.png","icon-180-g.png","maskable-512-g.png","logo.svg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener("fetch",e=>{ if(e.request.method!=="GET"||!e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(e.request,c));return res;}).catch(()=>caches.match("index.html"))));});
