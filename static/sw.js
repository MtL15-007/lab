/* Service Worker — Le Labo · application « Jeux éducatifs » (mode hors-ligne sans traçage)
   - Ne garde hors-ligne QUE les jeux éducatifs : /jeux/, /ville-maths/, /sciences/mots-fleches/, /enigmes.html, /echecs/robot.html, /echecs/ouvertures.html,
     la page de repli /offline.html et les fichiers dont ces pages ont besoin. Jamais les articles, l'accueil, les vidéos, /etude/ ni /p/.
   - Le dé (/sciences/le-de.html) est aussi gardé hors ligne, sans ajout au menu de l’application.
   - Ignore tout sauf les GET de la même origine : jamais de POST, jamais de requête « range », jamais Cloudflare Web Analytics ni aucun domaine tiers.
   - /etude/ et /p/ ne sont jamais mis en cache, jamais préchargés et jamais interceptés.
   - Pages des jeux : réseau d'abord (les mises à jour apparaissent tout de suite), puis copie hors-ligne, puis /offline.html.
   - Autres pages (accueil, articles…) : réseau seulement, sans copie ; hors connexion, /offline.html qui renvoie vers les jeux.
   - Ressources statiques : copie immédiate + mise à jour silencieuse en arrière-plan.
   - Vidéos et requêtes « range » : laissées au réseau.
   La VERSION est recalculée par build.js à chaque construction du site. */
const VERSION = 'le-labo-dev';
/* INTERRUPTEUR : passer OFF à true, puis construire et publier, retire le mode hors-ligne de tous les appareils
   à leur prochaine visite : copies effacées, service worker désinscrit, le site redevient un site normal. */
const OFF = false;
const OFFLINE_URL = '/offline.html';
/* Les pages gardées hors ligne (chemins normalisés) */
const GAME_PAGES = ['/jeux/', '/ville-maths/', '/sciences/mots-fleches/', '/enigmes.html', '/echecs/robot.html', '/echecs/ouvertures.html'];
/* PRECACHE:START (les pages des jeux éducatifs + /echecs/ouvertures.html + /offline.html + leurs CSS, JS, icônes et données ; sans articles, sans accueil, sans vidéos, sans /etude/, sans /p/) */
const PRECACHE = [
  '/sciences/le-de.html',
  '/sciences/le-de.css',
  '/sciences/le-de.js',
  '/sciences/le-de-film.css',
  '/sciences/media/le-de-22s-poster.jpg',
  '/sciences/le-de-film.jpg',
  '/jeux/',
  '/ville-maths/',
  '/sciences/mots-fleches/',
  '/enigmes.html',
  '/echecs/robot.html',
  '/echecs/ouvertures.html',
  '/offline.html',
  '/style.css',
  '/labo-nav.css',
  '/labo-nav.js',
  '/labo-lang.js',
  '/next-steps.css',
  '/share-challenge.js',
  '/aventure-deux-labos.js',
  '/pwa-install.js',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/apple-touch-icon.png',
  '/outils/boite-idees.css',
  '/outils/boite-idees.js',
  '/ville-maths/ville-3d.js',
  '/ville-maths/sciences-data.js',
  '/ville-maths/paliers-data.js',
  '/ville-maths/serie-data.js',
  '/ville-maths/ville-missions.js',
  '/ville-maths/english.js',
  '/ville-maths/lecons-data.js',
  '/ville-maths/ambiance.js',
  '/ville-maths/idees-clean.js',
  '/ville-maths/duel-save.js',
  '/sciences/mots-fleches/game.css',
  '/sciences/mots-fleches/game.js',
  '/sciences/mots-fleches/vendor/confetti.browser.js',
  '/sciences/mots-fleches/grilles/index.json',
  '/sciences/mots-fleches/grilles/m01.json',
  '/sciences/mots-fleches/grilles/m02.json',
  '/sciences/mots-fleches/grilles/m03.json',
  '/sciences/mots-fleches/grilles/m04.json',
  '/sciences/mots-fleches/grilles/m05.json',
  '/sciences/mots-fleches/grilles/m06.json',
  '/sciences/mots-fleches/grilles/n01.json',
  '/sciences/mots-fleches/grilles/n02.json',
  '/sciences/mots-fleches/grilles/n03.json',
  '/sciences/mots-fleches/grilles/n04.json',
  '/sciences/mots-fleches/grilles/n05.json',
  '/sciences/mots-fleches/grilles/n06.json',
  '/sciences/mots-fleches/grilles/en/m01.json',
  '/sciences/mots-fleches/grilles/en/m02.json',
  '/sciences/mots-fleches/grilles/en/m03.json',
  '/sciences/mots-fleches/grilles/en/m04.json',
  '/sciences/mots-fleches/grilles/en/m05.json',
  '/sciences/mots-fleches/grilles/en/m06.json',
  '/echecs/moteur.js'
];
/* PRECACHE:END */
const PRECACHE_SET = new Set(PRECACHE);

function isEtude(pathname) {
  return pathname === '/etude' || pathname.indexOf('/etude/') === 0;
}
function isPrivate(pathname) {
  return isEtude(pathname) || pathname === '/p' || pathname.indexOf('/p/') === 0;
}
/* /jeux, /jeux/ et /jeux/index.html désignent la même page */
function normPage(pathname) {
  let p = pathname.replace(/index\.html$/, '');
  if (p !== '/' && !/\.html$/.test(p) && !p.endsWith('/')) p += '/';
  return p;
}
function isGamePage(pathname) {
  return GAME_PAGES.indexOf(normPage(pathname)) !== -1;
}

self.addEventListener('install', event => {
  if (OFF) { self.skipWaiting(); return; }
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => Promise.allSettled(PRECACHE.filter(u => !isPrivate(u)).map(u =>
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

function matchGame(req, pathname) {
  const key = normPage(pathname);
  return caches.match(req, { ignoreSearch: true }).then(hit => hit ||
    caches.match(key).then(hit2 => hit2 || caches.match(key + 'index.html')));
}

self.addEventListener('fetch', event => {
  if (OFF) return;
  const req = event.request;
  // --- Exclusions strictes : on ne répond pas, le navigateur fait la requête normalement
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (isPrivate(url.pathname)) return;
  if (/\.(mp4|webm|mov)$/i.test(url.pathname)) return;

  const isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isPage) {
    if (isGamePage(url.pathname) || url.pathname === '/sciences/le-de.html') {
      // Jeux et expérience du dé : réseau d'abord, puis copie hors-ligne
      event.respondWith(
        fetch(req).then(res => keep(normPage(url.pathname), res)).catch(() =>
          matchGame(req, url.pathname).then(hit => hit || offlinePage()))
      );
    } else {
      // Autres pages : réseau seulement, jamais de copie ; hors connexion : /offline.html
      event.respondWith(fetch(req).catch(() => offlinePage()));
    }
    return;
  }

  // Ressources statiques des jeux (liste préchargée) : stale-while-revalidate
  if (PRECACHE_SET.has(url.pathname)) {
    event.respondWith(
      caches.open(VERSION).then(cache => cache.match(req, { ignoreSearch: true })).then(hit => {
        const fresh = fetch(req).then(res => keep(req, res)).catch(() => hit || Response.error());
        if (hit) { event.waitUntil(fresh.catch(() => {})); return hit; }
        return fresh;
      })
    );
    return;
  }
  // Autres ressources : laissées au réseau, sans copie
});
