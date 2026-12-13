/* Service Worker léger — Le Labo (mode hors-ligne sans serveur ni traçage)
   - Ne met en cache que les requêtes GET de la même origine (jamais de POST ni de domaines tiers).
   - Pages HTML : réseau d'abord, repli sur le cache hors-ligne.
   - Ressources statiques (JS, CSS, JSON, images) : cache d'abord + mise à jour silencieuse. */
const CACHE = 'le-labo-v1';
const PRECACHE = [
  './',
  './index.html',
  './style.css',
  './labo-nav.css',
  './labo-nav.js',
  './labo-lang.js',
  './outils/boite-idees.css',
  './outils/boite-idees.js',
  './ville-maths/',
  './ville-maths/index.html',
  './ville-maths/ville-3d.js',
  './ville-maths/sciences-data.js',
  './ville-maths/paliers-data.js',
  './ville-maths/english.js',
  './ville-maths/lecons-data.js',
  './ville-maths/ambiance.js',
  './ville-maths/idees-clean.js',
  './ville-maths/duel-save.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      Promise.allSettled(PRECACHE.map(url => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Ne jamais mettre en cache la vidéo mp4 lourde via le SW
  if (url.pathname.endsWith('.mp4')) return;

  const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isNav) {
    event.respondWith(
      fetch(req).then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req).then(m => m || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      const fresh = fetch(req).then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || fresh;
    })
  );
});
