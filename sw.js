// Solution CAD: con rete prende la versione nuova; se il sito non risponde entro 4 secondi apre l'ultima copia salvata (v0.10.9.29.1).
const C='solutioncad-v2',WAIT=4000;
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),cdn=u.hostname==='cdn.jsdelivr.net';
  if(u.origin!==location.origin&&!cdn)return;
  if(cdn){e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));return}
  const net=fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x});
  const old=()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==='navigate'?caches.match('./'):undefined));
  e.respondWith(new Promise(ok=>{let done=false;const fin=x=>{if(!done&&x){done=true;ok(x)}};
    /* rete lenta: dopo 4 s la copia salvata; la rete intanto aggiorna la copia per la volta dopo */
    const t=setTimeout(()=>old().then(fin),WAIT);
    net.then(x=>{clearTimeout(t);fin(x)}).catch(()=>{clearTimeout(t);old().then(h=>{if(h)fin(h);else if(!done){done=true;ok(Response.error())}})})}));
});
