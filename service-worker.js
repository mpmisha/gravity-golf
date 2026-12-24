const CACHE='gravity-golf-v1';
const assets=[
  './','./index.html','./styles.css','./grain.svg','./manifest.webmanifest',
  './js/main.js','./js/art.js','./js/audio.js','./js/physics.js','./js/i18n.js','./js/telemetry.js',
  './icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png',
];
const shell=new Set(assets.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) {
      if(/^gravity-golf-v\d+$/.test(key) && key!==CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  url.search='';
  if(event.request.method!=='GET'||!shell.has(url.href)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(url.href) || fetch(event.request);
  })());
});
