// Boîte à idées de Le Labo & Ville des Maths : Cloudflare Worker.
// Stockage : la base D1 « ville-idees », liée sous le nom DB (table idees). Aucune lecture publique :
// les idées se lisent dans Cloudflare (D1), seulement par le parent superviseur.
// Le Worker ne lit ni n'enregistre l'adresse IP, les cookies ou l'appareil : seulement la date,
// le type d'idée, le quartier/section et le texte nettoyé.
// Anti-spam sans traçage : champ pot de miel (hp) + dédoublonnage sur la dernière heure + 300/jour max.
// Fichier généré par build.js à partir de src.js et de static/ville-maths/idees-clean.js : ne pas modifier worker.js à la main.

/*__CLEAN__*/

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
