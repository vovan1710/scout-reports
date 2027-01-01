// Тримає останню зашифровану сторінку, щоб вона відкривалась у залі без мережі. Секретів тут немає.
const C = 'gym-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.mode !== 'navigate' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), key = self.registration.scope;
    const net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    net.catch(() => {});
    const old = await c.match(key);
    if (!old) return net;
    // Повільна мережа в залі: через 4 с показуємо збережену копію
    return Promise.race([net, new Promise(ok => setTimeout(ok, 4000, old.clone()))]).catch(() => old);
  })());
});
