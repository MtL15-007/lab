/* Moteur d'échecs du Labo — aucune dépendance, aucune requête.
   Plateau : 64 cases, index 0 = a8 (coin haut gauche), 63 = h1. Pièces blanches en majuscules, noires en minuscules.
   Utilisé par echecs/robot.html. Vérifié par node tools/echecs-perft.js (comptage des coups)
   et node tools/echecs-regles.js (règles une par une). */
(function (root) {
  'use strict';

  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  var KN = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  var KG = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  var DIAG = [[-1,-1],[-1,1],[1,-1],[1,1]];
  var ORTH = [[-1,0],[1,0],[0,-1],[0,1]];

  function isWhite(p) { return p >= 'A' && p <= 'Z'; }
  function isBlack(p) { return p >= 'a' && p <= 'z'; }
  function colorOf(p) { return !p ? null : (isWhite(p) ? 'w' : 'b'); }
  function row(i) { return i >> 3; }
  function col(i) { return i & 7; }
  function idx(r, c) { return r * 8 + c; }
  function onBoard(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }

  function parseFen(fen) {
    var parts = String(fen || START).trim().split(/\s+/);
    var b = new Array(64), i = 0, rows = parts[0].split('/');
    for (var r = 0; r < 8; r++) {
      var s = rows[r] || '8';
      for (var k = 0; k < s.length; k++) {
        var ch = s[k];
        if (ch >= '1' && ch <= '8') { i += +ch; } else { b[i++] = ch; }
      }
    }
    var cast = parts[2] || '-';
    return {
      b: b,
      turn: parts[1] === 'b' ? 'b' : 'w',
      cast: { wK: cast.indexOf('K') >= 0, wQ: cast.indexOf('Q') >= 0, bK: cast.indexOf('k') >= 0, bQ: cast.indexOf('q') >= 0 },
      ep: parts[3] && parts[3] !== '-' ? sqToIdx(parts[3]) : null,
      half: parts[4] ? +parts[4] : 0,
      full: parts[5] ? +parts[5] : 1
    };
  }
  function sqToIdx(s) { return idx(8 - (+s[1]), s.charCodeAt(0) - 97); }
  function idxToSq(i) { return String.fromCharCode(97 + col(i)) + (8 - row(i)); }

  function clone(s) {
    return { b: s.b.slice(), turn: s.turn, cast: { wK: s.cast.wK, wQ: s.cast.wQ, bK: s.cast.bK, bQ: s.cast.bQ }, ep: s.ep, half: s.half, full: s.full };
  }

  function attacked(b, sq, by) {
    var r = row(sq), c = col(sq), i, rr, cc, p;
    // pions
    var pr = by === 'w' ? r + 1 : r - 1; // un pion blanc attaque vers le haut
    var pawn = by === 'w' ? 'P' : 'p';
    for (var dc = -1; dc <= 1; dc += 2) { if (onBoard(pr, c + dc) && b[idx(pr, c + dc)] === pawn) return true; }
    // cavaliers
    var kn = by === 'w' ? 'N' : 'n';
    for (i = 0; i < 8; i++) { rr = r + KN[i][0]; cc = c + KN[i][1]; if (onBoard(rr, cc) && b[idx(rr, cc)] === kn) return true; }
    // roi
    var kg = by === 'w' ? 'K' : 'k';
    for (i = 0; i < 8; i++) { rr = r + KG[i][0]; cc = c + KG[i][1]; if (onBoard(rr, cc) && b[idx(rr, cc)] === kg) return true; }
    // fous, tours, dames
    var bi = by === 'w' ? 'B' : 'b', rk = by === 'w' ? 'R' : 'r', qn = by === 'w' ? 'Q' : 'q';
    for (i = 0; i < 4; i++) {
      rr = r + DIAG[i][0]; cc = c + DIAG[i][1];
      while (onBoard(rr, cc)) { p = b[idx(rr, cc)]; if (p) { if (p === bi || p === qn) return true; break; } rr += DIAG[i][0]; cc += DIAG[i][1]; }
    }
    for (i = 0; i < 4; i++) {
      rr = r + ORTH[i][0]; cc = c + ORTH[i][1];
      while (onBoard(rr, cc)) { p = b[idx(rr, cc)]; if (p) { if (p === rk || p === qn) return true; break; } rr += ORTH[i][0]; cc += ORTH[i][1]; }
    }
    return false;
  }

  function kingSq(b, color) {
    var k = color === 'w' ? 'K' : 'k';
    for (var i = 0; i < 64; i++) if (b[i] === k) return i;
    return -1;
  }
  function inCheck(s, color) {
    color = color || s.turn;
    var k = kingSq(s.b, color);
    return k < 0 ? false : attacked(s.b, k, color === 'w' ? 'b' : 'w');
  }

  function pseudo(s) {
    var out = [], b = s.b, me = s.turn, them = me === 'w' ? 'b' : 'w';
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (!p || colorOf(p) !== me) continue;
      var r = row(i), c = col(i), up = me === 'w' ? -1 : 1, t = p.toUpperCase();
      if (t === 'P') {
        var r1 = r + up;
        if (onBoard(r1, c) && !b[idx(r1, c)]) {
          addPawn(out, i, idx(r1, c), p, '', r1 === (me === 'w' ? 0 : 7));
          var r2 = r + 2 * up;
          if ((me === 'w' ? r === 6 : r === 1) && !b[idx(r2, c)]) out.push({ f: i, t: idx(r2, c), p: p, cap: '', dbl: true });
        }
        for (var dc = -1; dc <= 1; dc += 2) {
          var cc = c + dc;
          if (!onBoard(r1, cc)) continue;
          var q = b[idx(r1, cc)];
          if (q && colorOf(q) === them) addPawn(out, i, idx(r1, cc), p, q, r1 === (me === 'w' ? 0 : 7));
          else if (s.ep === idx(r1, cc) && !q) out.push({ f: i, t: idx(r1, cc), p: p, cap: me === 'w' ? 'p' : 'P', ep: true });
        }
      } else if (t === 'N' || t === 'K') {
        var dirs = t === 'N' ? KN : KG;
        for (var d = 0; d < 8; d++) {
          var rr = r + dirs[d][0], ccc = c + dirs[d][1];
          if (!onBoard(rr, ccc)) continue;
          var o = b[idx(rr, ccc)];
          if (!o || colorOf(o) === them) out.push({ f: i, t: idx(rr, ccc), p: p, cap: o || '' });
        }
      } else {
        var rays = t === 'B' ? DIAG : t === 'R' ? ORTH : DIAG.concat(ORTH);
        for (var k = 0; k < rays.length; k++) {
          var rr2 = r + rays[k][0], cc2 = c + rays[k][1];
          while (onBoard(rr2, cc2)) {
            var o2 = b[idx(rr2, cc2)];
            if (!o2) out.push({ f: i, t: idx(rr2, cc2), p: p, cap: '' });
            else { if (colorOf(o2) === them) out.push({ f: i, t: idx(rr2, cc2), p: p, cap: o2 }); break; }
            rr2 += rays[k][0]; cc2 += rays[k][1];
          }
        }
      }
    }
    // roques
    var home = me === 'w' ? 60 : 4, kp = me === 'w' ? 'K' : 'k';
    if (b[home] === kp && !attacked(b, home, them)) {
      if (s.cast[me + 'K'] && !b[home + 1] && !b[home + 2] && b[home + 3] === (me === 'w' ? 'R' : 'r')
          && !attacked(b, home + 1, them) && !attacked(b, home + 2, them)) out.push({ f: home, t: home + 2, p: kp, cap: '', castle: 'K' });
      if (s.cast[me + 'Q'] && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (me === 'w' ? 'R' : 'r')
          && !attacked(b, home - 1, them) && !attacked(b, home - 2, them)) out.push({ f: home, t: home - 2, p: kp, cap: '', castle: 'Q' });
    }
    return out;
  }
  function addPawn(out, f, t, p, cap, promo) {
    if (promo) { ['Q', 'R', 'B', 'N'].forEach(function (x) { out.push({ f: f, t: t, p: p, cap: cap, promo: colorOf(p) === 'w' ? x : x.toLowerCase() }); }); }
    else out.push({ f: f, t: t, p: p, cap: cap });
  }

  function play(s, m) {
    var n = clone(s), b = n.b, me = s.turn, them = me === 'w' ? 'b' : 'w';
    b[m.t] = m.promo || m.p;
    b[m.f] = '';
    if (m.ep) b[m.t + (me === 'w' ? 8 : -8)] = '';
    if (m.castle === 'K') { b[m.t - 1] = b[m.t + 1]; b[m.t + 1] = ''; }
    if (m.castle === 'Q') { b[m.t + 1] = b[m.t - 2]; b[m.t - 2] = ''; }
    // droits de roque
    var t = m.p.toUpperCase();
    if (t === 'K') { n.cast[me + 'K'] = false; n.cast[me + 'Q'] = false; }
    if (t === 'R') {
      if (me === 'w') { if (m.f === 63) n.cast.wK = false; if (m.f === 56) n.cast.wQ = false; }
      else { if (m.f === 7) n.cast.bK = false; if (m.f === 0) n.cast.bQ = false; }
    }
    if (m.t === 63) n.cast.wK = false; if (m.t === 56) n.cast.wQ = false;
    if (m.t === 7) n.cast.bK = false; if (m.t === 0) n.cast.bQ = false;
    n.ep = m.dbl ? (m.f + m.t) / 2 : null;
    n.half = (m.p.toUpperCase() === 'P' || m.cap) ? 0 : s.half + 1;
    n.full = me === 'b' ? s.full + 1 : s.full;
    n.turn = them;
    return n;
  }

  function legal(s) {
    var out = [], list = pseudo(s), me = s.turn;
    for (var i = 0; i < list.length; i++) {
      var n = play(s, list[i]);
      if (!inCheck(n, me)) out.push(list[i]);
    }
    return out;
  }

  function insufficient(s) {
    // Positions mortes (FIDE 5.2.2) : roi seul, roi et une pièce mineure, ou deux fous de la même couleur.
    var minors = 0, lightB = 0, darkB = 0;
    for (var i = 0; i < 64; i++) {
      var p = s.b[i]; if (!p) continue;
      var t = p.toUpperCase();
      if (t === 'K') continue;
      if (t !== 'B' && t !== 'N') return false;
      minors++;
      if (t === 'B') { if ((row(i) + col(i)) % 2) lightB++; else darkB++; }
    }
    if (minors === 0) return true;
    if (minors === 1) return true;
    if (minors === 2 && lightB + darkB === 2 && (lightB === 0 || darkB === 0)) return true;
    return false;
  }

  function status(s) {
    var moves = legal(s), chk = inCheck(s);
    if (!moves.length) return chk ? { over: true, result: s.turn === 'w' ? 'b' : 'w', reason: 'mat' } : { over: true, result: 'draw', reason: 'pat' };
    // FIDE 9.6.2 : la nulle est automatique à 75 coups sans prise ni poussée de pion (150 demi-coups).
    // À 50 coups (100 demi-coups) c'est une réclamation, que la page propose au joueur.
    if (s.half >= 150) return { over: true, result: 'draw', reason: 'cinquante' };
    if (insufficient(s)) return { over: true, result: 'draw', reason: 'materiel' };
    return { over: false, check: chk, moves: moves.length };
  }

  // ---------- évaluation et recherche ----------
  var VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  var PST = {
    P: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    N: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    B: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    R: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    Q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    K: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
  };
  function evaluate(s) {
    var sc = 0;
    for (var i = 0; i < 64; i++) {
      var p = s.b[i]; if (!p) continue;
      var t = p.toUpperCase(), white = isWhite(p);
      var v = VAL[t] + PST[t][white ? i : 63 - i];
      sc += white ? v : -v;
    }
    return s.turn === 'w' ? sc : -sc;
  }

  function order(s, moves) {
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i];
      m.score = (m.cap ? 10 * VAL[m.cap.toUpperCase()] - VAL[m.p.toUpperCase()] : 0) + (m.promo ? 800 : 0);
    }
    moves.sort(function (a, b) { return b.score - a.score; });
    return moves;
  }

  var deadline = Infinity, stop = false, nodes = 0;
  function search(s, depth, alpha, beta) {
    if (stop) return 0;
    if ((++nodes & 1023) === 0 && Date.now() > deadline) { stop = true; return 0; }
    var st = status(s);
    if (st.over) {
      if (st.reason === 'mat') return -100000 - depth * 100; // mat : le plus rapide est le meilleur
      return 0;
    }
    if (depth <= 0) return evaluate(s);
    var moves = order(s, legal(s)), best = -Infinity;
    for (var i = 0; i < moves.length; i++) {
      var v = -search(play(s, moves[i]), depth - 1, -beta, -alpha);
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }

  /* Cinq niveaux, comme le salon : profondeur, budget de temps, bruit sur l'évaluation,
     et une part de coups au hasard aux deux premiers niveaux. */
  var LEVELS = [null,
    { d: 1, ms: 400, noise: 220, blunder: 0.25 },
    { d: 2, ms: 600, noise: 90, blunder: 0.08 },
    { d: 3, ms: 900, noise: 30, blunder: 0 },
    { d: 3, ms: 1200, noise: 0, blunder: 0 },
    { d: 64, ms: 2600, noise: 0, blunder: 0 }
  ];
  var MATE_LIMIT = 90000;

  function think(s, level) {
    var L = LEVELS[level] || LEVELS[3];
    var moves = legal(s);
    if (!moves.length) return null;
    if (moves.length === 1) return moves[0];
    nodes = 0; stop = false; deadline = Date.now() + L.ms;
    if (L.blunder && Math.random() < L.blunder) return moves[Math.floor(Math.random() * moves.length)];
    var i, v, best, bs;
    if (L.noise >= 20) {
      best = moves[0]; bs = -Infinity;
      for (i = 0; i < moves.length; i++) {
        v = -search(play(s, moves[i]), L.d - 1, -Infinity, Infinity);
        if (stop) break;
        if (Math.abs(v) < MATE_LIMIT) v += Math.round((Math.random() * 2 - 1) * L.noise);
        if (v > bs) { bs = v; best = moves[i]; }
      }
      stop = false;
      return best;
    }
    var bestM = moves[0];
    for (var d = 1; d <= L.d; d++) {
      var list = order(s, moves.slice()), bm = null, bv = -Infinity;
      for (i = 0; i < list.length; i++) {
        v = -search(play(s, list[i]), d - 1, -Infinity, Infinity);
        if (stop) break;
        if (v > bv) { bv = v; bm = list[i]; }
      }
      if (stop) break;                 // profondeur interrompue : on garde le meilleur de la profondeur terminée
      if (bm) bestM = bm;
      if (Math.abs(bv) > MATE_LIMIT) break;
    }
    stop = false;
    return bestM;
  }
  function bestMove(s, level) { return think(s, level); }

  function score(s, depth) { var d0 = deadline, s0 = stop; deadline = Infinity; stop = false; var v = search(s, depth, -Infinity, Infinity); deadline = d0; stop = s0; return v; }

  var API = { START: START, parseFen: parseFen, clone: clone, play: play, legal: legal, status: status, score: score,
              inCheck: inCheck, bestMove: bestMove, think: think, LEVELS: LEVELS, evaluate: evaluate, idxToSq: idxToSq, sqToIdx: sqToIdx,
              row: row, col: col, idx: idx, colorOf: colorOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.ECHECS = API;
})(typeof window !== 'undefined' ? window : globalThis);
