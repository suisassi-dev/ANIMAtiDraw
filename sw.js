/* ANIMAti Draw — service worker: l'app funziona anche senza rete.
   La pagina si chiede prima alla rete (così gli aggiornamenti arrivano subito), se non c'è rete si usa la copia salvata. */
const CACHE='animati-draw-v1.0';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('animati-draw-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')){
    e.respondWith((async()=>{try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),3500);const res=await fetch(r,{signal:ctl.signal,cache:'no-cache'});clearTimeout(t);
      if(res&&res.ok){const c=await caches.open(CACHE);c.put('./index.html',res.clone())}return res}
     catch(err){const c=await caches.open(CACHE);return(await c.match('./index.html'))||(await c.match('./'))||Response.error()}})());return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res&&res.ok){const cl=res.clone();caches.open(CACHE).then(c=>c.put(r,cl))}return res})))});
