// Garde l'app ouvrable sans connexion. La recherche, elle, a besoin d'Internet.
const C = 'mon-etagere-v4';
const APP = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'a-decor.webp', 'a-perso.webp', 'a-grain.webp', 'a-sapin.webp', 'a-mur-chocolat.webp', 'a-bois-noyer.webp', 'a-mont-noyer.webp'];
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
