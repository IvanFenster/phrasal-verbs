/* Phrasal verbs offline cache. The page is fetched fresh when online (so updates show
   at once) and served from the cache when offline. Fonts and icons: cache first. */
const C='phrasal-v10';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 const page=r.mode==='navigate'||new URL(r.url).pathname.endsWith('.html');
 if(page){e.respondWith((async()=>{const c=await caches.open(C);
  try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),4000);const res=await fetch(r,{signal:ctl.signal,cache:'no-store'});clearTimeout(t);if(res.ok)c.put('./index.html',res.clone());return res}
  catch(err){return (await c.match('./index.html'))||(await c.match(r,{ignoreSearch:true}))||Response.error()}})());return}
 e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);
  return hit||net}))});
