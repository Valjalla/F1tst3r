// Primero la red (así siempre abre la última versión) y, sin conexión, la copia guardada.
const C = 'armario-2', F = ['./', 'index.html', 'app.css', 'logic.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'logo.svg'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('armario-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('calendario.bin') || u.pathname.endsWith('version.json')) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
      const r = await fetch(e.request.url, { cache: 'no-cache', signal: ctl.signal }); clearTimeout(t);
      if (r.ok) await c.put(e.request.url, r.clone());
      return r;
    } catch (err) {
      const m = await c.match(e.request.url) || (e.request.mode === 'navigate' && await c.match('./'));
      if (m) return m; throw err;
    }
  })());
});
