// Działanie bez internetu. Gra zawsze najpierw pobiera się z sieci, a kopia z telefonu służy tylko, gdy sieci brak albo jest bardzo wolna.
const K='minia-minio-1', GRA='./', STALE=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'], RESZTA=['manifest.webmanifest','ikony/ikona-192.png','ikony/ikona-512.png','instaluj.html'];
const zGry=t=>t.includes('name="game-version"');
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil((async()=>{ const c=await caches.open(K);
  await Promise.allSettled([zSieci(new URL(GRA,self.registration.scope).href), ...STALE.map(async u=>{const r=await fetch(u,{mode:'cors'});if(r.ok)await c.put(u,r)}), ...RESZTA.map(u=>c.add(u))]) })()) });
self.addEventListener('activate',e=>e.waitUntil((async()=>{ for(const k of await caches.keys())if(k.startsWith('minia-minio-')&&k!==K)await caches.delete(k); await self.clients.claim() })()));
// pobiera stronę gry z pominięciem starej kopii przeglądarki; do pamięci trafia tylko prawdziwa gra, nie np. strona logowania do Wi-Fi
async function zSieci(u){ const r=await fetch(u,{cache:'no-cache'}); if(r.ok&&!r.redirected){const t=await r.clone().text(); if(zGry(t))await (await caches.open(K)).put(GRA,new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}))} return r }
self.addEventListener('fetch',e=>{ const q=e.request,u=new URL(q.url); if(q.method!=='GET')return; const baza=new URL(self.registration.scope).pathname;
  if(u.origin===location.origin&&(u.pathname===baza||u.pathname===baza+'index.html')){
    const siec=zSieci(u.origin+u.pathname); e.waitUntil(siec.catch(()=>{}));
    if(q.mode!=='navigate'){e.respondWith(siec);return}
    e.respondWith((async()=>{ const kopia=await (await caches.open(K)).match(GRA); if(!kopia)return siec; const wolno=new Promise(o=>setTimeout(()=>o(kopia),6000)); return Promise.race([siec.then(r=>r.ok?r:kopia,()=>kopia),wolno]) })()); return }
  if(STALE.includes(u.href)||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith((async()=>{ const c=await caches.open(K),m=await c.match(u.href); if(m)return m; const r=await fetch(q); if(r.ok||r.type==='opaque')c.put(u.href,r.clone()); return r })()); return }
  if(u.origin===location.origin&&RESZTA.some(x=>u.pathname===baza+x))e.respondWith((async()=>{ const c=await caches.open(K); try{const r=await fetch(q);if(r.ok)c.put(u.origin+u.pathname,r.clone());return r}catch(x){return (await c.match(u.origin+u.pathname))||Response.error()} })()) });
