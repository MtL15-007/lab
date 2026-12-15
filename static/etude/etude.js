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
  function loadProg() { try { var x = JSON.parse(localStorage.getItem(PROG_KEY)); return x && x.l ? x : { l: {} }; } catch (e) { return { l: {} }; } }
  function saveProg(p) { try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch (e) { } }
  function gameState(g) {
    try { var s = JSON.parse(localStorage.getItem(g.key)); var d = s && s.done ? Object.keys(s.done).filter(function (k) { return s.done[k]; }).length : 0; var p = 0; if (s && s.pts) Object.keys(s.pts).forEach(function (k) { p += s.pts[k] || 0; }); return { done: d, pts: p }; }
    catch (e) { return { done: 0, pts: 0 }; }
  }

  /* ---------- rendu ---------- */
  var DATA = null, view = 'home', current = null, blobUrl = null;
  var M = CFG.msgs || {};
  function render() {
    if (!DATA) return;
    var app = $('etApp'); app.replaceChildren();
    $('etGate').hidden = true; app.hidden = false;
    if (view === 'game') return renderGame(app);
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
    var allLessons = []; C.subjects.forEach(function (s) { (s.groups || []).forEach(function (g) { if (g.track !== 'biof') g.lessons.forEach(function (l) { allLessons.push(l); }); }); });
    var mastered = allLessons.filter(function (l) { return prog.l[l.id] === 2; }).length;

    var head = el('header', 'et-head');
    head.append(el('p', 'et-kicker', tr(C.kicker)), el('h1', 'et-h1', tr(C.title)), el('p', 'et-lead', tr(C.intro)));
    var note = el('p', 'et-made', '🎁 ' + tr(C.madeBy)); head.append(note);
    var bar = el('div', 'et-row');
    bar.append(el('span', 'et-chip', '✅ ' + mastered + ' / ' + allLessons.length + ' ' + tr(M.mastered)));
    var lock = el('button', 'et-btn ghost', '🔒 ' + tr(M.lock)); lock.type = 'button'; lock.onclick = function () { try { sessionStorage.removeItem(SS_KEY); } catch (e) { } DATA = null; app.hidden = true; app.replaceChildren(); $('etGate').hidden = false; $('etCode').value = ''; $('etCode').focus(); };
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
        grp.lessons.forEach(function (l) {
          if (l.sec && tr(l.sec) !== lastSec) { lastSec = tr(l.sec); var sh = el('li', 'et-sec-h', lastSec); sh.setAttribute('role', 'presentation'); ul.append(sh); }
          var li = el('li', 'et-lesson'), tt = el('div', 'et-lt');
          var lab = lessonLabel(l), mt = el('span', 'et-ltitle', lab.main); mt.setAttribute('data-l', lab.lang); mt.dir = lab.dir; tt.append(mt);
          if (lab.sub) { var a = el('span', 'et-lar', lab.sub); a.setAttribute('data-l', 'ar'); a.dir = 'rtl'; tt.append(a); }
          li.append(tt);
          var g = l.game && C.games.filter(function (x) { return x.id === l.game; })[0];
          if (g) { var pg = el('button', 'et-btn small', '🎮 ' + tr(M.play)); pg.type = 'button'; pg.onclick = function () { openGame(g); }; li.append(pg); }
          var sb = el('button', 'et-status s' + (prog.l[l.id] || 0)); sb.type = 'button';
          sb.textContent = tr(M.status[prog.l[l.id] || 0]);
          sb.setAttribute('aria-label', tr(M.statusFor) + ' ' + lab.main + ' : ' + sb.textContent);
          sb.onclick = function () { var p = loadProg(); p.l[l.id] = ((p.l[l.id] || 0) + 1) % 3; saveProg(p); var open = openState(); render(); restoreState(open); };
          li.append(sb);
          if (l.plus && l.plus.length) li.append(plusBlock(l.plus));
          ul.append(li);
        });
        gd.append(ul); d.append(gd);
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
    rs.append(rb, document.createTextNode(' ' + tr(M.localOnly))); app.append(rs);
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
      return unlockWith(raw).then(function () { return true; });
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
