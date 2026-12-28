// Preuve que tools/check-site.js détecte bien chaque défaut : on fabrique un petit site sain, on le casse, on vérifie.
// Copie identique dans les deux dépôts. Usage : node --test tools/check-site.test.js   (aucune dépendance)
'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { check } = require('./check-site.js');

const O = 'https://exemple.test/';
const page = (title, canon, body = '', head = '') =>
  `<!doctype html><html lang="fr"><head><title>${title}</title>${canon === null ? '' : `<link rel="canonical" href="${O}${canon}">`}${head}</head><body>${body}</body></html>`;
const map = (...locs) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locs.map(l => `<url><loc>${O}${l}</loc><lastmod>2026-12-28</lastmod></url>`).join('')}</urlset>`;
const alt = (...l) => l.map(([k, h]) => `<link rel="alternate" hreflang="${k}" href="${O}${h}">`).join('');
const healthy = () => ({
  'index.html': page('Accueil', '', '<a href="/jeux">Jeux</a><a href="doc/#a">Doc</a><img src="img.png?v=2" alt="">'),
  'jeux.html': page('Jeux', 'jeux', '<a href="./">Accueil</a><a href="https://ailleurs.test/x">Ailleurs</a><script>var s = \'<a href="/pas-un-lien">\';</script>'),
  'doc/index.html': page('Doc', 'doc/', '<h2 id="a">A</h2>'),
  '404.html': '<html><head><title>Introuvable</title></head><body></body></html>',
  'img.png': 'x', 'style.css': 'body{background:url("img.png")}',
  'robots.txt': `User-agent: *\nSitemap: ${O}sitemap.xml\n`,
  'sitemap.xml': map('', 'jeux', 'doc/'),
});
function run(change = {}, cfg = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-site-'));
  try {
    for (const [f, c] of Object.entries({ ...healthy(), ...change })) {
      if (c === null) continue;
      fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
      fs.writeFileSync(path.join(dir, f), c);
    }
    return check(dir, { site: O, required: ['index.html', 'robots.txt', 'sitemap.xml'], ...cfg });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const fails = (name, change, rule, re) => test(name, () => {
  const r = run(change);
  assert.ok(r.errors.some(e => e.rule === rule && re.test(e.msg)), JSON.stringify(r, null, 1));
});
const warns = (name, change, rule, re) => test(name, () => {
  const r = run(change);
  assert.deepStrictEqual(r.errors, []);
  assert.ok(r.warnings.some(e => e.rule === rule && re.test(e.msg)), JSON.stringify(r, null, 1));
});

test('un site sain ne signale rien', () => { const r = run(); assert.deepStrictEqual([r.errors, r.warnings], [[], []]); });

// Liens
fails('lien cassé', { 'jeux.html': page('Jeux', 'jeux', '<a href="absent">x</a>') }, 'liens', /cassé : absent/);
fails('majuscule fausse', { 'jeux.html': page('Jeux', 'jeux', '<a href="/Doc/">x</a>') }, 'liens', /cassé/);
fails('image absente', { 'jeux.html': page('Jeux', 'jeux', '<img src="rien.png" alt="">') }, 'liens', /rien\.png/);
fails('image absente dans le CSS', { 'style.css': 'a{background:url(rien.png)}' }, 'liens', /rien\.png/);
fails('redirection vers une page absente', { '_redirects': '/vieux /rien 301\n' }, 'liens', /page absente/);
warns('ancre absente', { 'jeux.html': page('Jeux', 'jeux', '<a href="doc/#zz">x</a>') }, 'liens', /ancre/);
test('ancre créée par un script, déclarée : aucun avertissement', () => {
  const r = run({ 'jeux.html': page('Jeux', 'jeux', '<a href="doc/#js">x</a>') }, { anchorsJs: ['doc#js'] });
  assert.deepStrictEqual([r.errors, r.warnings], [[], []], JSON.stringify(r, null, 1));
});
test('ancre non déclarée : l’avertissement reste', () => {
  const r = run({ 'jeux.html': page('Jeux', 'jeux', '<a href="doc/#autre">x</a>') }, { anchorsJs: ['doc#js'] });
  assert.deepStrictEqual(r.errors, []);
  assert.ok(r.warnings.some(w => w.rule === 'liens' && /ancre introuvable/.test(w.msg)), JSON.stringify(r, null, 1));
});
test('ancre déclarée pour une autre page : l’avertissement reste', () => {
  const r = run({ 'jeux.html': page('Jeux', 'jeux', '<a href="doc/#js">x</a>') }, { anchorsJs: ['autre#js'] });
  assert.deepStrictEqual(r.errors, []);
  assert.ok(r.warnings.some(w => w.rule === 'liens' && /ancre introuvable/.test(w.msg)), JSON.stringify(r, null, 1));
});

warns('lien par redirection', { '_redirects': '# note\n/vieux /jeux 301\n', 'doc/index.html': page('Doc', 'doc/', '<h2 id="a">A</h2><a href="/vieux">x</a>') }, 'liens', /redirection/);

// Sitemap
fails('sitemap mal formé', { 'sitemap.xml': map('', 'jeux', 'doc/').replace('</loc>', '') }, 'sitemap', /mal formé/);
fails('sitemap : page absente', { 'sitemap.xml': map('', 'jeux', 'doc/', 'rien') }, 'sitemap', /page absente/);
fails('sitemap : doublon', { 'sitemap.xml': map('', 'jeux', 'doc/', 'jeux') }, 'sitemap', /deux fois/);
fails('sitemap : autre domaine', { 'sitemap.xml': map('', 'jeux', 'doc/').replace(O + 'jeux', 'https://autre.test/jeux') }, 'sitemap', /hors du site/);
fails('sitemap : date fausse', { 'sitemap.xml': map('', 'jeux', 'doc/').replace('2026-12-28', '28/12/2026') }, 'sitemap', /lastmod/);
fails('sitemap : page noindex', { 'jeux.html': page('Jeux', 'jeux', '', '<meta name="robots" content="noindex">') }, 'sitemap', /noindex/);
fails('sitemap différent du canonical', { 'sitemap.xml': map('', 'jeux.html', 'doc/') }, 'sitemap', /canonical/);
fails('robots.txt sans sitemap', { 'robots.txt': 'User-agent: *\n' }, 'sitemap', /ligne attendue/);
warns('page oubliée dans le sitemap', { 'sitemap.xml': map('', 'jeux') }, 'sitemap', /non listée/);

// Canonical et titres
fails('canonical absent', { 'jeux.html': page('Jeux', null) }, 'canonical', /absent/);
fails('canonical vers une page absente', { 'jeux.html': page('Jeux', 'rien') }, 'canonical', /page absente/);
fails('deux canonicals', { 'jeux.html': page('Jeux', 'jeux', '', `<link rel="canonical" href="${O}">`) }, 'canonical', /2 canonicals/);
warns('canonical en .html', { 'jeux.html': page('Jeux', 'jeux.html'), 'sitemap.xml': map('', 'jeux.html', 'doc/') }, 'canonical', /sans \.html/);
fails('titre en double', { 'jeux.html': page('ACCUEIL', 'jeux') }, 'titres', /double/);
fails('titre vide', { 'jeux.html': page(' ', 'jeux') }, 'titres', /absent/);

// hreflang
const fr = [['fr', 'jeux'], ['en', 'doc/'], ['x-default', 'jeux']];
const pair = (a, b) => ({ 'jeux.html': page('Jeux', 'jeux', '', a), 'doc/index.html': page('Doc', 'doc/', '<h2 id="a">A</h2>', b) });
test('hreflang juste', () => { const r = run(pair(alt(...fr), alt(...fr))); assert.deepStrictEqual([r.errors, r.warnings], [[], []]); });
fails('hreflang sans lien retour', pair(alt(...fr), ''), 'hreflang', /lien retour/);
fails('hreflang : code faux', pair(alt(...fr, ['en-UK2', 'jeux']), alt(...fr)), 'hreflang', /code de langue/);
fails('hreflang : page absente', pair(alt(...fr, ['ar', 'rien']), alt(...fr)), 'hreflang', /page absente/);
fails('hreflang : ne se cite pas', pair(alt(['en', 'doc/'], ['x-default', 'jeux']), alt(...fr)), 'hreflang', /elle-même/);
fails('hreflang : adresse relative', pair(alt(...fr) + '<link rel="alternate" hreflang="ar" href="/doc/">', alt(...fr)), 'hreflang', /adresse complète/);
warns('hreflang sans x-default', pair(alt(fr[0], fr[1]), alt(fr[0], fr[1])), 'hreflang', /x-default/);

// Fichiers requis
fails('fichier requis absent', { 'robots.txt': null }, 'fichiers', /absent/);
fails('fichier requis vide', { 'robots.txt': '' }, 'fichiers', /vide/);
