// L'aventure des deux labos : calcule l'empreinte (SHA-256) d'un code secret.
// Usage : node tools/aventure-empreinte.js "YAYA-ETOILE"
// Coller le résultat dans EMPREINTE, en haut de static/aventure-deux-labos.js.
// Le code lui-même ne s'écrit que dans YayaCode (site/js/aventure.js).
// Même nettoyage que sur le site : accents retirés, majuscules, seulement lettres et chiffres.
const crypto = require('crypto');
const code = process.argv[2];
if (!code) { console.error('Usage : node tools/aventure-empreinte.js "TON-CODE"'); process.exit(1); }
const norm = String(code).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
console.log(crypto.createHash('sha256').update(norm).digest('hex'));
