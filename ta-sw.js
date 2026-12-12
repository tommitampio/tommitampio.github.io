/* Tarkka-ampuja: offline-välimuisti. Vaihda versionumero, kun peli päivittyy. */
const V='ta-v39';
const CORE=['tarkkaampuja.html','ta-three.min.js','ta-manifest.webmanifest','ta-kuvake-192.png','ta-kuvake-512.png','kuvat/tarkkaampuja/simo.webp','kuvat/tarkkaampuja/menu-simo.webp','kuvat/tarkkaampuja/simo-kaupunki.webp','kuvat/tarkkaampuja/simo-aavikko.webp','kuvat/tarkkaampuja/oppipoika.webp','kuvat/tarkkaampuja/harjoittelija.webp','kuvat/tarkkaampuja/majakka.webp','kuvat/tarkkaampuja/saari.webp','kuvat/tarkkaampuja/sukellusvene.webp','kuvat/tarkkaampuja/huvila.webp','kuvat/tarkkaampuja/yksityiskone.webp','kuvat/tarkkaampuja/vesiskootteri.webp','kuvat/tarkkaampuja/klassikkoauto.webp','kuvat/tarkkaampuja/asuntovaunu.webp','kuvat/tarkkaampuja/urheiluauto.webp','kuvat/tarkkaampuja/raketti.webp','kuvat/tarkkaampuja/potkulauta.webp','kuvat/tarkkaampuja/kerrostalo.webp','kuvat/tarkkaampuja/cd-soitin.webp','kuvat/tarkkaampuja/kaukoputki.webp','kuvat/tarkkaampuja/kruunu.webp','kuvat/tarkkaampuja/rantamokki.webp','kuvat/tarkkaampuja/linna.webp','kuvat/tarkkaampuja/uima-allas.webp','kuvat/tarkkaampuja/kitara.webp','kuvat/tarkkaampuja/palju.webp','tarkka-ampuja-musiikki.mp3','tarkkaampuja-tietosuoja.html'];
const LIB=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(async c=>{
  await Promise.all(CORE.map(u=>c.add(u).catch(()=>{})));
  for(const u of LIB){try{const r=await fetch(u,{mode:'no-cors'});await c.put(u,r);break;}catch(_){}}}));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
  const page=q.mode==='navigate'||q.url.endsWith('.html');
  if(page){e.respondWith(fetch(q).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(q,c));return r;}).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('tarkkaampuja.html'))));return;}
  e.respondWith(caches.match(q.url).then(r=>r||fetch(q).then(n=>{if(n&&(n.ok||n.type==='opaque')&&!q.headers.has('range')){const c=n.clone();caches.open(V).then(x=>x.put(q.url,c));}return n;})));});
