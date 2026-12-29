// Hábitos: abre sem internet. Com internet, usa sempre a versão mais recente.
const C='habitos-app',A=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),b=new URL(self.registration.scope);
  if(e.request.method!=='GET'||u.origin!==b.origin||!u.pathname.startsWith(b.pathname))return;
  const p=u.pathname.slice(b.pathname.length),k=p===''||p==='index.html'?'./':p;
  if(!A.includes(k))return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(k);
    const net=fetch(new Request(k,{cache:'no-cache'})).then(async r=>{if(r.ok&&!r.redirected)await c.put(k,r.clone());return r});
    if(!hit)return net;
    const slow=new Promise(r=>setTimeout(()=>r(hit),2500));
    return Promise.race([net.then(r=>r.ok?r:hit).catch(()=>hit),slow]);
  }));
});
