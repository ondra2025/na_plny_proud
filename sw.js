const V="npp-v2";
const FILES=["./","index.html","styles.css","app.js","manifest.webmanifest","data/sources.js","data/ex_strength.js","data/ex_plyo.js","data/ex_sprint.js","data/ex_mob.js","data/workouts.js","data/season.js","data/guide1.js","data/guide2.js","figure.js","data/poses.js","icons/icon-192.png","icons/icon-512.png","icons/icon-180.png","icons/logo.svg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener("fetch",e=>{ if(e.request.method!=="GET"||!e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(e.request,c));return res;}).catch(()=>caches.match("index.html"))));});
