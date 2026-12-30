const C='golf-v43',F=['./','index.html','css/styles.css','js/main.js','js/state.js','js/geo.js','js/gps.js','js/render.js','js/actions.js','js/views/shared.js','js/views/match.js','js/views/play.js','js/views/card.js','js/views/setup.js','manifest.webmanifest','icon.png','icon-192.png','bg-wide.jpg','star-on.svg','star-off.svg','js/clubs.js','bg.jpg','mark.png','bg-dark.jpg','fonts/marcellus.woff2','js/views/home.js','js/views/pages.js','js/map.js','js/art.js','js/coursedata.js','js/imagery.js','js/config.js','courses.json','js/views/club.js','js/views/done.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F).then(()=>c.add('course.jpg').catch(()=>{}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Fresh copy when signal is good, saved copy after 2.5s or when offline
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // MapTiler's photos are always fetched fresh
  if(e.request.url.includes('api.maptiler.com'))return;
  // Satellite pictures already seen come from the phone, to save data
  if(e.request.url.includes('World_Imagery')){
    e.respondWith(caches.open('golf-tiles').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;})));
    return;
  }
  e.respondWith(fetch(e.request,{signal:AbortSignal.timeout(2500),cache:'no-cache'})
    .then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));}return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
