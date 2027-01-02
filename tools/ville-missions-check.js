/* Vérification des missions de Ville des Maths 3D.
   Usage : node tools/ville-missions-check.js   (aucune dépendance)
   Contrôle que static/ville-maths/ville-missions.js contient les 62 missions,
   sans doublon d'identifiant, avec tous les champs remplis en français et en
   anglais, et que chaque mission trouve bien son générateur de question. */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', 'static', 'ville-maths');

let fails = 0;
const ok = (name, cond, extra) => {
  if (cond) { console.log('OK   ' + name); return; }
  fails++; console.log('FAUX ' + name + (extra === undefined ? '' : ' -> ' + JSON.stringify(extra)));
};

// 1. le fichier de données
global.window = {};
require(path.join(ROOT, 'ville-missions.js'));
const M = global.window.VILLE_MISSIONS;
ok('ville-missions.js charge un tableau', Array.isArray(M), typeof M);
if (!Array.isArray(M)) process.exit(1);
ok('62 missions', M.length === 62, M.length);

// 2. identifiants uniques et bien formés
const ids = M.map(m => m.id);
ok('identifiants uniques', new Set(ids).size === ids.length,
   ids.filter((x, i) => ids.indexOf(x) !== i));
ok('identifiants non vides', ids.every(x => typeof x === 'string' && /^[a-z][a-z0-9]*$/.test(x)),
   ids.filter(x => !/^[a-z][a-z0-9]*$/.test(x)));

// 3. champs obligatoires
const DEPTS = ['maths', 'physique', 'chimie'];
const missing = [];
for (const m of M) {
  for (const k of ['dept', 'level', 'place', 'dest', 'icon']) {
    if (m[k] === undefined || m[k] === null || m[k] === '') missing.push(m.id + '.' + k);
  }
  if (!DEPTS.includes(m.dept)) missing.push(m.id + '.dept=' + m.dept);
  if (!Number.isInteger(m.level) || m.level < 1 || m.level > 5) missing.push(m.id + '.level=' + m.level);
  for (const k of ['title', 'topic', 'intro']) {
    if (!m[k] || typeof m[k] !== 'object') { missing.push(m.id + '.' + k); continue; }
    for (const lang of ['fr', 'en']) {
      if (typeof m[k][lang] !== 'string' || !m[k][lang].trim()) missing.push(m.id + '.' + k + '.' + lang);
    }
  }
}
ok('tous les champs remplis (fr et en)', missing.length === 0, missing);

// 4. chaque mission trouve son générateur de question
global.window = {};
const H = {};
require(path.join(ROOT, 'sciences-data.js'));
require(path.join(ROOT, 'paliers-data.js'));
const sci = global.window.createSciencesMissions(H) || {};
const lyc = global.window.createLyceeMissions(H) || {};
const gens = new Set();
for (const list of [sci.PHYSICS, sci.CHEMISTRY, lyc.EXTRA_MISSIONS]) {
  for (const m of list || []) if (m && m.gen) gens.add(m.id);
}
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
// Quartier Néon : ses générateurs vivent dans ville-neon.js (même forme, espaces tolérés).
const neon = fs.existsSync(path.join(ROOT, 'ville-neon.js')) ? fs.readFileSync(path.join(ROOT, 'ville-neon.js'), 'utf8') : '';
for (const m of neon.matchAll(/\{\s*id:\s*'([a-z][a-z0-9]*)',\s*gen\(\)\s*\{/g)) gens.add(m[1]);
for (const m of page.matchAll(/\{id:'([a-z][a-z0-9]*)',gen\(\)\{/g)) gens.add(m[1]);
const noGen = ids.filter(id => !gens.has(id));
const orphanGen = [...gens].filter(id => !ids.includes(id));
ok('chaque mission a son générateur', noGen.length === 0, noGen);
ok('aucun générateur orphelin', orphanGen.length === 0, orphanGen);

// 5. répartition : chaque département a des missions à chaque palier
const grid = {};
for (const m of M) grid[m.dept + ' ' + m.level] = (grid[m.dept + ' ' + m.level] || 0) + 1;
const holes = [];
for (const d of DEPTS) for (let l = 1; l <= 5; l++) if (!grid[d + ' ' + l]) holes.push(d + ' ' + l);
ok('aucun palier vide', holes.length === 0, holes);
console.log('\nRépartition :');
for (const d of DEPTS) console.log('  ' + d.padEnd(9) + [1, 2, 3, 4, 5].map(l => (grid[d + ' ' + l] || 0)).join(' · '));

console.log('\n' + (fails ? fails + ' ÉCHEC(S)' : 'Tout est bon : 62 missions, données complètes.'));
process.exit(fails ? 1 : 0);
