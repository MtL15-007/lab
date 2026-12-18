// Vérification des règles du moteur d'échecs (static/echecs/moteur.js) sur les positions de référence.
// Usage : node tools/echecs-perft.js   (aucune dépendance)
var E = require('../static/echecs/moteur.js');

function perft(s, d) {
  if (d === 0) return 1;
  var ms = E.legal(s);
  if (d === 1) return ms.length;
  var n = 0;
  for (var i = 0; i < ms.length; i++) n += perft(E.play(s, ms[i]), d - 1);
  return n;
}

var CASES = [
  ['départ', E.START, [20, 400, 8902, 197281]],
  ['kiwipete (roques, prises, pions)', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
  ['finale avec prise en passant', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]],
  ['promotions', 'n1n5/PPPk4/8/8/8/8/4Kppp/5N1N b - - 0 1', [24, 496, 9483]]
];

var ok = true;
CASES.forEach(function (c) {
  var s = E.parseFen(c[1]);
  var got = c[2].map(function (_, i) { return perft(s, i + 1); });
  var same = got.every(function (v, i) { return v === c[2][i]; });
  if (!same) ok = false;
  console.log((same ? 'OK  ' : 'FAUX') + ' ' + c[0] + ' : ' + got.join(', ') + ' (attendu ' + c[2].join(', ') + ')');
});

// mat de l'imbécile (fool's mate, en deux coups) : la partie doit être terminée
var s = E.parseFen(E.START);
['f2f3', 'e7e5', 'g2g4', 'd8h4'].forEach(function (mv) {
  var m = E.legal(s).filter(function (x) { return E.idxToSq(x.f) + E.idxToSq(x.t) === mv; })[0];
  if (m) s = E.play(s, m);
});
var st = E.status(s);
var mat = st.over && st.reason === 'mat' && st.result === 'b';
if (!mat) ok = false;
console.log((mat ? 'OK  ' : 'FAUX') + " mat de l'imbécile détecté : " + JSON.stringify(st));

process.exit(ok ? 0 : 1);
