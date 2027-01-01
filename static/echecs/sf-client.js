/* Client Stockfish du Labo — charge Stockfish 19 « lite », version mono-fil (stockfish.js, GPL-3.0),
   dans un Web Worker, seulement sur la page echecs/robot. Aucune requête vers un autre domaine.
   API : window.LaboSF.analyse(fen, { multipv, depth, movetime }) -> Promise<{ fen, lines:[{rank, move, cp, mate, depth}], best }>
   Les scores sont du point de vue du camp au trait. cp est normalisé : un mat vaut ±(100000 - n). */
(function (root) {
  'use strict';
  var BASE = 'stockfish/stockfish-19-lite-single.js';
  var worker = null, ready = null, failed = false, chain = Promise.resolve(), current = null, listeners = [];

  function start() {
    if (ready) return ready;
    ready = new Promise(function (resolve, reject) {
      try { worker = new Worker(BASE); } catch (e) { failed = true; reject(e); return; }
      var timer = setTimeout(function () { failed = true; reject(new Error('stockfish timeout')); }, 20000);
      worker.onerror = function (e) { failed = true; clearTimeout(timer); reject(e); if (current) current.reject(e); };
      worker.onmessage = function (ev) {
        var line = typeof ev.data === 'string' ? ev.data : (ev.data && ev.data.data) || '';
        if (line === 'uciok') { worker.postMessage('setoption name Hash value 16'); worker.postMessage('isready'); return; }
        if (line === 'readyok' && !current) { clearTimeout(timer); resolve(true); return; }
        if (!current) return;
        if (line.indexOf('info ') === 0 && line.indexOf(' pv ') > 0) current.info(line);
        else if (line.indexOf('bestmove') === 0) current.done(line);
      };
      worker.postMessage('uci');
    });
    return ready;
  }

  function parseInfo(line, bag) {
    var mp = /\bmultipv (\d+)/.exec(line), d = /\bdepth (\d+)/.exec(line);
    var sc = /\bscore (cp|mate) (-?\d+)/.exec(line), pv = / pv (\S+)/.exec(line);
    if (!sc || !pv) return;
    if (/\b(lowerbound|upperbound)\b/.test(line)) return;
    var rank = mp ? +mp[1] : 1;
    var cp = sc[1] === 'cp' ? +sc[2] : (+sc[2] > 0 ? 100000 - +sc[2] : -100000 - +sc[2]);
    bag[rank] = { rank: rank, move: pv[1], cp: cp, mate: sc[1] === 'mate' ? +sc[2] : null, depth: d ? +d[1] : 0 };
  }

  function analyse(fen, opts) {
    opts = opts || {};
    var job = chain.then(function () { return start(); }).then(function () {
      return new Promise(function (resolve, reject) {
        var bag = {};
        current = {
          reject: reject,
          info: function (l) { parseInfo(l, bag); },
          done: function (l) {
            current = null;
            var lines = Object.keys(bag).map(function (k) { return bag[k]; }).sort(function (a, b) { return a.rank - b.rank; });
            var best = l.split(/\s+/)[1];
            resolve({ fen: fen, lines: lines, best: best });
          }
        };
        worker.postMessage('setoption name MultiPV value ' + (opts.multipv || 1));
        worker.postMessage('position fen ' + fen);
        worker.postMessage('go depth ' + (opts.depth || 12) + (opts.movetime ? ' movetime ' + opts.movetime : ''));
      });
    });
    chain = job.catch(function () {});
    return job;
  }

  root.LaboSF = {
    analyse: analyse,
    start: start,
    available: function () { return !failed && typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined'; },
    failed: function () { return failed; }
  };
})(window);
