const CACHE='flightdeck-shell-v3';
const FILES=['./','./index.html','./style.css','./app.js','./weather.js','./visuals.js','./atmosphere.js','./scene.js','./vendor/suncalc.js','./fonts/bricolage-latin-600.woff2','./forecast.js','./config.js','./manifest.webmanifest','./icon.svg','./icon-192.png?v=2','./icon-512.png?v=2','./icon.svg?v=2'];
const URLS=FILES.map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(URLS)));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('flightdeck-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!URLS.includes(event.request.url))return;
  // App files only; weather is never silently supplied by the service worker.
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const clone=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,clone)));}
    return response;
  }).catch(()=>caches.match(event.request).then(response=>response||Response.error())));
});
