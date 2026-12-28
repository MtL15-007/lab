#!/usr/bin/env node
/* Contrôles du site publié, sans dépendance et sans réseau. Ce script lit les fichiers, il n'en modifie aucun.
   Copie identique dans les deux dépôts (Le Labo et YayaCode) : une correction faite ici se fait aussi là-bas.

   Usage : node tools/check-site.js <config.json> [dossier]

   ERREUR (le contrôle échoue) : lien interne cassé, sitemap ou robots.txt invalide, canonical absent ou faux,
   titre absent ou en double, hreflang faux, fichier requis absent.
   AVERTISSEMENT (le contrôle passe) : ancre introuvable, page indexable absente du sitemap,
   lien ou adresse officielle qui passe par une redirection. */
'use strict';
const fs = require('fs');
const path = require('path');

const LANG = /^(x-default|[a-z]{2,3}(-[A-Z][a-z]{3})?(-([A-Z]{2}|\d{3}))?)$/;

function decode(s) {
  return s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&nbsp;/g, '\u00a0').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

// Attributs d'une balise, sans confondre « href » et « data-href »
function attrs(tag) {
  const out = {};
  const re = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  const body = tag.replace(/^<\/?[a-z0-9-]+/i, '').replace(/>$/, '');
  for (let m; (m = re.exec(body));) {
    const k = m[1].toLowerCase();
    if (!(k in out)) out[k] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return out;
}

function parse(html) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1</script>')
    .replace(/<template\b[\s\S]*?<\/template>/gi, '');
  const css = [...clean.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
  const doc = clean.replace(/(<style\b[^>]*>)[\s\S]*?<\/style>/gi, '$1</style>');
  const p = { refs: [], ids: new Set(), canonicals: [], hreflang: [], noindex: false, base: null, title: null };
  const add = u => { if (u !== undefined) p.refs.push(u.trim()); };
  const head = doc.split(/<body\b/i)[0];
  const t = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(head);
  if (t) p.title = decode(t[1]).replace(/\s+/g, ' ').trim();
  for (const [tag, name] of doc.matchAll(/<([a-z][a-z0-9-]*)\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi)) {
    const n = name.toLowerCase(), a = attrs(tag);
    if (a.id) p.ids.add(a.id);
    if (n === 'a' && a.name) p.ids.add(a.name);
    if (n === 'base' && a.href) p.base = a.href;
    if (n === 'meta' && /^(robots|googlebot)$/i.test(a.name || '') && /\b(noindex|none)\b/i.test(a.content || '')) p.noindex = true;
    if (n === 'link') {
      const rel = (a.rel || '').toLowerCase().split(/\s+/);
      if (rel.includes('canonical')) { p.canonicals.push(a.href || ''); continue; }
      if (rel.includes('alternate') && a.hreflang !== undefined) { p.hreflang.push({ lang: a.hreflang, href: a.href || '' }); continue; }
      if (rel.includes('preconnect') || rel.includes('dns-prefetch')) continue;
    }
    if (['a', 'area', 'link', 'image', 'use'].includes(n)) { if (a.href !== undefined) add(a.href); else add(a['xlink:href']); }
    if (['img', 'script', 'iframe', 'source', 'video', 'audio', 'track', 'embed', 'input'].includes(n)) add(a.src);
    if (n === 'video') add(a.poster);
    if (n === 'object') add(a.data);
    if (a.srcset) for (const s of a.srcset.split(/,\s+/)) add(s.trim().split(/\s+/)[0]);
    if (a.style) p.refs.push(...cssRefs(a.style));
  }
  p.refs.push(...cssRefs(css));
  return p;
}

function cssRefs(css) {
  const c = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...c.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^"')\s]+))\s*\)/gi)].map(m => (m[1] ?? m[2] ?? m[3]).trim());
}

function walk(dir, rel = '') {
  return fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).flatMap(e => {
    const r = rel ? rel + '/' + e.name : e.name;
    return e.isDirectory() ? walk(dir, r) : [r];
  });
}

function check(dir, cfg) {
  const errors = [], warnings = [];
  const err = (rule, file, msg) => errors.push({ rule, file, msg });
  const warn = (rule, file, msg) => warnings.push({ rule, file, msg });
  const site = cfg.site.replace(/\/?$/, '/');
  const origin = new URL(site).origin;
  const files = new Set(walk(dir));
  const read = f => fs.readFileSync(path.join(dir, f), 'utf8');

  // Même règle que Cloudflare Pages : /x → x, x.html ou x/index.html ; /x/ → x/index.html
  const resolve = pathname => {
    let p;
    try { p = decodeURIComponent(pathname).replace(/^\/+/, ''); } catch { return null; }
    const tries = p === '' || p.endsWith('/') ? [p + 'index.html'] : [p, p + '.html', p + '/index.html'];
    return tries.find(f => files.has(f)) || null;
  };
  // Redirections de _redirects : « /ancienne /nouvelle 301 », avec * en fin d'adresse
  const redirects = files.has('_redirects') ? read('_redirects').split(/\r?\n/).map(l => l.trim())
    .filter(l => l && !l.startsWith('#')).map(l => l.split(/\s+/)).filter(a => a.length > 1) : [];
  const redirect = pathname => redirects.find(([from]) => from.endsWith('*') ? pathname.startsWith(from.slice(0, -1)) : from === pathname);
  for (const [from, to] of redirects) {
    if (to.includes(':splat') || /:\w/.test(to.replace(/^https?:/, ''))) continue;
    let u; try { u = new URL(to, site); } catch { err('liens', '_redirects', `adresse invalide : ${to}`); continue; }
    if (u.origin === origin && !resolve(u.pathname)) err('liens', '_redirects', `${from} mène à une page absente : ${to}`);
  }
  const target = url => { // fichier visé par une adresse absolue du site, sinon null
    let u; try { u = new URL(url); } catch { return null; }
    return u.origin === origin ? resolve(u.pathname) : null;
  };

  // Ancres qu'un script crée après le chargement : la page ne les a pas dans son HTML,
  // mais le script ouvre bien la bonne chose. On ne les ignore que si elles sont
  // nommées une par une dans la configuration (anchorsJs), jamais en bloc.
  const jsAnchors = new Set((cfg.anchorsJs || []).map(a => String(a).trim().replace(/^\/+/, '')));
  const isJsAnchor = (file, id) => {
    const base = file.replace(/\.html$/i, '');
    const short = base.replace(/(^|\/)index$/i, '$1');
    const name = base.split('/').pop();
    const dir = base.replace(/\/index$/i, '');
    return [file, base, short, dir, name].some(k => jsAnchors.has(k + '#' + id));
  };

  const pages = new Map();
  for (const f of files) if (/\.html$/i.test(f)) pages.set(f, parse(read(f)));
  const indexable = [...pages].filter(([f, p]) => !p.noindex && f !== '404.html');

  // 1. Fichiers requis
  for (const f of cfg.required || []) {
    if (!files.has(f)) err('fichiers', f, 'fichier requis absent');
    else if (fs.statSync(path.join(dir, f)).size === 0) err('fichiers', f, 'fichier requis vide');
  }
  if (files.has('CNAME') && read('CNAME').trim() !== new URL(site).host) err('fichiers', 'CNAME', `contient « ${read('CNAME').trim()} » au lieu de « ${new URL(site).host} »`);

  // 2. Liens internes : pages, feuilles de style et manifeste
  const link = (from, ref, baseHref) => {
    if (!ref || /^(data|mailto|tel|javascript|blob|about|sms|whatsapp):/i.test(ref)) return;
    let u;
    try { u = new URL(ref, new URL(baseHref || '', site + from.split('/').map(encodeURIComponent).join('/'))); } catch { return err('liens', from, `adresse invalide : ${ref}`); }
    if (u.origin !== origin) return;
    const hit = resolve(u.pathname);
    if (!hit && redirect(u.pathname)) return warn('liens', from, `passe par une redirection : ${ref}`);
    if (!hit) return err('liens', from, `lien cassé : ${ref}`);
    if (u.hash.length > 1 && pages.has(hit)) {
      let id; try { id = decodeURIComponent(u.hash.slice(1)); } catch { id = u.hash.slice(1); }
      // Une ancre peut être créée par un script : simple avertissement
      if (id !== 'top' && !pages.get(hit).ids.has(id) && !isJsAnchor(hit, id)) warn('liens', from, `ancre introuvable dans ${hit} : ${ref}`);
    }
  };
  for (const [f, p] of pages) for (const r of new Set(p.refs)) link(f, r, p.base);
  for (const f of files) {
    if (/\.css$/i.test(f)) for (const r of new Set(cssRefs(read(f)))) link(f, r);
    if (/\.webmanifest$/i.test(f)) {
      let m; try { m = JSON.parse(read(f)); } catch (e) { err('fichiers', f, 'JSON invalide : ' + e.message); continue; }
      for (const r of [m.start_url, ...(m.icons || []).map(i => i.src), ...(m.shortcuts || []).map(s => s.url)]) if (r) link(f, r);
    }
  }

  // 3. Canonical
  for (const [f, p] of indexable) {
    if (p.canonicals.length === 0) { err('canonical', f, 'canonical absent'); continue; }
    if (p.canonicals.length > 1) { err('canonical', f, `${p.canonicals.length} canonicals au lieu d'un seul`); continue; }
    const c = p.canonicals[0];
    if (!c.startsWith(site)) err('canonical', f, `doit commencer par ${site} : ${c || '(vide)'}`);
    else if (!target(c)) err('canonical', f, `vise une page absente : ${c}`);
    else if (/\.html$/.test(new URL(c).pathname)) warn('canonical', f, `adresse redirigée, à écrire sans .html : ${c}`);
    else if (target(c) !== f) warn('canonical', f, `désigne une autre page : ${c}`);
  }

  // 4. Titres
  const titles = new Map();
  for (const [f, p] of indexable) {
    if (!p.title) { err('titres', f, 'titre absent ou vide'); continue; }
    if (p.canonicals.length === 1 && target(p.canonicals[0]) && target(p.canonicals[0]) !== f) continue; // copie assumée
    const k = p.title.normalize('NFC').toLocaleLowerCase('fr');
    titles.set(k, [...(titles.get(k) || []), f]);
  }
  for (const list of titles.values()) if (list.length > 1) err('titres', list[0], `titre en double « ${pages.get(list[0]).title} » : ${list.join(', ')}`);

  // 5. hreflang, dès qu'une page en déclare
  for (const [f, p] of pages) {
    if (!p.hreflang.length) continue;
    if (p.noindex) err('hreflang', f, 'hreflang sur une page noindex');
    const seen = new Set();
    let self = false;
    for (const { lang, href } of p.hreflang) {
      if (!LANG.test(lang)) err('hreflang', f, `code de langue invalide : « ${lang} »`);
      if (seen.has(lang)) err('hreflang', f, `langue déclarée deux fois : ${lang}`);
      seen.add(lang);
      if (!href.startsWith(site)) { err('hreflang', f, `adresse complète attendue (${site}…) : ${href || '(vide)'}`); continue; }
      const t = target(href);
      if (!t || !pages.has(t)) { err('hreflang', f, `${lang} vise une page absente : ${href}`); continue; }
      if (t === f) { if (lang !== 'x-default') self = true; continue; }
      const back = pages.get(t);
      if (back.noindex) err('hreflang', f, `${lang} vise une page noindex : ${href}`);
      if (!back.hreflang.some(h => target(h.href) === f)) err('hreflang', f, `pas de lien retour depuis ${t}`);
    }
    if (!self) err('hreflang', f, 'la page ne se cite pas elle-même');
    if (!seen.has('x-default')) warn('hreflang', f, 'x-default absent');
    if (p.canonicals.length === 1 && target(p.canonicals[0]) !== f) err('hreflang', f, 'le canonical désigne une autre page : hreflang serait ignoré');
  }

  // 6. sitemap.xml et robots.txt
  if (files.has('sitemap.xml')) {
    const xml = read('sitemap.xml').replace(/<!--[\s\S]*?-->/g, '');
    const S = (m, r = err) => r('sitemap', 'sitemap.xml', m);
    const stack = [];
    let ok = /^\s*(<\?xml[^>]*\?>\s*)?<urlset\b[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/.test(xml);
    for (const [, close, name, self] of xml.matchAll(/<(\/?)([a-z][\w:.-]*)[^>]*?(\/?)>/gi)) {
      if (self) continue;
      if (!close) stack.push(name); else if (stack.pop() !== name) { ok = false; break; }
    }
    if (!ok || stack.length || /&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i.test(xml)) S('XML mal formé, ou <urlset> sans le bon xmlns');
    const listed = new Set(), blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1]);
    if (!blocks.length) S('aucune adresse');
    for (const b of blocks) {
      const locs = [...b.matchAll(/<loc>([\s\S]*?)<\/loc>/g)];
      if (locs.length !== 1) { S(`une entrée <url> contient ${locs.length} <loc>`); continue; }
      const loc = decode(locs[0][1].trim());
      const d = /<lastmod>([\s\S]*?)<\/lastmod>/.exec(b);
      if (d && (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/.test(d[1].trim()) || isNaN(Date.parse(d[1].trim())))) S(`lastmod invalide (${d[1].trim()}) : ${loc}`);
      if (!loc.startsWith(site)) { S(`adresse hors du site : ${loc}`); continue; }
      const t = target(loc);
      if (!t) { S(`page absente : ${loc}`); continue; }
      if (/\.html$/.test(new URL(loc).pathname)) S(`adresse redirigée, à écrire sans .html : ${loc}`, warn);
      if (listed.has(t)) S(`page listée deux fois : ${loc}`);
      listed.add(t);
      const p = pages.get(t);
      if (!p) continue;
      if (p.noindex) S(`page noindex listée : ${loc}`);
      if (p.canonicals.length === 1 && p.canonicals[0] !== loc) S(`différent du canonical de la page (${p.canonicals[0]}) : ${loc}`);
    }
    for (const [f, p] of indexable) if (!listed.has(f) && !(p.canonicals.length === 1 && target(p.canonicals[0]) !== f)) S(`page indexable non listée : ${f}`, warn);
  }
  if (files.has('robots.txt') && !read('robots.txt').split(/\r?\n/).some(l => l.trim().toLowerCase() === ('sitemap: ' + site + 'sitemap.xml').toLowerCase())) err('sitemap', 'robots.txt', `ligne attendue : Sitemap: ${site}sitemap.xml`);

  return { errors, warnings, pages: pages.size, indexable: indexable.length };
}

module.exports = { check };

if (require.main === module) {
  const cfgPath = process.argv[2];
  if (!cfgPath) { console.error('Usage : node tools/check-site.js <config.json> [dossier]'); process.exit(2); }
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const dir = process.argv[3] || cfg.dir;
  const r = check(dir, cfg);
  const rules = [['liens', 'Liens internes'], ['sitemap', 'Sitemap et robots.txt'], ['canonical', 'Canonical'], ['titres', 'Titres'], ['hreflang', 'hreflang'], ['fichiers', 'Fichiers requis']];
  const n = (list, k) => list.filter(x => x.rule === k).length;
  console.log(`${r.pages} pages lues, dont ${r.indexable} indexables (${dir})\n`);
  for (const [k, label] of rules) console.log(`${n(r.errors, k) ? 'ÉCHEC' : 'OK   '}  ${label} : ${n(r.errors, k)} erreur(s), ${n(r.warnings, k)} avertissement(s)`);
  const line = x => `[${x.rule}] ${x.file} : ${x.msg}`;
  if (r.errors.length) console.log('\nErreurs :\n' + r.errors.map(x => '  ' + line(x)).join('\n'));
  if (r.warnings.length) console.log('\nAvertissements :\n' + r.warnings.map(x => '  ' + line(x)).join('\n'));
  if (process.env.GITHUB_ACTIONS) {
    const esc = s => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
    for (const x of r.errors) console.log('::error::' + esc(line(x)));
    for (const x of r.warnings) console.log('::warning::' + esc(line(x)));
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    const cell = s => s.replace(/[|<>`]/g, c => ({ '|': '\\|', '<': '&lt;', '>': '&gt;', '`': "'" }[c]));
    const rows = [...r.errors.map(x => ['Erreur', x]), ...r.warnings.map(x => ['Avertissement', x])];
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Contrôles du site\n\n| Contrôle | Erreurs | Avertissements |\n|---|---|---|\n${rules.map(([k, l]) => `| ${l} | ${n(r.errors, k)} | ${n(r.warnings, k)} |`).join('\n')}\n\n${rows.length ? '| | Fichier | Détail |\n|---|---|---|\n' + rows.map(([t, x]) => `| ${t} | ${cell(x.file)} | ${cell(x.msg)} |`).join('\n') : 'Rien à signaler.'}\n`);
  }
  process.exit(r.errors.length ? 1 : 0);
}
