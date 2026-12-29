const C='golf-v27',F=['./','index.html','css/styles.css','js/main.js','js/state.js','js/geo.js','js/gps.js','js/render.js','js/actions.js','js/views/shared.js','js/views/match.js','js/views/play.js','js/views/card.js','js/views/setup.js','manifest.webmanifest','icon.png','icon-192.png','bg-wide.jpg','star-on.svg','star-off.svg','js/clubs.js','bg.jpg','logo.png','golfer.png','js/views/home.js','js/views/pages.js','js/map.js','js/art.js','js/coursedata.js','js/imagery.js','js/config.js','courses.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Fresh copy when signal is good, saved copy after 2.5s or when offline
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // Google's terms do not allow saving their photos, so leave those requests alone
  if(e.request.url.includes('tile.googleapis.com'))return;
  // Satellite pictures already seen come from the phone, to save data
  if(e.request.url.includes('World_Imagery')){
    e.respondWith(caches.open('golf-tiles').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;})));
    return;
  }
  e.respondWith(fetch(e.request,{signal:AbortSignal.timeout(2500),cache:'no-cache'})
    .then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));}return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
