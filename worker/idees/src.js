// Boîte à idées de la Ville des Maths : Cloudflare Worker.
// Stockage : un espace KV lié sous le nom IDEES. Lecture protégée par le secret CLE_LECTURE.
// Le Worker ne lit ni n'enregistre l'adresse IP, les cookies ou l'appareil : seulement la date,
// le type d'idée, le quartier et le texte nettoyé.
// Fichier généré par build.js à partir de src.js et de static/ville-maths/idees-clean.js : ne pas modifier worker.js à la main.

/*__CLEAN__*/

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
