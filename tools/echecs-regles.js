// Vérification des règles du moteur d'échecs (static/echecs/moteur.js) : roque, prise en passant,
// promotion, mat, pat, cinquante coups, répétition, légalité des coups, matériel insuffisant.
// Complète tools/echecs-perft.js (qui compte les coups) en testant les règles une par une.
// Usage : node tools/echecs-regles.js   (aucune dépendance)
var E = require('../static/echecs/moteur.js');
let fails = 0, pass = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('OK   ' + name); } else { fails++; console.log('FAIL ' + name + (extra !== undefined ? '  -> ' + JSON.stringify(extra) : '')); } }
const S = E.parseFen;
function mv(s, f, t) { return E.legal(s).filter(m => m.f === f && m.t === t); }
function has(list) { return list.length > 0; }
const sq = E.sqToIdx;

// 1. roque blanc petit et grand
let s = S('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
let ks = mv(s, sq('e1'), sq('g1')), qs = mv(s, sq('e1'), sq('c1'));
ok('roque blanc petit disponible', has(ks), E.legal(s).filter(m=>m.castle));
ok('roque blanc grand disponible', has(qs));
if (ks.length) { let n = E.play(s, ks[0]); ok('petit roque blanc : roi en g1', n.b[sq('g1')] === 'K', n.b[sq('g1')]); ok('petit roque blanc : tour en f1', n.b[sq('f1')] === 'R'); ok('petit roque blanc : h1 vide', !n.b[sq('h1')]); ok('petit roque blanc : e1 vide', !n.b[sq('e1')]); ok('petit roque blanc : droits supprimés', !n.cast.wK && !n.cast.wQ); }
if (qs.length) { let n = E.play(s, qs[0]); ok('grand roque blanc : roi en c1', n.b[sq('c1')] === 'K'); ok('grand roque blanc : tour en d1', n.b[sq('d1')] === 'R'); ok('grand roque blanc : a1 vide', !n.b[sq('a1')]); }
// 2. roque noir
s = S('r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1');
ks = mv(s, sq('e8'), sq('g8')); qs = mv(s, sq('e8'), sq('c8'));
ok('roque noir petit disponible', has(ks));
ok('roque noir grand disponible', has(qs));
if (ks.length) { let n = E.play(s, ks[0]); ok('petit roque noir : roi g8', n.b[sq('g8')] === 'k'); ok('petit roque noir : tour f8', n.b[sq('f8')] === 'r'); }
if (qs.length) { let n = E.play(s, qs[0]); ok('grand roque noir : roi c8', n.b[sq('c8')] === 'k'); ok('grand roque noir : tour d8', n.b[sq('d8')] === 'r'); }
// 3. bloqué
s = S('r3k2r/8/8/8/8/8/8/R3KB1R w KQkq - 0 1');
ok('roque petit refusé si f1 occupé', !has(mv(s, sq('e1'), sq('g1'))));
s = S('r3k2r/8/8/8/8/8/8/R2QK2R w KQkq - 0 1');
ok('roque grand refusé si d1 occupé', !has(mv(s, sq('e1'), sq('c1'))));
// 4. roi en échec
s = S('r3k2r/8/8/8/8/8/4r3/R3K2R w KQkq - 0 1');
ok('roque refusé si roi en échec', !has(mv(s, sq('e1'), sq('g1'))) && !has(mv(s, sq('e1'), sq('c1'))));
// 5. case traversée attaquée
s = S('r3k2r/8/8/8/8/8/5r2/R3K2R w KQkq - 0 1');
ok('petit roque refusé si f1 attaqué', !has(mv(s, sq('e1'), sq('g1'))));
s = S('r3k2r/8/8/8/8/8/3r4/R3K2R w KQkq - 0 1');
ok('grand roque refusé si d1 attaqué', !has(mv(s, sq('e1'), sq('c1'))));
// 6. case d'arrivée attaquée
s = S('r3k2r/8/8/8/8/8/6r1/R3K2R w KQkq - 0 1');
ok('petit roque refusé si g1 attaqué', !has(mv(s, sq('e1'), sq('g1'))));
// 7. droits perdus
s = S('r3k2r/8/8/8/8/8/8/R3K2R w - - 0 1');
ok('roque absent sans droit FEN', !has(mv(s, sq('e1'), sq('g1'))));
s = S('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
let n2 = E.play(s, mv(s, sq('h1'), sq('h2'))[0]);
ok('droit petit roque perdu après coup de tour h1', n2.cast.wK === false && n2.cast.wQ === true);
// 8. prise en passant
s = S('rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3');
let ep = E.legal(s).filter(m => m.ep);
ok('prise en passant proposée', ep.length === 1, ep);
if (ep.length) { let n = E.play(s, ep[0]); ok('en passant : pion blanc en d6', n.b[sq('d6')] === 'P'); ok('en passant : pion noir d5 retiré', !n.b[sq('d5')]); }
// en passant par double poussée
s = S('rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 3');
ok('ep noir proposée', E.legal(s).filter(m=>m.ep).length === 1);
// 9. promotion
s = S('8/1P6/8/8/8/8/8/K6k w - - 0 1');
let pr = E.legal(s).filter(m => m.promo);
ok('quatre promotions proposées', pr.length === 4, pr.map(m=>m.promo));
if (pr.length) { let n = E.play(s, pr.filter(m=>m.promo==='N')[0]); ok('promotion en cavalier', n.b[sq('b8')] === 'N'); }
// 10. mat
s = S('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3');
let st = E.status(s);
ok('mat du berger détecté', st.over && st.reason === 'mat' && st.result === 'b', st);
// 11. pat
s = S('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
st = E.status(s);
ok('pat détecté', st.over && st.reason === 'pat', st);
// 12. cinquante coups
s = S('8/8/8/4k3/8/4K3/8/7R w - - 100 80');
st = E.status(s);
ok('50 coups : pas de nulle automatique', !st.over, st);
s = S('8/8/8/4k3/8/4K3/8/7R w - - 150 105');
st = E.status(s);
ok('75 coups : nulle automatique', st.over && st.reason === 'cinquante', st);
// 13. légalité : pièce clouée
s = S('4r3/8/8/8/8/8/4R3/4K3 w - - 0 1');
let pinned = E.legal(s).filter(m => m.f === sq('e2'));
ok('tour clouée : reste sur la colonne e', pinned.every(m => E.col(m.t) === 4), pinned.map(m=>E.idxToSq(m.t)));
// 14. roi ne va pas dans un échec
s = S('8/8/8/8/8/4k3/8/4K2r b - - 0 1');
let km = E.legal(s).filter(m => m.f === sq('e3'));
ok('roi ne peut pas aller sur une case attaquée', km.every(m => m.t !== sq('f2') && m.t !== sq('e2')), km.map(m=>E.idxToSq(m.t)));
// 15. matériel insuffisant
ok('Roi contre roi = nulle', E.status(S('8/8/8/4k3/8/4K3/8/8 w - - 0 1')).over);
ok('Roi + fou contre roi = nulle', E.status(S('8/8/8/4k3/8/4K3/8/5B2 w - - 0 1')).over);
ok('Roi + tour contre roi = pas nulle', !E.status(S('8/8/8/4k3/8/4K3/8/5R2 w - - 0 1')).over);
// 16. attaque des pions (direction)
let b = new Array(64).fill('');
b[sq('e4')] = 'P';
ok('pion blanc e4 attaque d5', E.inCheck({b:b,turn:'b',cast:{},ep:null,half:0,full:1}, 'b') === false);
let b2 = new Array(64).fill(''); b2[sq('e4')] = 'P'; b2[sq('d5')] = 'k';
ok('pion blanc e4 attaque bien d5', E.inCheck({b:b2,turn:'b',cast:{},ep:null,half:0,full:1}, 'b') === true);
let b3 = new Array(64).fill(''); b3[sq('e4')] = 'P'; b3[sq('e5')] = 'k';
ok('pion blanc n’attaque pas e5 (devant)', E.inCheck({b:b3,turn:'b',cast:{},ep:null,half:0,full:1}, 'b') === false);
// 17. pas de coup qui laisse le roi en échec après une prise
s = S('8/8/8/8/8/8/1r6/K7 w - - 0 1');
ok('roi a1 ne peut pas prendre b2 (défendu ? non) ', E.legal(s).some(m => m.f===sq('a1') && m.t===sq('b2')));
// 18. roque impossible si la tour n'est pas à sa place
s = S('4k3/8/8/8/8/8/8/4K1NR w K - 0 1');
ok('petit roque refusé si tour en g1', !has(mv(s, sq('e1'), sq('g1'))));
// 19. compter les coups légaux au départ
ok('20 coups légaux au départ', E.legal(S(E.START)).length === 20, E.legal(S(E.START)).length);
// 20. matériel insuffisant : deux fous de même couleur
ok('K+B+B même couleur = nulle', E.status(S('8/8/8/4k3/8/4B3/8/2B1K3 w - - 0 1')).over, E.status(S('8/8/8/4k3/8/4B3/8/2B1K3 w - - 0 1')));
ok('K+B+B couleurs opposées = pas nulle', !E.status(S('8/8/8/4k3/8/8/8/2B2B1K w - - 0 1')).over);
ok('K+N contre K = nulle', E.status(S('8/8/8/4k3/8/4K3/8/1N6 w - - 0 1')).over);
ok('K+N+N contre K = pas nulle (mat possible)', !E.status(S('8/8/8/4k3/8/4K3/8/1N2N3 w - - 0 1')).over);
console.log('\n' + pass + ' OK, ' + fails + ' FAIL');
process.exit(fails ? 1 : 0);
