// Adresses du site : une seule forme, celle que le serveur renvoie en 200 direct.
// Cloudflare Pages sert « x.html » à l'adresse « /x » (x.html répond 308 vers /x) et
// « dossier/index.html » à l'adresse « /dossier/ » (dossier répond 308 vers /dossier/).
// Vérifié par curl le 26 décembre 2026 sur lab.laatigue.com. Tout ce qui écrit une adresse
// (canonical, og:url, JSON-LD, sitemap.xml, liens internes) passe par ces deux fonctions.
'use strict';

const SITE_HOST = /^(https?:\/\/)(?:www\.)?lab\.laatigue\.com/i;

// Chemin d'une page dans le dépôt -> adresse servie. Renvoie '' pour l'accueil.
function pageUrl(p) {
  return String(p == null ? '' : p).replace(/^\/+/, '').replace(/index\.html$/i, '').replace(/\.html$/i, '');
}

// Réécrit une adresse de page interne (relative, absolue, avec ancre et paramètres).
// Renvoie l'adresse inchangée si ce n'est pas une page du site.
function fixPageUrl(u) {
  if (typeof u !== 'string' || !u) return u;
  if (/^(?:#|mailto:|tel:|data:|javascript:)/i.test(u)) return u;
  const m = u.match(/^([^#?]*)([#?][\s\S]*)?$/);
  let chemin = m[1], fin = m[2] || '', hote = '';
  const h = chemin.match(SITE_HOST);
  if (h) { hote = h[0]; chemin = chemin.slice(hote.length); }
  else if (/^[a-z][a-z0-9+.-]*:\/\//i.test(chemin)) return u;
  if (!/\.html$/i.test(chemin)) return u;
  let nouveau;
  if (/\/index\.html$/i.test(chemin)) nouveau = chemin.slice(0, -'index.html'.length);
  else if (/^index\.html$/i.test(chemin)) nouveau = './';
  else nouveau = chemin.replace(/\.html$/i, '');
  return hote + nouveau + fin;
}

module.exports = { pageUrl, fixPageUrl };
