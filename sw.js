// Solution CAD (v0.10.32.3): si apre SUBITO dalla copia salvata sul dispositivo.
// La versione nuova la scarica la pagina (controllo «Nuova versione»): qui viene salvata prima di rispondere,
// così il pulsante verde ricarica all'istante la versione già scaricata.
const C='solutioncad-v2';
const HOME=new URL('./',self.registration.scope).href;
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// la pagina dell'app ha un solo posto nella copia salvata, sia aperta come «/» sia come «index.html»
const keyOf=(u,nav)=>(nav||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'))&&u.href.startsWith(HOME.replace(/\/$/,''))?HOME:null;
const store=(k,x)=>x&&x.ok&&x.type!=='opaqueredirect'?caches.open(C).then(c=>c.put(k,x.clone())).then(()=>x,()=>x):x;
const fromNet=(r,k)=>fetch(r,{cache:'no-store'}).then(x=>store(k,x));
const saved=(r,k)=>caches.match(k).then(h=>h||caches.match(r,{ignoreSearch:true}));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),cdn=u.hostname==='cdn.jsdelivr.net';
  if(u.origin!==location.origin&&!cdn)return;
  if(cdn){e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));return}
  const nav=r.mode==='navigate',home=keyOf(u,nav),k=home||r.url;
  // controllo versione dalla pagina (cache:'no-store'): sempre dal sito, e la risposta diventa la copia salvata
  if(r.cache==='no-store'){e.respondWith(fromNet(r,k).catch(()=>saved(r,k).then(h=>h||Response.error())));return}
  // tutto il resto: copia salvata subito; se manca, dal sito. Icone e pdf.js si rinfrescano in background.
  e.respondWith(saved(r,k).then(h=>{
    if(h){if(!home)e.waitUntil(fromNet(r,k).catch(()=>{}));return h}
    return fromNet(r,k).catch(()=>Response.error())}));
});
