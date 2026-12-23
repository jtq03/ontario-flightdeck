// VERSION is a hash of every shell file. Run `npm run shell` after editing public/; the tests fail if it is out of date.
const VERSION='0a1beefb28';
const CACHE=`flightdeck-shell-${VERSION}`;
const FILES=['./','./style.css','./app.js','./weather.js','./airports.js','./grain.png','./visuals.js','./atmosphere.js','./scene.js','./forecast.js','./runways.js','./minimums.js','./decode.js','./trends.js','./cards.js','./gestures.js','./launch.js','./config.js','./vendor/suncalc.js','./fonts/bricolage-latin-600.woff2','./manifest.webmanifest','./icon.svg','./icon-192.png?v=3','./icon-512.png?v=3','./icon.svg?v=3'];
const HOME=new URL('./',self.registration.scope).href;
const URLS=FILES.map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>{
  // Bypass the HTTP cache so one version never mixes files from two deployments. A single failure aborts the install.
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(URLS.map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('message',event=>{if(event.data==='activate')self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('flightdeck-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  const {request}=event,url=new URL(request.url);
  if(request.method!=='GET')return;
  const page=request.mode==='navigate'&&[new URL(HOME).pathname,new URL('./index.html',HOME).pathname].includes(url.pathname);
  // App files only; weather is never silently supplied by the service worker.
  if(!page&&!URLS.includes(request.url))return;
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(page?HOME:request)).then(hit=>hit||fetch(request)));
});
