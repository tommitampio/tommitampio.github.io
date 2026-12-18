/* Arkineuvoja ja TV-opas aloitusnäytön sovelluksina: sivu haetaan aina verkosta,
   ja viimeisin kopio näytetään, jos verkkoa ei ole. Vaihda versio, kun tiedostot muuttuvat. */
const V = 'kotinappi-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kotinappi-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith(fetch(q, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(q, c)); }
    return r;
  }).catch(() => caches.match(q, { ignoreSearch: true })));
});
