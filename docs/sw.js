// Verzió: minden kiadásnál emeld, hogy a régi gyorsítótár törlődjön.
const V = 'bt-v12';
const MAG = ['./', 'index.html', 'data.js', 'depth-3d.js?v=12', 'living-psychology.js?v=12', 'atlas-nexus.js?v=12', 'living-mind.js?v=12', 'immersive-universe.js?v=12', 'manifest.webmanifest', 'ikon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(MAG)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const html = r.mode === 'navigate' || r.url.endsWith('data.js');
  if (html) { // hálózat először, hogy a frissítés azonnal látszódjon; offline a gyorsítótár
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
  } else { // képek, betűtípusok: gyorsítótár először
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })));
  }
});





