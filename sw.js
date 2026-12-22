/* Phrasal verbs offline cache. The page is fetched fresh when online (so updates show at once)
   and served from the cache when offline. Audio clips: cache first, kept in their own cache. */
const C='phrasal-v14',A='phrasal-audio';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==A).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const url=new URL(r.url);
 if(url.pathname.includes('/a/')&&url.pathname.endsWith('.m4a')){e.respondWith((async()=>{const a=await caches.open(A);const hit=await a.match(r,{ignoreSearch:true});if(hit)return hit;
  const res=await fetch(r);if(res.ok&&res.status===200)a.put(r,res.clone());return res})());return}
 const page=r.mode==='navigate'||url.pathname.endsWith('.html');
 if(page){e.respondWith((async()=>{const c=await caches.open(C);
  try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),4000);const res=await fetch(r,{signal:ctl.signal,cache:'no-store'});clearTimeout(t);if(res.ok)c.put('./index.html',res.clone());return res}
  catch(err){return (await c.match('./index.html'))||(await c.match(r,{ignoreSearch:true}))||Response.error()}})());return}
 e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);
  return hit||net}))});
