// Cambie la versión cada vez que publique cambios, para que los teléfonos se actualicen.
const C = 'rebajos-v7';
const F = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'icon-maskable-512.png', 'apple-touch-icon.png', 'logo.png', 'logo-claro.png', 'fonts/ah-400.woff2', 'fonts/ah-700.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero lo guardado (funciona sin señal); si hay señal, actualiza en segundo plano.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r, {ignoreSearch: true}) ||
      (r.mode === 'navigate' ? await c.match('index.html') : undefined);
    const net = fetch(r).then(res => {
      if (res.ok) c.put(r, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
