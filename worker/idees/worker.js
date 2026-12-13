// Boîte à idées de la Ville des Maths : Cloudflare Worker.
// Stockage : un espace KV lié sous le nom IDEES. Lecture protégée par le secret CLE_LECTURE.
// Le Worker ne lit ni n'enregistre l'adresse IP, les cookies ou l'appareil : seulement la date,
// le type d'idée, le quartier et le texte nettoyé.
// Fichier généré par build.js à partir de src.js et de static/ville-maths/idees-clean.js : ne pas modifier worker.js à la main.

/* Boîte à idées : nettoyage du texte avant envoi (le serveur refait exactement le même).
   - coupe les adresses e-mail et les numéros de téléphone (8 chiffres ou plus) ;
   - enlève les caractères de contrôle, resserre les espaces ;
   - limite à 300 caractères. */
(function (root) {
  const MAX = 300;
  const CATS = ['idee', 'erreur', 'ennui'];
  const DISTRICTS = ['centre', 'jardins', 'ateliers', 'campus', 'loisirs'];
  function clean(raw) {
    let t = String(raw == null ? '' : raw).normalize('NFKC');
    t = t.replace(/[\u0000-\u0008\u000B-\u001F\u007F​-‏‪-‮⁠-⁯﻿]/g, '');
    // e-mails, y compris écrits « nom (at) site . com » ou « nom arobase site point com »
    t = t.replace(/[^\s@()]+\s*(?:@|\(at\)|\[at\]|\bat\b|\barobase\b)\s*[^\s@]+\s*(?:\.|\(dot\)|\[dot\]|\bdot\b|\bpoint\b)\s*[a-z]{2,}\b/gi, '[…]');
    t = t.replace(/[^\s@]+@[^\s@]+/g, '[…]');
    // numéros : suite de chiffres avec espaces, points, tirets ou parenthèses, au moins 8 chiffres
    t = t.replace(/(?:\+|00)?\d[\d\s.\-/()]{6,}\d/g, m => (m.replace(/\D/g, '').length >= 8 ? '[…]' : m));
    // chiffres arabes orientaux (٠-٩) : mêmes règles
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
  const api = { clean, record, MAX, CATS, DISTRICTS };
  root.IdeesClean = api;
})(globalThis);
const IdeesClean = globalThis.IdeesClean;

const ORIGINES = ['https://lab.laatigue.com'];
const MAX_PAR_JOUR = 300;

function json(obj, status, extra) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(extra || {}) } });
}
function egal(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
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
      const rec = IdeesClean.record(corps);
      if (!rec) return json({ ok: false }, 400, cors);
      const cleJour = 'n:' + rec.date.slice(0, 10);
      const n = Number(await env.IDEES.get(cleJour)) || 0;
      if (n >= MAX_PAR_JOUR) return json({ ok: false }, 429, cors);
      await env.IDEES.put(cleJour, String(n + 1), { expirationTtl: 172800 });
      await env.IDEES.put('i:' + rec.date + ':' + crypto.randomUUID().slice(0, 8), JSON.stringify(rec));
      return json({ ok: true }, 200, cors);
    }

    if (url.pathname === '/idees' && req.method === 'GET') {
      const jeton = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
      if (!env.CLE_LECTURE || !egal(jeton, env.CLE_LECTURE)) return json({ ok: false }, 401);
      const depuis = url.searchParams.get('depuis') || '';
      const out = [];
      let cursor;
      do {
        const page = await env.IDEES.list({ prefix: 'i:', cursor });
        for (const k of page.keys) {
          if (depuis && k.name.slice(2) < depuis) continue;
          const v = await env.IDEES.get(k.name);
          if (v) out.push(JSON.parse(v));
        }
        cursor = page.list_complete ? null : page.cursor;
      } while (cursor);
      out.sort((a, b) => (a.date < b.date ? -1 : 1));
      return json({ ok: true, idees: out }, 200);
    }

    return new Response('Not found', { status: 404 });
  }
};
