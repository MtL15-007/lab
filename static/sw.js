/* Service Worker léger — Le Labo (mode hors-ligne sans serveur ni traçage)
   - Ne met en cache que les requêtes GET de la même origine (jamais de POST ni de domaines tiers).
   - Pages HTML et fichiers .json : réseau d'abord, repli sur la copie hors-ligne.
   - Ressources statiques (JS, CSS, images) : copie d'abord + mise à jour silencieuse.
   - La vidéo .mp4 n'est pas gardée (trop lourde).
   La liste PRECACHE et la VERSION sont écrites par build.js à chaque construction du site :
   toutes les pages, jeux, grilles, leçons et l'espace d'étude (chiffré) sont gardés dès la première visite. */
const VERSION = 'le-labo-dev';
/* INTERRUPTEUR : passer OFF à true, puis construire et publier, retire le mode hors-ligne de tous les appareils
   à leur prochaine visite : copies effacées, service worker désinscrit, le site redevient un site normal. */
const OFF = false;
const PRECACHE = [
  /* PRECACHE:START (rempli par build.js) */
  './',
  './index.html'
  /* PRECACHE:END */
];

self.addEventListener('install', event => {
  if (OFF) { self.skipWaiting(); return; }
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => Promise.allSettled(PRECACHE.map(u => cache.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  if (OFF) {
    event.waitUntil(
      caches.keys()
        .then(keys => Promise.all(keys.filter(k => k.startsWith('le-labo-')).map(k => caches.delete(k))))
        .then(() => self.registration.unregister())
    );
    return;
  }
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('le-labo-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function keep(req, res) {
  if (res && res.ok && res.type === 'basic') {
    const copy = res.clone();
    caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {});
  }
  return res;
}

self.addEventListener('fetch', event => {
  if (OFF) return;
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\.(mp4|webm|mov)$/i.test(url.pathname)) return;

  const isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  const isData = url.pathname.endsWith('.json');
  if (isPage || isData) {
    event.respondWith(
      fetch(req).then(res => keep(req, res)).catch(() =>
        caches.match(req, { ignoreSearch: true }).then(hit => {
          if (hit) return hit;
          if (isPage) return caches.match(new URL('index.html', self.registration.scope).href);
          return Response.error();
        })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const fresh = fetch(req).then(res => keep(req, res)).catch(() => hit || Response.error());
      return hit || fresh;
    })
  );
});
