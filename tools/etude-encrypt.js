#!/usr/bin/env node
// Chiffre l'espace d'étude (contenu + jeux) pour un site statique public.
// Usage : ETUDE_CODES="CODE1,CODE2" node tools/etude-encrypt.js <dossier-source> <fichier-sortie>
//   <dossier-source> contient content.json et games/*.html (À GARDER HORS DU DÉPÔT : il est en clair).
//   <fichier-sortie> = static/etude/data.enc.json (lab) ou site/etude/data.enc.json (yayacode).
// Les codes ne sont jamais écrits sur le disque ni affichés. Génère un code : node tools/etude-encrypt.js --gen
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ITER = 600000;              // PBKDF2-SHA256 (même valeur côté navigateur, lue dans le fichier)
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
if (process.argv[2] === '--gen') {
  let out = ''; while (out.length < 20) { const b = crypto.randomBytes(1)[0]; if (b < 224) out += ALPHA[b % 32]; }
  console.log(out.match(/.{5}/g).join('-')); process.exit(0);   // 20 caractères ≈ 100 bits
}
const [src, dest] = process.argv.slice(2);
if (!src || !dest) { console.error('Usage : ETUDE_CODES="CODE1,CODE2" node tools/etude-encrypt.js <source> <sortie>'); process.exit(1); }
const codes = (process.env.ETUDE_CODES || '').split(',').map(norm).filter(Boolean);
if (!codes.length) { console.error('Aucun code : définis ETUDE_CODES.'); process.exit(1); }
if (codes.some(c => c.length < 16) && !process.env.ETUDE_ALLOW_SHORT) { console.error('Code trop court (16 caractères minimum). Utilise --gen.'); process.exit(1); }
const content = JSON.parse(fs.readFileSync(path.join(src, 'content.json'), 'utf8'));
const games = {};
for (const g of content.games || []) games[g.id] = fs.readFileSync(path.join(src, 'games', g.file), 'utf8');
const plain = Buffer.from(JSON.stringify({ content, games }), 'utf8');
const ck = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', ck, iv);
const ct = Buffer.concat([c.update(plain), c.final(), c.getAuthTag()]);   // WebCrypto attend le tag à la fin
const slots = codes.map(code => {
  const salt = crypto.randomBytes(16), siv = crypto.randomBytes(12);
  const kek = crypto.pbkdf2Sync(code, salt, ITER, 32, 'sha256');
  const w = crypto.createCipheriv('aes-256-gcm', kek, siv);
  const wk = Buffer.concat([w.update(ck), w.final(), w.getAuthTag()]);
  return { salt: salt.toString('base64'), iv: siv.toString('base64'), wk: wk.toString('base64') };
});
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify({ v: 1, iter: ITER, slots, iv: iv.toString('base64'), ct: ct.toString('base64') }));
console.log('OK : ' + codes.length + ' code(s), ' + Object.keys(games).length + ' jeu(x), ' + Math.round(ct.length / 1024) + ' Ko chiffrés -> ' + dest);
