// Vérification des positions « mat en un coup » de la page Atelier Échecs.
// Chaque position doit avoir exactement un coup de mat, et ce doit être celui enregistré.
// Usage : node tools/echecs-mat1.js   (aucune dépendance)
var E = require('../static/echecs/moteur.js');
var data = require('../static/echecs/mat1.js');
var PUZZLES = data.PUZZLES;

var ok = true;
PUZZLES.forEach(function (p, i) {
  var s = E.parseFen(p.fen);
  var st0 = E.status(s);
  if (st0.over) { ok = false; console.log('FAUX position ' + (i + 1) + ' : la partie est déjà finie.'); return; }
  if (s.turn !== 'w') { ok = false; console.log('FAUX position ' + (i + 1) + ' : ce n’est pas aux blancs de jouer.'); return; }
  var legal = E.legal(s);
  var mates = legal.filter(function (m) {
    var t = E.status(E.play(s, m));
    return t.over && t.reason === 'mat';
  });
  var names = mates.map(function (m) { return E.idxToSq(m.f) + E.idxToSq(m.t); });
  var good = mates.length === 1 && names[0] === p.sol;
  if (!good) ok = false;
  console.log((good ? 'OK  ' : 'FAUX') + ' position ' + (i + 1) + ' : ' + legal.length + ' coups légaux, mat(s) ' + JSON.stringify(names) + ' (enregistré ' + p.sol + ')');
});

console.log(ok ? 'Toutes les positions ont un seul mat, celui qui est enregistré.' : 'Au moins une position est fausse.');
process.exit(ok ? 0 : 1);
