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
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.IdeesClean = api;
})(typeof self !== 'undefined' ? self : this);
