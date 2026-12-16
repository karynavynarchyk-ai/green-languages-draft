/* Green Languages app (admin.html): installable shell and push groundwork.
   - The app page is always taken from the network first (so a new version arrives at once); the saved copy is used only offline.
   - Requests to Supabase and other sites are never cached here: the data must always be fresh.
   - Push: shows notifications it receives (new app version, new requests, system messages, database or storage problems).
     Nothing is subscribed yet: that needs a VAPID key and a server function (see docs/ARCHITECTURE.md). */
const CACHE = 'gl-app-v3';   /* a new name re-fetches the icons and the manifest once */
const SHELL = ['admin.html', 'admin.webmanifest', 'img/app/icon-192.png', 'img/app/icon-512.png', 'img/wordmark.svg', 'img/logo-line.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;           /* Supabase, CDN: straight to the network */
  if (e.request.mode === 'navigate') {                                                /* the app page: network first, saved copy offline */
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put('admin.html', c)); } return r; })   /* an error page is never kept as the offline copy */
      .catch(() => caches.match('admin.html')));
    return;
  }
  if (SHELL.some(p => u.pathname.endsWith('/' + p))) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Green Languages', {
    body: d.body || '', icon: 'img/app/icon-192.png', badge: 'img/app/icon-192.png', tag: d.tag || d.kind || 'gl', data: { url: d.url || 'admin.html' } }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || 'admin.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(x => x.url.split('?')[0] === url.split('?')[0]);
    return w ? w.focus() : self.clients.openWindow(url);
  }));
});
