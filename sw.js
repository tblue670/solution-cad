// Solution CAD (v0.10.33.4): si apre SUBITO dalla copia salvata sul dispositivo.
// La versione nuova la scarica la pagina (controllo «Nuova versione»): qui viene salvata prima di rispondere,
// così il pulsante verde ricarica all'istante la versione già scaricata.
const C='solutioncad-v2';
const HOME=new URL('./',self.registration.scope).href;
self.addEventListener('install',e=>self.skipWaiting());
// all'attivazione: la copia salvata della pagina diventa quella del sito (le copie vecchie sotto altri nomi si buttano),
// così non si riapre mai una versione vecchia rimasta in memoria da un'installazione precedente
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  try{for(const n of await caches.keys())if(n!==C)await caches.delete(n)}catch(_){}
  try{const c=await caches.open(C);const x=await fetch(HOME,{cache:'no-store'});if(x.ok){await c.put(HOME,x.clone());
    for(const k of await c.keys()){const u=new URL(k.url);if(u.origin===location.origin&&k.url!==HOME&&(u.pathname.endsWith('/')||u.pathname.endsWith('.html')))await c.delete(k)}}}catch(_){}
  await self.clients.claim()})()));
// la pagina dell'app ha un solo posto nella copia salvata, sia aperta come «/» sia come «index.html»
const keyOf=(u,nav)=>(nav||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'))&&u.href.startsWith(HOME.replace(/\/$/,''))?HOME:null;
const store=(k,x)=>x&&x.ok&&x.type!=='opaqueredirect'?caches.open(C).then(c=>c.put(k,x.clone())).then(()=>x,()=>x):x;
const fromNet=(r,k)=>fetch(r,{cache:'no-store'}).then(x=>store(k,x));
// SOLO nella cache di adesso: caches.match cercava anche nelle cache delle versioni vecchie (solutioncad-v1 = rel. 9.15)
const saved=(r,k)=>caches.open(C).then(c=>c.match(k).then(h=>h||c.match(r,{ignoreSearch:true})));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),cdn=u.hostname==='cdn.jsdelivr.net';
  if(u.origin!==location.origin&&!cdn)return;
  if(cdn){e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));return}
  if(u.pathname.endsWith('/sposta.html'))return; /* pagina del trasferimento dei progetti */
  const nav=r.mode==='navigate',home=keyOf(u,nav),k=home||r.url;
  // controllo versione dalla pagina (cache:'no-store'): sempre dal sito, e la risposta diventa la copia salvata
  if(r.cache==='no-store'){e.respondWith(fromNet(r,k).catch(()=>saved(r,k).then(h=>h||Response.error())));return}
  // tutto il resto: copia salvata subito; se manca, dal sito. Icone e pdf.js si rinfrescano in background.
  e.respondWith(saved(r,k).then(h=>{
    if(h){e.waitUntil(fromNet(r,k).catch(()=>{}));return h} /* anche la pagina: la volta dopo si apre l'ultima scaricata */
    return fromNet(r,k).catch(()=>Response.error())}));
});
