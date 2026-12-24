// Garde l'app ouvrable sans connexion. La recherche, elle, a besoin d'Internet.
const C = 'mon-etagere-v33';
const APP = ['./', 'manifest.webmanifest', 'icon-180.png?v=4', 'icon-192.png?v=4', 'a-decor.webp?v=10', 'a-perso.webp?v=9', 'a-grain.webp', 'a-sapin.webp?v=2', 'a-facade-noel.webp?v=10', 'a-mur-sauge.webp?v=7', 'a-eq-laiton.webp', 'a-lampe.webp', 'a-bt-laiton.webp', 'a-bt-sombre.webp', 'a-bois-noyer.webp?v=9', 'a-mont-noyer.webp?v=8'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(APP)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mon-etagere-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;
  const save = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(x => x.put(e.request, c))); } return r; };
  const img = u.origin === location.origin && u.pathname.endsWith('.webp');
  if (font) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(save)));
  else if (img) e.respondWith(caches.open(C).then(c => c.match(e.request)).then(r => r || fetch(e.request, { cache: 'no-cache' }).then(save)));
  else e.respondWith(fetch(e.request).then(save).catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});

/* rappel de lecture : le pseudo est lu sur l'appareil, il n'est jamais envoyé */
const nom = () => new Promise(ok => { try { const r = indexedDB.open('mon-etagere', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('k');
  r.onsuccess = () => { try { const g = r.result.transaction('k').objectStore('k').get('_cfg'); g.onsuccess = () => { ok(g.result?.pseudo || ''); r.result.close(); }; g.onerror = () => ok(''); } catch (e) { ok(''); } };
  r.onerror = () => ok(''); } catch (e) { ok(''); } });
self.addEventListener('push', e => e.waitUntil(nom().then(n => self.registration.showNotification('Time to read' + (n ? ', ' + n : ''), { body: 'Your reading nook is waiting.', icon: 'icon-192.png?v=4', badge: 'icon-192.png?v=4', tag: 'lecture' }))));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : clients.openWindow('./'))); });
