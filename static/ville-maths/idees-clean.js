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
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.IdeesClean = api;
})(typeof self !== 'undefined' ? self : this);
