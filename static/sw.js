/* Service Worker — Le Labo (application web installable, mode hors-ligne sans traçage)
   Mis à jour pour la PWA : liste légère, page de repli /offline.html, exclusion stricte de /etude/.
   - Ignore tout sauf les GET de la même origine : jamais de POST, jamais Cloudflare Web Analytics ni aucun domaine tiers.
   - /etude/ n'est jamais mis en cache, jamais préchargé et jamais intercepté.
   - Pages HTML : réseau d'abord (les mises à jour apparaissent tout de suite), puis copie hors-ligne, puis /offline.html.
   - Ressources statiques (CSS, JS, images, icônes, JSON, polices) : copie immédiate + mise à jour silencieuse en arrière-plan.
   - Vidéos et requêtes « range » : laissées au réseau.
   La VERSION est recalculée par build.js à chaque construction du site. */
const VERSION = 'le-labo-dev';
/* INTERRUPTEUR : passer OFF à true, puis construire et publier, retire le mode hors-ligne de tous les appareils
   à leur prochaine visite : copies effacées, service worker désinscrit, le site redevient un site normal. */
const OFF = false;
const OFFLINE_URL = '/offline.html';
/* PRECACHE:START (liste légère : coquille du site, jeux principaux et leurs fichiers ; /etude/ exclu) */
const PRECACHE = [
  '/',
  '/offline.html',
  '/ville-maths/',
  '/enigmes.html',
  '/sciences/mots-fleches/',
  '/echecs/robot.html',
  '/style.css',
  '/labo-nav.css',
  '/labo-nav.js',
  '/labo-lang.js',
  '/next-steps.css',
  '/share-challenge.js',
  '/pwa-install.js',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/apple-touch-icon.png',
  '/outils/boite-idees.css',
  '/outils/boite-idees.js',
  '/ville-maths/idees-clean.js',
  '/ville-maths/ville-3d.js',
  '/ville-maths/ville-missions.js',
  '/ville-maths/paliers-data.js',
  '/ville-maths/sciences-data.js',
  '/ville-maths/lecons-data.js',
  '/ville-maths/serie-data.js',
  '/ville-maths/ambiance.js',
  '/ville-maths/english.js',
  '/ville-maths/duel-save.js',
  '/sciences/mots-fleches/game.css',
  '/sciences/mots-fleches/game.js',
  '/sciences/mots-fleches/vendor/confetti.browser.js',
  '/sciences/mots-fleches/grilles/index.json',
  '/echecs/moteur.js'
];
/* PRECACHE:END */

function isEtude(pathname) {
  return pathname === '/etude' || pathname.indexOf('/etude/') === 0;
}

self.addEventListener('install', event => {
  if (OFF) { self.skipWaiting(); return; }
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => Promise.allSettled(PRECACHE.filter(u => !isEtude(u)).map(u =>
        fetch(new Request(u, { cache: 'reload' })).then(res => {
          // Ne garder que les vraies réponses 200 (jamais une redirection ni une page d'erreur)
          if (res && res.status === 200 && !res.redirected) return cache.put(u, res);
        }).catch(() => {})
      )))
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

function keep(key, res) {
  if (res && res.status === 200 && res.type === 'basic' && !res.redirected) {
    const copy = res.clone();
    caches.open(VERSION).then(c => c.put(key, copy)).catch(() => {});
  }
  return res;
}

function offlinePage() {
  return caches.match(OFFLINE_URL).then(hit => hit || new Response(
    '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Hors connexion · Le Labo</title><p>Pas de connexion internet. / You are offline.</p>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  ));
}

self.addEventListener('fetch', event => {
  if (OFF) return;
  const req = event.request;
  // --- Exclusions strictes : on ne répond pas, le navigateur fait la requête normalement
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (isEtude(url.pathname)) return;
  if (/\.(mp4|webm|mov)$/i.test(url.pathname)) return;

  const isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isPage) {
    // Réseau d'abord
    event.respondWith(
      fetch(req).then(res => keep(req, res)).catch(() =>
        caches.match(req, { ignoreSearch: true }).then(hit => hit ||
          // /ville-maths et /ville-maths/index.html désignent la même page
          caches.match(url.pathname.replace(/index\.html$/, '') || '/').then(hit2 => hit2 ||
            caches.match(url.pathname.replace(/\/?$/, '/')).then(hit3 => hit3 || offlinePage())))
      )
    );
    return;
  }

  // Ressources statiques : stale-while-revalidate
  event.respondWith(
    caches.open(VERSION).then(cache => cache.match(req, { ignoreSearch: true })).then(hit => {
      const fresh = fetch(req).then(res => keep(req, res)).catch(() => hit || Response.error());
      if (hit) { event.waitUntil(fresh.catch(() => {})); return hit; }
      return fresh;
    })
  );
});
