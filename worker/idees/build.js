// Construit worker.js : src.js + le nettoyeur partagé avec le site et le jeu (même code des deux côtés).
const fs = require('fs'), path = require('path');
const clean = fs.readFileSync(path.join(__dirname, '../../static/ville-maths/idees-clean.js'), 'utf8')
  .replace("(typeof self !== 'undefined' ? self : this)", '(globalThis)')
  .replace("if (typeof module !== 'undefined' && module.exports) module.exports = api;\n  else root.IdeesClean = api;", 'root.IdeesClean = api;');
const out = fs.readFileSync(path.join(__dirname, 'src.js'), 'utf8').replace('/*__CLEAN__*/', clean.trim() + '\nconst IdeesClean = globalThis.IdeesClean;');
fs.writeFileSync(path.join(__dirname, 'worker.js'), out);
console.log('worker.js', out.length);
