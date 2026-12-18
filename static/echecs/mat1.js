/* Mat en un coup — huit positions, de la plus simple à la plus dure.
   Le joueur joue le coup qui mate sur l'échiquier. Tout autre coup est refusé.
   Chaque solution est vérifiée par le moteur (static/echecs/moteur.js) : la position
   n'a qu'un seul coup de mat, et c'est celui qui est enregistré ici.
   Vérification en ligne de commande : node tools/echecs-mat1.js */
(function (root) {
  'use strict';

  var PUZZLES = [
    { fen: '7k/6pp/8/8/8/8/8/1R5K w - - 0 1', sol: 'b1b8',
      fr: 'Une tour, une rangée vide.', en: 'One rook, one empty rank.' },
    { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', sol: 'a1a8',
      fr: 'Le roi noir est enfermé derrière ses pions.', en: 'The black king is shut in behind its pawns.' },
    { fen: '5k2/8/5K2/8/8/8/8/7R w - - 0 1', sol: 'h1h8',
      fr: 'Ton roi ferme les cases, la tour donne le mat.', en: 'Your king closes the squares, the rook mates.' },
    { fen: '6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1', sol: 'b1b8',
      fr: 'La dame arrive par la bande.', en: 'The queen comes along the edge.' },
    { fen: '6k1/8/6K1/8/8/8/8/7Q w - - 0 1', sol: 'h1a8',
      fr: 'La dame traverse tout l’échiquier.', en: 'The queen crosses the whole board.' },
    { fen: '6rk/6pp/8/6N1/8/8/8/7K w - - 0 1', sol: 'g5f7',
      fr: 'Le roi noir est étouffé par ses propres pièces.', en: 'The black king is smothered by its own pieces.' },
    { fen: '6k1/5ppp/8/8/8/8/8/2B1R1K1 w - - 0 1', sol: 'e1e8',
      fr: 'La tour mate, le fou avait déjà fermé la sortie.', en: 'The rook mates; the bishop had already closed the exit.' },
    { fen: '6k1/5ppp/8/8/8/8/5PPP/2BQ2K1 w - - 0 1', sol: 'd1d8',
      fr: 'Beaucoup de coups possibles, un seul mat.', en: 'Many possible moves, only one mate.' }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PUZZLES: PUZZLES };
    return;
  }

  var E = root.ECHECS;
  var L = function (fr, en) { return (root.LABO && root.LABO.L) ? root.LABO.L(fr, en) : fr; };

  var SPRITE = '<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">' +
    '<defs>' +
    '<symbol id="m-P" viewBox="0 0 100 100"><circle cx="50" cy="34" r="13"/><path d="M38 47h24l4 21H34z"/><path d="M28 68h44v11H28z"/></symbol>' +
    '<symbol id="m-R" viewBox="0 0 100 100"><path d="M30 24h8v-8h8v8h8v-8h8v8h8v12H30z"/><path d="M36 36h28l3 30H33z"/><path d="M29 66h42v13H29z"/></symbol>' +
    '<symbol id="m-N" viewBox="0 0 100 100"><path d="M64 70V50c0-8-4-15-11-19l-7-4-3-10-6 7-9 3c-6 3-9 9-9 15v6l9 3c3 1 4 3 4 6v13z"/><path d="M27 68h40v12H27z"/><circle cx="45" cy="33" r="2.4" fill="#141414" stroke="none"/></symbol>' +
    '<symbol id="m-B" viewBox="0 0 100 100"><circle cx="50" cy="16" r="6"/><path d="M50 25c-9 9-17 20-17 29 0 7 6 11 12 13h10c6-2 12-6 12-13 0-9-8-20-17-29z"/><path d="M50 38l7 17" fill="none"/><path d="M34 66h32v13H34z"/></symbol>' +
    '<symbol id="m-Q" viewBox="0 0 100 100"><path d="M26 28l6 18h36l6-18-12 10-6-14-6 14-6-14-6 14z"/><circle cx="26" cy="26" r="4"/><circle cx="38" cy="34" r="3.4"/><circle cx="50" cy="24" r="3.4"/><circle cx="62" cy="34" r="3.4"/><circle cx="74" cy="26" r="4"/><path d="M36 46h28l4 20H32z"/><path d="M29 66h42v13H29z"/></symbol>' +
    '<symbol id="m-K" viewBox="0 0 100 100"><path d="M44 8h12v10h10v12H56v10H44V30H34V18h10z"/><path d="M33 40h34l-3 26H36z"/><path d="M29 66h42v13H29z"/></symbol>' +
    '</defs></svg>';

  var wrap = document.getElementById('m1');
  if (!wrap) return;
  wrap.insertAdjacentHTML('afterbegin', SPRITE);

  var boardEl = document.getElementById('m1Board');
  var statusEl = document.getElementById('m1Status');
  var countEl = document.getElementById('m1Count');
  var nextBtn = document.getElementById('m1Next');
  var resetBtn = document.getElementById('m1Reset');
  var filesEl = document.getElementById('m1Files');
  var ranksEl = document.getElementById('m1Ranks');

  var cells = [];
  for (var i = 0; i < 64; i++) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'm1-sq';
    b.innerHTML = '<span class="m1-pc"></span>';
    boardEl.appendChild(b);
    cells.push(b);
  }
  var fileEls = [], rankEls = [];
  for (var f = 0; f < 8; f++) { var fs = document.createElement('span'); fs.textContent = 'abcdefgh'.charAt(f); filesEl.appendChild(fs); fileEls.push(fs); }
  for (var r = 0; r < 8; r++) { var rs = document.createElement('span'); rs.textContent = String(8 - r); ranksEl.appendChild(rs); rankEls.push(rs); }

  var idx = 0, pos = null, selected = null, solved = false, refused = null;

  function solMove() {
    var s = PUZZLES[idx].sol;
    return { f: E.sqToIdx(s.slice(0, 2)), t: E.sqToIdx(s.slice(2, 4)) };
  }

  function pieceSVG(t) { return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#m-' + t + '"/></svg>'; }

  function render() {
    for (var p = 0; p < 64; p++) {
      var cell = cells[p], piece = pos.b[p];
      cell.dataset.sq = String(p);
      cell.className = 'm1-sq' + ((E.row(p) + E.col(p)) % 2 ? ' d' : '');
      if (piece) cell.className += E.colorOf(piece) === 'w' ? ' w' : ' b';
      if (selected === p) cell.className += ' sel';
      if (refused && (refused.f === p || refused.t === p)) cell.className += ' no';
      cell.firstChild.innerHTML = piece ? pieceSVG(piece.toUpperCase()) : '';
      var name = piece ? (E.colorOf(piece) === 'w' ? L('blanc', 'white') : L('noir', 'black')) : '';
      cell.setAttribute('aria-label', E.idxToSq(p) + (piece ? ', ' + name : ', ' + L('case vide', 'empty square')));
      cell.disabled = solved;
    }
    countEl.textContent = L('Position ' + (idx + 1) + ' sur ' + PUZZLES.length, 'Puzzle ' + (idx + 1) + ' of ' + PUZZLES.length);
    nextBtn.disabled = !solved;
    nextBtn.textContent = idx === PUZZLES.length - 1 ? L('Revoir la première →', 'Back to the first →') : L('Position suivante →', 'Next puzzle →');
  }

  function say(html, kind) {
    statusEl.innerHTML = html;
    statusEl.className = 'm1-status' + (kind ? ' ' + kind : '');
  }

  function load(n) {
    idx = (n + PUZZLES.length) % PUZZLES.length;
    pos = E.parseFen(PUZZLES[idx].fen);
    selected = null; solved = false; refused = null;
    render();
    say(L('À toi de jouer le coup qui mate.', 'Play the move that mates.') + ' ' + L(PUZZLES[idx].fr, PUZZLES[idx].en), '');
  }

  function play(f, t) {
    var legal = E.legal(pos).filter(function (m) { return m.f === f && m.t === t; });
    if (!legal.length) {
      selected = null; refused = null; render();
      say(L('Ce coup n’est pas légal.', 'That move is not legal.'), 'no');
      return;
    }
    var m = legal[0];
    var after = E.play(pos, m);
    var st = E.status(after);
    var target = solMove();
    if (m.f === target.f && m.t === target.t && st.over && st.reason === 'mat') {
      pos = after; selected = null; refused = null; solved = true;
      render();
      say(L('Mat ! C’est la solution.', 'Mate! That is the solution.'), 'ok');
      return;
    }
    refused = { f: f, t: t };
    selected = null;
    render();
    say(L('Ce n’est pas mat : ' + E.idxToSq(f) + '–' + E.idxToSq(t) + '. Cherche un autre coup.',
          'That is not mate: ' + E.idxToSq(f) + '–' + E.idxToSq(t) + '. Look for another move.'), 'no');
  }

  function onSquare(p) {
    if (solved) return;
    var piece = pos.b[p];
    if (selected === null) {
      if (piece && E.colorOf(piece) === pos.turn) { selected = p; refused = null; render(); }
      return;
    }
    if (p === selected) { selected = null; render(); return; }
    if (piece && E.colorOf(piece) === pos.turn) { selected = p; refused = null; render(); return; }
    play(selected, p);
  }

  boardEl.addEventListener('click', function (e) {
    var c = e.target.closest ? e.target.closest('.m1-sq') : null;
    if (c) onSquare(+c.dataset.sq);
  });
  nextBtn.addEventListener('click', function () { if (solved) load(idx + 1); });
  resetBtn.addEventListener('click', function () { load(idx); });

  load(0);
})(typeof window !== 'undefined' ? window : globalThis);
