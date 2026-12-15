// Espace d'étude protégé par un code. Le contenu est chiffré (AES-256-GCM) dans data.enc.json ;
// le code, via PBKDF2-SHA256, ouvre une clé qui déchiffre le contenu dans le navigateur. Aucun serveur, aucun cookie.
(function () {
  'use strict';
  var CFG = window.ETUDE_CFG || {}, P = CFG.prefix || 'etude';
  var SS_KEY = P + '-k', PROG_KEY = P + '-prog-v1';
  var $ = function (id) { return document.getElementById(id); };
  var lang = function () { return window.LANG === 'ar' ? 'ar' : 'fr'; };
  var tr = function (o) { if (o == null) return ''; if (typeof o === 'string') return o; return o[lang()] || o.fr || ''; };
  var enc = new TextEncoder(), dec = new TextDecoder();
  function b64d(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function b64e(u) { var s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function norm(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---------- crypto ---------- */
  function deriveKek(code, salt, iter) {
    return crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']).then(function (m) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: iter, hash: 'SHA-256' }, m, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    });
  }
  function unwrap(code, bundle) {
    var chain = Promise.resolve(null);
    bundle.slots.forEach(function (s) {
      chain = chain.then(function (found) {
        if (found) return found;
        return deriveKek(code, b64d(s.salt), bundle.iter)
          .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(s.iv) }, k, b64d(s.wk)); })
          .then(function (raw) { return new Uint8Array(raw); }, function () { return null; });
      });
    });
    return chain;
  }
  function openBundle(raw, bundle) {
    return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']).then(function (k) {
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(bundle.iv) }, k, b64d(bundle.ct));
    }).then(function (buf) { return JSON.parse(dec.decode(buf)); });
  }

  /* ---------- progression locale (cet appareil uniquement) ---------- */
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function loadProg() {
    try { var x = JSON.parse(localStorage.getItem(PROG_KEY)); if (isObj(x) && isObj(x.l)) { if (!isObj(x.q)) x.q = {}; if (!isObj(x.x)) x.x = {}; return x; } } catch (e) { }
    return { l: {}, q: {}, x: {} };
  }
  function saveProg(p) { try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch (e) { } }
  function gameState(g) {
    try { var s = JSON.parse(localStorage.getItem(g.key)); var d = s && s.done ? Object.keys(s.done).filter(function (k) { return s.done[k]; }).length : 0; var p = 0; if (s && s.pts) Object.keys(s.pts).forEach(function (k) { p += s.pts[k] || 0; }); return { done: d, pts: p }; }
    catch (e) { return { done: 0, pts: 0 }; }
  }

  /* ---------- rendu ---------- */
  var DATA = null, view = 'home', current = null, blobUrl = null, QZ = null, flash = null;
  var M = CFG.msgs || {};
  function render() {
    if (!DATA) return;
    var app = $('etApp'); app.replaceChildren();
    $('etGate').hidden = true; app.hidden = false;
    if (view === 'game') return renderGame(app);
    if (view === 'quiz' && QZ) return renderQuiz(app);
    if (view === 'english') return renderEnglish(app);   // ANGLAIS
    renderHome(app);
  }
  // Titre d'une leçon : français d'abord (arabe en petit dessous), ou l'inverse en mode arabe
  function lessonLabel(l) {
    if (lang() === 'ar') return l.ar ? { main: l.ar, lang: 'ar', dir: 'rtl', sub: null } : { main: l.fr, lang: 'fr', dir: 'ltr', sub: null };
    if (l.fr) return { main: l.fr, lang: 'fr', dir: 'ltr', sub: l.ar || null };
    return { main: l.ar, lang: 'ar', dir: 'rtl', sub: null };
  }
  // Garde les matières / listes ouvertes quand on change l'état d'une leçon
  function openState() { var o = []; document.querySelectorAll('#etApp details').forEach(function (d, i) { if (d.open) o.push(i); }); return { o: o, y: window.scrollY }; }
  function restoreState(st) { var ds = document.querySelectorAll('#etApp details'); for (var i = 0; i < ds.length; i++) ds[i].open = st.o.indexOf(i) >= 0; window.scrollTo(0, st.y); }

  function safeUrl(u) { return /^https:\/\//i.test(String(u || '')) ? u : null; }
  function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function resList(list) {
    var ul = el('ul', 'et-res');
    (list || []).forEach(function (r) {
      var u = safeUrl(r.u); if (!u) return;
      var li = el('li'), a = el('a', null, r.t);
      a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer';
      if (r.l) a.hreflang = r.l;
      li.append(a);
      var h = hostOf(u); if (h) li.append(el('span', 'et-host', ' · ' + h));
      ul.append(li);
    });
    return ul;
  }
  function equivLines(box, item) {
    if (item.fr) { var p = el('p', 'et-eq'); p.append(el('strong', null, tr(M.frEq) + ' '), document.createTextNode(item.fr)); box.append(p); }
    if (item.qc) { var q = el('p', 'et-eq'); q.append(el('strong', null, tr(M.qcEq) + ' '), document.createTextNode(item.qc)); box.append(q); }
  }
  function plusBlock(items) {
    var d = el('details', 'et-plus');
    d.append(el('summary', null, '🔎 ' + tr(M.plus)));
    d.append(el('p', 'et-small et-ext', tr(M.external)));
    items.forEach(function (it) {
      var box = el('div', 'et-plus-item');
      if (it.label) { var lb = el('p', 'et-plus-label', it.label); lb.dir = 'auto'; box.append(lb); }
      equivLines(box, it);
      if (it.res && it.res.length) box.append(resList(it.res));
      d.append(box);
    });
    return d;
  }
  function renderHome(app) {
    var C = DATA.content, prog = loadProg();
    if (syncMastery(prog)) saveProg(prog);
    var allLessons = []; C.subjects.forEach(function (s) { (s.groups || []).forEach(function (g) { if (g.track !== 'biof') g.lessons.forEach(function (l) { allLessons.push(l); }); }); });
    var mastered = allLessons.filter(function (l) { return prog.l[l.id] === 2; }).length;

    var head = el('header', 'et-head');
    head.append(el('p', 'et-kicker', tr(C.kicker)), el('h1', 'et-h1', tr(C.title)), el('p', 'et-lead', tr(C.intro)));
    var note = el('p', 'et-made', '🎁 ' + tr(C.madeBy)); head.append(note);
    var bar = el('div', 'et-row');
    bar.append(el('span', 'et-chip', '✅ ' + mastered + ' / ' + allLessons.length + ' ' + tr(M.mastered)));
    var lock = el('button', 'et-btn ghost', '🔒 ' + tr(M.lock)); lock.type = 'button'; lock.onclick = function () { enLock(); try { sessionStorage.removeItem(SS_KEY); } catch (e) { } DATA = null; app.hidden = true; app.replaceChildren(); $('etGate').hidden = false; $('etCode').value = ''; $('etCode').focus(); };
    bar.append(lock); head.append(bar); app.append(head);

    // Jeux
    var gs = el('section', 'et-sec'); gs.append(el('h2', 'et-h2', '🎮 ' + tr(M.games)));
    var grid = el('div', 'et-grid');
    C.games.forEach(function (g) {
      var st = gameState(g), card = el('article', 'et-card');
      card.append(el('div', 'et-ico', g.icon || '🎮'), el('h3', 'et-h3', tr(g.title)), el('p', 'et-small', tr(g.blurb)));
      card.append(el('p', 'et-small et-for', '📘 ' + tr(g.lesson)));
      var pb = el('div', 'et-prog'); var fill = el('span'); fill.style.width = Math.round(100 * st.done / g.levels) + '%'; pb.append(fill);
      pb.setAttribute('role', 'progressbar'); pb.setAttribute('aria-valuemin', '0'); pb.setAttribute('aria-valuemax', String(g.levels)); pb.setAttribute('aria-valuenow', String(st.done)); pb.setAttribute('aria-label', tr(M.levels));
      card.append(pb, el('p', 'et-small', st.done + ' / ' + g.levels + ' ' + tr(M.levels) + (st.pts ? ' · ⭐ ' + st.pts : '')));
      var b = el('button', 'et-btn', '▶ ' + tr(st.done ? M.resume : M.play)); b.type = 'button'; b.onclick = function () { openGame(g); }; card.append(b);
      grid.append(card);
    });
    enCard(grid);   // ANGLAIS
    gs.append(grid); gs.append(el('p', 'et-small', tr(M.gamesNote))); app.append(gs);

    // Matières
    var ls = el('section', 'et-sec'); ls.append(el('h2', 'et-h2', '📚 ' + tr(M.lessons)));
    C.subjects.forEach(function (s, si) {
      var d = el('details', 'et-subj'); if (si === 0) d.open = true;
      var sm = el('summary', null); sm.append(el('span', 'et-ico-s', s.icon || '📘'), document.createTextNode(' ' + tr(s.name)));
      var cnt = 0; (s.groups || []).forEach(function (g) { if (g.track !== 'biof') cnt += g.lessons.length; });
      if (cnt) sm.append(el('span', 'et-count', cnt + ' ' + tr(M.lessonsN)));
      d.append(sm);
      if (!s.groups || !s.groups.length) { d.append(el('p', 'et-small et-todo', tr(M.todo))); ls.append(d); return; }
      s.groups.forEach(function (grp, gi) {
        var gd = el('details', 'et-grp' + (grp.track === 'biof' ? ' biof' : '')); if (si === 0 && gi === 0) gd.open = true;
        var gsum = el('summary', null, tr(grp.name)); gsum.append(el('span', 'et-count', grp.lessons.length + ' ' + tr(M.lessonsN))); gd.append(gsum);
        if (grp.note) gd.append(el('p', 'et-small', tr(grp.note)));
        if (!grp.lessons.length) { gd.append(el('p', 'et-small et-todo', tr(M.todo))); d.append(gd); return; }
        var ul = el('ol', 'et-lessons'), lastSec = null;
        grp.lessons.forEach(function (l, lx) {
          if (l.sec && tr(l.sec) !== lastSec) { lastSec = tr(l.sec); var sh = el('li', 'et-sec-h', lastSec); sh.setAttribute('role', 'presentation'); ul.append(sh); }
          var li = el('li', 'et-lesson'), tt = el('div', 'et-lt');
          var lab = lessonLabel(l), mt = el('span', 'et-ltitle', lab.main); mt.setAttribute('data-l', lab.lang); mt.dir = lab.dir; tt.append(mt);
          if (lab.sub) { var a = el('span', 'et-lar', lab.sub); a.setAttribute('data-l', 'ar'); a.dir = 'rtl'; tt.append(a); }
          li.append(tt);
          var g = l.game && C.games.filter(function (x) { return x.id === l.game; })[0];
          if (g) { var pg = el('button', 'et-btn small', '🎮 ' + tr(M.play)); pg.type = 'button'; pg.onclick = function () { openGame(g); }; li.append(pg); }
          if (l.quiz) li.append(quizButton(l, grp, lx, prog, lab.main));
          var stv = prog.l[l.id] || 0;
          var sb = el('button', 'et-status s' + stv); sb.type = 'button';
          sb.textContent = tr(M.status[stv]);
          sb.setAttribute('aria-label', tr(M.statusFor) + ' ' + lab.main + ' : ' + sb.textContent);
          if (l.quiz && stv === 2) { sb.className += ' fixed'; sb.setAttribute('aria-disabled', 'true'); sb.title = tr(M.masteredByQuiz); }
          else if (l.quiz) {
            sb.title = tr(M.quizToMaster);
            sb.onclick = function () { var p = loadProg(); p.l[l.id] = (p.l[l.id] || 0) === 1 ? 0 : 1; saveProg(p); var open = openState(); render(); restoreState(open); };
          } else sb.onclick = function () { var p = loadProg(); p.l[l.id] = ((p.l[l.id] || 0) + 1) % 3; saveProg(p); var open = openState(); render(); restoreState(open); };
          li.append(sb);
          if (l.plus && l.plus.length) li.append(plusBlock(l.plus));
          ul.append(li);
        });
        gd.append(ul);
        if (groupHasQuiz(grp)) gd.append(examBox(s, gi, grp, prog));
        d.append(gd);
      });
      ls.append(d);
    });
    app.append(ls);


    if (C.discoveries && C.discoveries.length) {
      var ds = el('section', 'et-sec et-disc');
      ds.append(el('h2', 'et-h2', '✨ ' + tr(M.discoveries)));
      ds.append(el('p', 'et-small et-ext', tr(M.discIntro)));
      var names = {}; (C.subjects || []).forEach(function (s) { names[s.id] = s.name; });
      C.discoveries.forEach(function (t, i) {
        var card = el('details', 'et-topic');
        var sm = el('summary', null);
        var topic = tr(t.topic);
        sm.append(el('span', 'et-ord', String(i + 1)), document.createTextNode(' ' + topic));
        if (t.subject && names[t.subject]) sm.append(el('span', 'et-count', tr(names[t.subject])));
        card.append(sm);
        equivLines(card, t);
        if (t.res && t.res.length) card.append(resList(t.res));
        ds.append(card);
      });
      app.append(ds);
    }

    var rs = el('p', 'et-small et-reset'); var rb = el('button', 'et-btn ghost small', '↺ ' + tr(M.reset)); rb.type = 'button';
    rb.onclick = function () { if (confirm(tr(M.resetAsk))) { try { localStorage.removeItem(PROG_KEY); C.games.forEach(function (g) { localStorage.removeItem(g.key); }); } catch (e) { } render(); } };
    rs.append(rb, document.createTextNode(' ' + tr(M.localOnly)));
    var bk = el('div', 'et-backup');
    var be = el('button', 'et-btn ghost small', '💾 ' + tr(M.backup)); be.type = 'button'; be.onclick = exportProg;
    var fi = el('input'); fi.type = 'file'; fi.accept = '.json,application/json'; fi.hidden = true; fi.id = 'etImport';
    fi.onchange = function () { if (fi.files && fi.files[0]) importProg(fi.files[0]); fi.value = ''; };
    var bi = el('button', 'et-btn ghost small', '📂 ' + tr(M.restore)); bi.type = 'button'; bi.onclick = function () { fi.click(); };
    bk.append(be, bi, fi);
    var msg = el('p', 'et-msg' + (flash && flash.bad ? ' bad' : '')); msg.id = 'etMsg'; msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite');
    if (flash) msg.textContent = tr(flash.m); flash = null;
    rs.append(bk, el('span', 'et-small', tr(M.backupNote)), msg);
    app.append(rs);
  }
  function openGame(g) {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    blobUrl = URL.createObjectURL(new Blob([DATA.games[g.id]], { type: 'text/html' }));
    current = g; view = 'game'; render(); window.scrollTo(0, 0);
  }
  function renderGame(app) {
    var bar = el('div', 'et-gbar'), back = el('button', 'et-btn ghost small', '← ' + tr(M.back)); back.type = 'button';
    back.onclick = function () { if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; } view = 'home'; current = null; render(); };
    bar.append(back, el('strong', 'et-gt', tr(current.title)), el('span', 'et-small', tr(M.preparedBy)));
    var f = el('iframe', 'et-frame'); f.src = blobUrl; f.title = tr(current.title);
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-modals');
    app.append(bar, f);
  }

  /* ---------- quiz de progression ---------- */
  var PASS = 80, EXAM_N = 15;
  function eachLesson(fn) { DATA.content.subjects.forEach(function (s) { (s.groups || []).forEach(function (g, gi) { g.lessons.forEach(function (l, li) { fn(l, g, s, gi, li); }); }); }); }
  function groupHasQuiz(g) { return g.lessons.some(function (l) { return !!l.quiz; }); }
  function examId(s, gi) { return s.id + ':' + gi; }
  function passed(prog, id) { return !!(prog.q[id] && prog.q[id].pass); }
  // « Maîtrisée » vient uniquement d'un quiz réussi (pour les leçons qui ont un quiz)
  function syncMastery(prog) {
    var ch = false;
    eachLesson(function (l) {
      if (!l.quiz) return;
      var ok = passed(prog, l.id);
      if (ok && prog.l[l.id] !== 2) { prog.l[l.id] = 2; ch = true; }
      else if (!ok && prog.l[l.id] === 2) { prog.l[l.id] = 1; ch = true; }
    });
    return ch;
  }
  // 1re leçon du semestre ouverte ; ensuite, il faut réussir le quiz précédent
  function quizOpen(grp, li, prog) {
    for (var j = li - 1; j >= 0; j--) if (grp.lessons[j].quiz) return passed(prog, grp.lessons[j].id);
    return true;
  }
  function quizButton(l, grp, li, prog, title) {
    var st = prog.q[l.id], open = quizOpen(grp, li, prog), b = el('button', 'et-btn small et-qbtn'); b.type = 'button';
    if (!open) {
      b.className += ' locked'; b.setAttribute('aria-disabled', 'true'); b.textContent = '🔒 ' + tr(M.quiz);
      b.title = tr(M.quizLocked); b.setAttribute('aria-label', tr(M.quiz) + ' ' + title + ' : ' + tr(M.quizLocked));
      b.onclick = function () { flash = { m: M.quizLocked, bad: true }; var o = openState(); render(); restoreState(o); };
      return b;
    }
    b.textContent = (st && st.pass ? '✅ ' : '📝 ') + tr(M.quiz) + (st && st.tries ? ' · ' + st.best + ' %' : '');
    if (st && st.pass) b.className += ' ok';
    b.setAttribute('aria-label', tr(M.quiz) + ' ' + title + (st && st.tries ? ' : ' + st.best + ' %' : ''));
    b.onclick = function () { startQuiz({ kind: 'lesson', id: l.id, title: title, qs: l.quiz.qs, lang: l.quiz.lang }); };
    return b;
  }
  function examBox(s, gi, grp, prog) {
    var ql = grp.lessons.filter(function (l) { return l.quiz; }), n = ql.filter(function (l) { return passed(prog, l.id); }).length;
    var id = examId(s, gi), st = prog.x[id], open = n === ql.length;
    var box = el('div', 'et-exam' + (st && st.pass ? ' ok' : ''));
    box.append(el('strong', null, '🏁 ' + tr(M.exam)));
    var info = open ? (st && st.tries ? tr(M.best) + ' ' + st.best + ' %' + (st.pass ? ' · ✅ ' + tr(M.examDone) : '') : tr(M.examReady)) : tr(M.examLocked) + ' (' + n + ' / ' + ql.length + ')';
    box.append(el('span', 'et-small', info));
    var b = el('button', 'et-btn small' + (open ? '' : ' locked'), (open ? '▶ ' : '🔒 ') + tr(M.examStart)); b.type = 'button';
    if (!open) { b.setAttribute('aria-disabled', 'true'); b.title = tr(M.examLocked); b.onclick = function () { flash = { m: M.examLocked, bad: true }; var o = openState(); render(); restoreState(o); }; }
    else b.onclick = function () {
      var pool = [], seen = {};
      ql.forEach(function (l) { l.quiz.qs.forEach(function (q) { if (!seen[q.q]) { seen[q.q] = 1; pool.push(q); } }); });
      startQuiz({ kind: 'exam', id: id, title: tr(M.exam) + ' · ' + tr(s.name) + ' · ' + tr(grp.name), qs: pool, n: EXAM_N, lang: ql[0].quiz.lang });
    };
    box.append(b);
    return box;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var r = new Uint32Array(1); crypto.getRandomValues(r); var j = r[0] % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function prepQ(q) {
    var c = { k: q.k, q: q.q, e: q.e, a: q.a, tol: q.tol, om: q.om };
    if (q.k === 'mcq') { var idx = shuffle(q.o.map(function (_, i) { return i; })); c.o = idx.map(function (i) { return q.o[i]; }); c.a = idx.indexOf(q.a); }
    return c;
  }
  function startQuiz(spec) {
    var pool = shuffle(spec.qs.slice()); if (spec.n) pool = pool.slice(0, spec.n);
    QZ = { spec: spec, qs: pool.map(prepQ), i: 0, ok: 0, sel: null, ans: null, done: false };
    view = 'quiz'; render(); window.scrollTo(0, 0);
  }
  function parseNum(s) {
    s = String(s || '').replace(/[\s\u00a0\u202f]/g, '').replace(/\u2212/g, '-').replace(/,/g, '.');
    var m = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(s);
    if (m) { var d = parseFloat(m[2]); return d === 0 ? NaN : parseFloat(m[1]) / d; }
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
  }
  function fmtNum(x) { return String(Math.round(x * 1e6) / 1e6).replace('.', ','); }
  var TF = { fr: ['Vrai', 'Faux'], ar: ['صحيح', 'خطأ'] };
  function answerText(q, ql) { return q.k === 'num' ? fmtNum(q.a) : q.k === 'tf' ? TF[ql][q.a ? 0 : 1] : q.o[q.a]; }
  function finishQuiz() {
    var S = QZ, sp = S.spec, pct = Math.round(100 * S.ok / S.qs.length), ok = pct >= PASS, p = loadProg();
    var bag = sp.kind === 'exam' ? p.x : p.q, r = isObj(bag[sp.id]) ? bag[sp.id] : { best: 0, pass: false, tries: 0 };
    r.best = Math.max(r.best || 0, pct); r.pass = !!r.pass || ok; r.tries = (r.tries || 0) + 1; bag[sp.id] = r;
    if (sp.kind === 'lesson' && ok) p.l[sp.id] = 2;
    saveProg(p); S.done = true; S.pct = pct; S.pass = ok;
  }
  function renderQuiz(app) {
    var S = QZ, sp = S.spec, ql = sp.lang === 'ar' ? 'ar' : 'fr', qdir = ql === 'ar' ? 'rtl' : 'ltr';
    var bar = el('div', 'et-gbar'), back = el('button', 'et-btn ghost small', '← ' + tr(M.back)); back.type = 'button';
    back.onclick = function () { QZ = null; view = 'home'; render(); };
    var tt = el('strong', 'et-gt', (sp.kind === 'exam' ? '🏁 ' : '📝 ') + sp.title); tt.dir = 'auto';
    bar.append(back, tt);
    var box = el('section', 'et-quiz'); box.setAttribute('aria-label', tr(sp.kind === 'exam' ? M.exam : M.quiz));
    app.append(bar, box);
    if (S.done) {
      box.append(el('p', 'et-qscore', S.pct + ' %'), el('p', 'et-small', S.ok + ' / ' + S.qs.length + ' · ' + tr(M.passMark)));
      box.append(el('p', S.pass ? 'et-qpass' : 'et-qfail', tr(S.pass ? (sp.kind === 'exam' ? M.examPassed : M.quizPassed) : M.quizFailed)));
      var act = el('div', 'et-qact');
      var again = el('button', 'et-btn', '↻ ' + tr(M.retry)); again.type = 'button'; again.onclick = function () { startQuiz(sp); };
      var home = el('button', 'et-btn ghost', '← ' + tr(M.back)); home.type = 'button'; home.onclick = function () { QZ = null; view = 'home'; render(); };
      act.append(S.pass ? home : again, S.pass ? again : home); box.append(act);
      var h = box.querySelector('.et-qscore'); h.tabIndex = -1; h.focus();
      return;
    }
    var q = S.qs[S.i], answered = !!S.ans;
    box.append(el('p', 'et-small et-qn', tr(M.question) + ' ' + (S.i + 1) + ' / ' + S.qs.length));
    var pb = el('div', 'et-prog'), fill = el('span'); fill.style.width = Math.round(100 * S.i / S.qs.length) + '%'; pb.append(fill); box.append(pb);
    var body = el('div', 'et-qbody'); body.dir = qdir; body.setAttribute('data-l', ql);
    var qt = el('p', 'et-qtext', q.q); qt.id = 'etQ'; qt.tabIndex = -1; body.append(qt);
    if (q.k === 'num') {
      var inp = el('input', 'et-qnum'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.dir = 'ltr';
      inp.setAttribute('aria-labelledby', 'etQ'); inp.value = S.sel == null ? '' : S.sel; inp.disabled = answered;
      inp.oninput = function () { S.sel = inp.value; };
      inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); validate(); } };
      if (answered) inp.className += S.ans.ok ? ' right' : ' wrong';
      var hint = el('p', 'et-small et-qhint', tr(M.numHint)); hint.dir = lang() === 'ar' ? 'rtl' : 'ltr'; body.append(inp, hint);
    } else {
      var opts = q.k === 'tf' ? TF[ql] : q.o, fs = el('div', 'et-qopts'); fs.setAttribute('role', 'radiogroup'); fs.setAttribute('aria-labelledby', 'etQ');
      opts.forEach(function (o, i) {
        var lb = el('label', 'et-qopt'), r = el('input'); r.type = 'radio'; r.name = 'etopt'; r.value = String(i); r.checked = S.sel === i; r.disabled = answered;
        r.onchange = function () { S.sel = i; };
        var tx = el('span', null, o); if (q.k === 'mcq' && q.om) tx.dir = 'ltr';
        var good = q.k === 'tf' ? (i === (q.a ? 0 : 1)) : i === q.a;
        if (answered && good) lb.className += ' right'; else if (answered && S.sel === i) lb.className += ' wrong';
        lb.append(r, tx); fs.append(lb);
      });
      body.append(fs);
    }
    box.append(body);
    var warn = el('p', 'et-qwarn'); warn.setAttribute('role', 'alert'); box.append(warn);
    if (answered) {
      var fb = el('div', 'et-qfb ' + (S.ans.ok ? 'ok' : 'ko')); fb.setAttribute('role', 'status');
      fb.append(el('p', 'et-qres', S.ans.ok ? '✔ ' + tr(M.correct) : '✘ ' + tr(M.wrong)));
      if (!S.ans.ok) { var aw = el('p', null, tr(M.answerWas) + ' '); var sp2 = el('strong', null, answerText(q, ql)); sp2.dir = qdir === 'rtl' && !(q.k === 'num' || q.om) ? 'rtl' : 'ltr'; aw.append(sp2); fb.append(aw); }
      var ex = el('p', 'et-qexp', '💡 ' + q.e); ex.dir = qdir; ex.setAttribute('data-l', ql); fb.append(ex);
      box.append(fb);
    }
    var act2 = el('div', 'et-qact'), main = el('button', 'et-btn et-qgo'); main.type = 'button';
    if (!answered) { main.textContent = tr(M.validate); main.onclick = validate; }
    else { var last = S.i === S.qs.length - 1; main.textContent = tr(last ? M.seeScore : M.next) + ' →'; main.onclick = function () { if (last) finishQuiz(); else { S.i++; S.sel = null; S.ans = null; } render(); window.scrollTo(0, 0); }; }
    act2.append(main); box.append(act2);
    function validate() {
      var ok;
      if (q.k === 'num') { var v = parseNum(S.sel); if (isNaN(v)) { warn.textContent = tr(String(S.sel || '').trim() ? M.badNum : M.needAnswer); return; } ok = Math.abs(v - q.a) <= (q.tol || 1e-6) + 1e-9; }
      else { if (S.sel == null) { warn.textContent = tr(M.needAnswer); return; } ok = q.k === 'tf' ? (S.sel === 0) === q.a : S.sel === q.a; }
      if (ok) S.ok++; S.ans = { ok: ok }; render();
      var f = document.querySelector('.et-qgo'); if (f) f.focus();
    }
    if (!answered && S.i > 0) qt.focus();
  }

  /* ---------- sauvegarde / restauration (aucune donnée personnelle) ---------- */
  function cleanGame(s) {
    if (!isObj(s)) return null; var o = { pts: {}, done: {} };
    if (isObj(s.pts)) Object.keys(s.pts).forEach(function (k) { var v = s.pts[k]; if (/^[\w-]{1,40}$/.test(k) && typeof v === 'number' && isFinite(v) && v >= 0 && v <= 1e6) o.pts[k] = Math.round(v); });
    if (isObj(s.done)) Object.keys(s.done).forEach(function (k) { if (/^[\w-]{1,40}$/.test(k) && typeof s.done[k] === 'boolean') o.done[k] = s.done[k]; });
    return o;
  }
  function cleanRes(r) {
    if (!isObj(r) || typeof r.best !== 'number' || !isFinite(r.best) || r.best < 0 || r.best > 100 || typeof r.pass !== 'boolean' || typeof r.tries !== 'number' || !(r.tries >= 0 && r.tries <= 1e5) || Math.floor(r.tries) !== r.tries) return null;
    return { best: Math.round(r.best), pass: r.pass && r.best >= PASS, tries: r.tries };
  }
  function exportProg() {
    var p = loadProg(), games = {};
    DATA.content.games.forEach(function (g) { try { var c = cleanGame(JSON.parse(localStorage.getItem(g.key))); if (c) games[g.key] = c; } catch (e) { } });
    var out = { app: 'etude', site: P, v: 1, prog: { l: p.l, q: p.q, x: p.x }, games: games };
    var u = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }));
    var a = document.createElement('a'); a.href = u; a.download = P + '-progression.json'; document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
    flash = { m: M.backupDone }; var o = openState(); render(); restoreState(o);
  }
  function validateImport(o) {
    if (!isObj(o) || o.app !== 'etude' || o.site !== P || o.v !== 1 || !isObj(o.prog) || !isObj(o.prog.l)) return null;
    var L = {}, Qz = {}, X = {}, out = { l: {}, q: {}, x: {} }, games = {};
    eachLesson(function (l, g, s, gi) { L[l.id] = 1; if (l.quiz) { Qz[l.id] = 1; X[examId(s, gi)] = 1; } });
    var bad = false;
    Object.keys(o.prog.l).forEach(function (k) { var v = o.prog.l[k]; if (!L[k]) return; if (v === 0 || v === 1 || v === 2) out.l[k] = v; else bad = true; });
    [['q', Qz], ['x', X]].forEach(function (pair) {
      var src = o.prog[pair[0]]; if (src == null) return; if (!isObj(src)) { bad = true; return; }
      Object.keys(src).forEach(function (k) { if (!pair[1][k]) return; var r = cleanRes(src[k]); if (r) out[pair[0]][k] = r; else bad = true; });
    });
    if (o.games != null) { if (!isObj(o.games)) bad = true; else DATA.content.games.forEach(function (g) { if (o.games[g.key] != null) { var c = cleanGame(o.games[g.key]); if (c) games[g.key] = c; else bad = true; } }); }
    return bad ? null : { prog: out, games: games };
  }
  function importProg(file) {
    var fail = function () { flash = { m: M.restoreBad, bad: true }; var o = openState(); render(); restoreState(o); };
    if (!file || file.size > 200000) return fail();
    file.text().then(function (t) {
      var v; try { v = validateImport(JSON.parse(t)); } catch (e) { v = null; }
      if (!v) return fail();
      if (!confirm(tr(M.restoreAsk))) return;
      syncMastery(v.prog); saveProg(v.prog);
      try { Object.keys(v.games).forEach(function (k) { localStorage.setItem(k, JSON.stringify(v.games[k])); }); } catch (e) { }
      flash = { m: M.restoreOk }; var o = openState(); render(); restoreState(o);
    }, fail);
  }

  /* ---------- ANGLAIS : jeu « TOEFL Junior Quest » chiffré à part (english.enc.json), ouvert dans un cadre isolé ----------
     Fichier et clé indépendants de data.enc.json (même code, autre clé de contenu) : on peut rechiffrer data.enc.json sans toucher à celui-ci. */
  var SS_EN = P + '-ke', EN = { url: null };
  var EN_T = {
    title: 'English – TOEFL Junior Quest',
    blurb: { fr: 'Entraînement à l’anglais : écoute, grammaire, lecture et expression orale (niveau B1–B2). Questions originales ; ce n’est pas une note officielle.', ar: 'تدريب على الإنجليزية: استماع وقواعد وقراءة وتحدّث (مستوى B1–B2). أسئلة أصلية، وليست نتيجة رسمية.' },
    note: { fr: 'Pratique libre', ar: 'تدريب حرّ' }
  };
  function enKey() { try { return sessionStorage.getItem(SS_EN); } catch (e) { return null; } }
  function enLock() { try { sessionStorage.removeItem(SS_EN); } catch (e) { } if (EN.url) { URL.revokeObjectURL(EN.url); EN.url = null; } }
  function enFetch() { return fetch('english.enc.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); }); }
  function enUnwrap(code) {
    return enFetch().then(function (b) { return unwrap(code, b); }).then(function (raw) { if (raw) { try { sessionStorage.setItem(SS_EN, b64e(raw)); } catch (e) { } } }).catch(function () { });
  }
  function enXp() { try { var s = JSON.parse(localStorage.getItem('tjq-v2')), id = Object.keys(s.p)[0]; return s.p[id].xp | 0; } catch (e) { return 0; } }
  function enCard(grid) {
    if (!enKey()) return;
    var xp = enXp(), card = el('article', 'et-card');
    card.append(el('div', 'et-ico', '🇬🇧'), el('h3', 'et-h3', EN_T.title), el('p', 'et-small', tr(EN_T.blurb)), el('p', 'et-small et-for', '📘 ' + tr(EN_T.note) + (xp ? ' · ⭐ ' + xp + ' XP' : '')));
    var b = el('button', 'et-btn', '▶ ' + tr(xp ? M.resume : M.play)); b.type = 'button'; b.onclick = function () { view = 'english'; render(); window.scrollTo(0, 0); };
    card.append(b); grid.append(card);
  }
  function renderEnglish(app) {
    var bar = el('div', 'et-gbar'), back = el('button', 'et-btn ghost small', '← ' + tr(M.back)); back.type = 'button';
    back.onclick = function () { if (EN.url) { URL.revokeObjectURL(EN.url); EN.url = null; } view = 'home'; render(); };
    bar.append(back, el('strong', 'et-gt', EN_T.title), el('span', 'et-small', tr(M.preparedBy)));
    var f = el('iframe', 'et-frame'); f.title = EN_T.title;
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-modals allow-downloads'); f.setAttribute('allow', 'microphone');
    var st = el('p', 'et-small', '…'); app.append(bar, st, f);
    var raw = enKey(); if (!raw) { st.textContent = tr(M.fail); return; }
    enFetch().then(function (b) { return openBundle(b64d(raw), b); }).then(function (d) {
      if (view !== 'english' || !f.isConnected) return;
      if (EN.url) URL.revokeObjectURL(EN.url);
      EN.url = URL.createObjectURL(new Blob([d.html], { type: 'text/html' })); f.src = EN.url; st.hidden = true;
    }).catch(function () { st.textContent = tr(M.fail); });
  }

  /* ---------- porte ---------- */
  var fails = 0, busy = false, bundle = null;
  function loadBundle() { return bundle ? Promise.resolve(bundle) : fetch('data.enc.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); }).then(function (b) { bundle = b; return b; }); }
  function setErr(m) { $('etErr').textContent = m ? tr(m) : ''; }
  function unlockWith(raw) { return loadBundle().then(function (b) { return openBundle(raw, b); }).then(function (d) { DATA = d; view = 'home'; render(); }); }
  function onSubmit(e) {
    e.preventDefault(); if (busy) return;
    var code = norm($('etCode').value); if (!code) { setErr(M.empty); return; }
    busy = true; setErr(null); $('etBtn').disabled = true; $('etWait').hidden = false;
    loadBundle().then(function (b) { return unwrap(code, b); }).then(function (raw) {
      if (!raw) return null;
      try { sessionStorage.setItem(SS_KEY, b64e(raw)); } catch (x) { }
      return enUnwrap(code).then(function () { return unlockWith(raw); }).then(function () { return true; });   // ANGLAIS : ouvre aussi english.enc.json
    }).then(function (ok) {
      if (!ok) { fails++; var delay = Math.min(8000, 800 * fails * fails); setErr(M.bad); return new Promise(function (r) { setTimeout(r, delay); }); }
    }).catch(function () { setErr(M.fail); }).then(function () { busy = false; $('etBtn').disabled = false; $('etWait').hidden = true; $('etCode').value = ''; });
  }
  function init() {
    if (!window.crypto || !crypto.subtle) { $('etGate').hidden = false; setErr(M.nocrypto); return; }
    $('etCode').placeholder = tr(M.placeholder);
    $('etForm').addEventListener('submit', onSubmit);
    var k = null; try { k = sessionStorage.getItem(SS_KEY); } catch (e) { }
    if (k) unlockWith(b64d(k)).catch(function () { try { sessionStorage.removeItem(SS_KEY); } catch (e) { } $('etGate').hidden = false; });
    else $('etGate').hidden = false;
    document.addEventListener('langchange', function () { $('etCode').placeholder = tr(M.placeholder); if (DATA && view === 'home') render(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
