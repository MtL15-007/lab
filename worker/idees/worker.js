// Boîte à idées de Le Labo & Ville des Maths : Cloudflare Worker.
// Stockage : la base D1 « ville-idees », liée sous le nom DB (table idees). Aucune lecture publique :
// les idées se lisent dans Cloudflare (D1), seulement par le parent superviseur.
// Le Worker ne lit ni n'enregistre l'adresse IP, les cookies ou l'appareil : seulement la date,
// le type d'idée, le quartier/section et le texte nettoyé.
// Anti-spam sans traçage : champ pot de miel (hp) + dédoublonnage sur la dernière heure + 300/jour max.
// Fichier généré par build.js à partir de src.js et de static/ville-maths/idees-clean.js : ne pas modifier worker.js à la main.

/* Boîte à idées anonyme (Le Labo & Ville des Maths) :
   Nettoyage du texte avant envoi (le Worker Cloudflare exécute exactement le même code).
   - Retire e-mails (y compris « nom (at) site point com »), numéros de téléphone (8+ chiffres,
     latins ou arabes orientaux ٠-٩), liens web (http/https/www/discord.gg/t.me/...) et
     identifiants sociaux (@pseudo).
   - Enlève les caractères de contrôle, resserre les espaces, limite à 300 caractères.
   - Configuration unique : mettre l'URL du Worker suivie de /idee dans DEFAULT_URL (ou '' pour masquer). */
(function (root) {
  'use strict';
  const DEFAULT_URL = '';
  const MAX = 300;
  const CATS = ['idee', 'erreur', 'ennui'];
  const DISTRICTS = [
    'centre', 'jardins', 'ateliers', 'campus', 'loisirs',
    'site:accueil', 'site:mots-fleches', 'site:enigmes', 'site:physique',
    'site:dessin', 'site:echecs', 'site:gaming', 'site:labo'
  ];

  function clean(raw) {
    let t = String(raw == null ? '' : raw).normalize('NFKC');
    t = t.replace(/[\u0000-\u0008\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '');
    // E-mails, y compris écrits « nom (at) site . com » ou « nom arobase site point com »
    t = t.replace(/[^\s@()]+\s*(?:@|\(at\)|\[at\]|\bat\b|\barobase\b)\s*[^\s@]+\s*(?:\.|\(dot\)|\[dot\]|\bdot\b|\bpoint\b)\s*[a-z]{2,}\b/gi, '[…]');
    t = t.replace(/[^\s@]+@[^\s@]+/g, '[…]');
    // Liens web et invitations de messagerie / réseaux sociaux
    t = t.replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[…]');
    t = t.replace(/\b(?:discord\.gg|discord\.com\/invite|t\.me|wa\.me|youtu\.be|instagram\.com|tiktok\.com|snapchat\.com|facebook\.com|x\.com|twitter\.com)\/\S+/gi, '[…]');
    // Identifiants sociaux (@pseudo)
    t = t.replace(/(^|[\s(,;:])@[a-z0-9._-]{2,32}\b/gi, '$1[…]');
    // Numéros de téléphone : suite de chiffres avec séparateurs, au moins 8 chiffres
    t = t.replace(/(?:\+|00)?\d[\d\s.\-/()]{6,}\d/g, m => (m.replace(/\D/g, '').length >= 8 ? '[…]' : m));
    // Chiffres arabes orientaux (٠-٩ / ۰-۹) : mêmes règles
    t = t.replace(/[٠-٩۰-۹][٠-٩۰-۹\s.\-/()]{6,}[٠-٩۰-۹]/g, m => (m.replace(/[^٠-٩۰-۹]/g, '').length >= 8 ? '[…]' : m));
    t = t.replace(/\s+/g, ' ').trim();
    if (t.length > MAX) t = t.slice(0, MAX).trim();
    return t;
  }

  function record(body, now) {
    const b = body && typeof body === 'object' ? body : {};
    const cat = CATS.includes(b.cat) ? b.cat : null;
    const text = clean(b.text);
    if (!cat || text.replace(/\[…\]/g, '').trim().length < 3) return null;
    const district = DISTRICTS.includes(b.district) ? b.district : null;
    return { date: (now || new Date()).toISOString().slice(0, 16) + 'Z', cat, district, text };
  }

  function resolveUrl() {
    if (typeof location !== 'undefined' && location.search) {
      try {
        const q = new URLSearchParams(location.search).get('idees');
        if (q === 'apercu' || q === 'preview') return 'apercu';
      } catch (_) {}
    }
    return DEFAULT_URL;
  }

  const api = { clean, record, resolveUrl, DEFAULT_URL, MAX, CATS, DISTRICTS };
  root.IdeesClean = api;
})(globalThis);
const IdeesClean = globalThis.IdeesClean;

const ORIGINES = ['https://lab.laatigue.com'];
const MAX_PAR_JOUR = 300;
const DEDUP_FENETRE_MS = 3600 * 1000; // 1 heure

function json(obj, status, extra) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(extra || {}) }
  });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origine = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINES.includes(origine) ? origine : ORIGINES[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    if (url.pathname === '/idee' && req.method === 'POST') {
      if (!ORIGINES.includes(origine)) return json({ ok: false }, 403, cors);
      const brut = await req.text();
      if (brut.length > 4000) return json({ ok: false }, 413, cors);
      let corps;
      try { corps = JSON.parse(brut); } catch (e) { return json({ ok: false }, 400, cors); }
      // Pot de miel anti-bot (aucune donnée enregistrée)
      if (corps && typeof corps.hp === 'string' && corps.hp.trim().length > 0) {
        return json({ ok: true }, 200, cors);
      }
      const now = new Date();
      const rec = IdeesClean.record(corps, now);
      if (!rec) return json({ ok: false }, 400, cors);
      const jour = rec.date.slice(0, 10);
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM idees WHERE date >= ?').bind(jour).first('n');
      if (n >= MAX_PAR_JOUR) return json({ ok: false }, 429, cors);
      // Anti-doublon sans IP : ignore un texte identique déjà reçu dans la dernière heure
      const depuis = new Date(now.getTime() - DEDUP_FENETRE_MS).toISOString().slice(0, 16) + 'Z';
      const dup = await env.DB.prepare('SELECT COUNT(*) AS n FROM idees WHERE date >= ? AND texte = ?').bind(depuis, rec.text).first('n');
      if (dup > 0) return json({ ok: true }, 200, cors);
      await env.DB.prepare('INSERT INTO idees (date, cat, district, texte) VALUES (?, ?, ?, ?)').bind(rec.date, rec.cat, rec.district, rec.text).run();
      return json({ ok: true }, 200, cors);
    }

    return new Response('Not found', { status: 404 });
  }
};
