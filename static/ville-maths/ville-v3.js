/* Ville des Maths 3D — v3 (aperçu local) : barre de mission, guides, qualité graphique.
   Personnages et dialogues procéduraux ; aucune donnée personnelle. */
(function () {
  'use strict';
  const V = window.__ville;
  if (!V || !V.v3) return;
  const H = V.v3;
  const { tr, esc, missionsOf } = H;
  const isLocked = (m) => H.isLocked(m);
  const markers = () => H.markers();
  const PLACES = V.places;
  const TAU = Math.PI * 2;
  const car = new Proxy({}, { get: (_, k) => V.car[k] });
  const save = new Proxy({}, { get: (_, k) => k === 'mode' ? H.mode() : V.save[k] });
  const active = new Proxy({}, { get: (_, k) => { const a = H.activeInfo(); return a ? a[k] : undefined; }, getPrototypeOf: () => null });
  // `active` truthiness handled via act()
  const act = () => H.activeInfo();
  const gpsTarget = new Proxy({}, { get: (_, k) => { const g = H.gpsTarget; return g ? PLACES[g][k] : undefined; } });
  const curRoute = new Proxy({}, { get: (_, k) => k === 'l' ? H.routeLen : undefined });
  const overlayOpen = () => H.overlayOpen();
  const speed = () => H.speed();
  const toast = (t, ms) => H.toast(t, ms);
  const v3d = new Proxy({}, { get: (_, k) => { const r = H.v3d; return r ? (typeof r[k] === 'function' ? r[k].bind(r) : r[k]) : undefined; }, set: () => true });
  const resize = () => {};
  const cv = null, cv3 = null;

  const EN = () => H.isEN();
  const T = (fr, en) => EN() ? en : fr;
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Qualité graphique ---------- */
  const QKEY = 'ville3d-quality';
  let qPref = 'auto';
  try { const s = localStorage.getItem(QKEY); if (s === 'low' || s === 'high' || s === 'auto') qPref = s; } catch (_) {}
  const cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
  const coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
  let autoLow = cores <= 4 || mem <= 3;
  let effLow = false;
  function applyQuality() {
    effLow = qPref === 'low' || (qPref === 'auto' && autoLow);
    if (H.v3d) H.v3d.setQuality(effLow ? 'low' : 'high');
    H.setLow(effLow);
    document.body.classList.toggle('v3-low', effLow);
    const b = $('#bQual');
    if (b) {
      b.textContent = qPref === 'auto' ? (effLow ? '⚙️−' : '⚙️') : qPref === 'low' ? '🔋' : '✨';
      const lbl = qPref === 'auto' ? 'Auto' + (effLow ? T(' (éco)', ' (eco)') : '') : qPref === 'low' ? T('Éco', 'Eco') : T('Élevée', 'High');
      b.title = T('Qualité graphique : ', 'Graphics quality: ') + lbl;
      b.setAttribute('aria-label', b.title);
    }
    if (typeof resize === 'function') { try { resize(); } catch (_) {} }
  }
  const _resize = resize;
  const resizeUnused = function () {
    _resize();
    if (effLow) {
      const d = Math.min(window.devicePixelRatio || 1, 1.25);
      if (d < dpr) {
        dpr = d; cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
        if (cv3) { cv3.width = Math.round(cssW * dpr); cv3.height = Math.round(cssH * dpr); }
      }
    }
  };
  const qBtn = document.createElement('button');
  qBtn.className = 'ib'; qBtn.id = 'bQual'; qBtn.type = 'button';
  qBtn.addEventListener('click', () => {
    qPref = qPref === 'auto' ? 'high' : qPref === 'high' ? 'low' : 'auto';
    try { localStorage.setItem(QKEY, qPref); } catch (_) {}
    applyQuality();
    toast(T('Qualité graphique : ', 'Graphics quality: ') + (qPref === 'auto' ? 'Auto' : qPref === 'low' ? T('Éco (plus fluide)', 'Eco (smoother)') : T('Élevée', 'High')), 1600);
  });
  const bTime = $('#bTime'); if (bTime && bTime.parentNode) bTime.parentNode.insertBefore(qBtn, bTime.nextSibling);

  let fpsAcc = 0, fpsN = 0, slowWins = 0, lastT = performance.now();
  function watchFps(now) {
    const dt = now - lastT; lastT = now;
    if (H.playing && dt < 250) { fpsAcc += dt; fpsN++; }
    if (fpsN >= 90) {
      const fps = 1000 / (fpsAcc / fpsN); fpsAcc = 0; fpsN = 0;
      if (qPref === 'auto' && !autoLow && fps < 27) { if (++slowWins >= 2) { autoLow = true; applyQuality(); } }
      else slowWins = 0;
      window.__v3fps = Math.round(fps);
    }
    requestAnimationFrame(watchFps);
  }
  requestAnimationFrame(watchFps);

  /* ---------- Barre de mission ---------- */
  const style = document.createElement('style');
  style.textContent = `
#obj.v3bar{display:flex;align-items:center;gap:10px;text-align:left;padding:7px 12px 7px 8px}
#obj.v3bar .v3arrow{flex:none;width:38px;height:38px;border-radius:50%;background:rgba(25,195,166,.18);border:1.5px solid rgba(25,195,166,.7);display:grid;place-items:center}
#obj.v3bar .v3arrow span{display:grid}
#obj.v3bar .v3arrow svg{width:24px;height:24px}
#obj.v3bar .v3body{flex:1;min-width:0}
#obj.v3bar .v3title{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13.5px}
#obj.v3bar .v3sub{font-size:12px;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#obj.v3bar .v3prog{height:5px;border-radius:99px;background:rgba(255,255,255,.16);margin-top:4px;overflow:hidden}
#obj.v3bar .v3prog i{display:block;height:100%;background:linear-gradient(90deg,#19c3a6,#ffd23f);transition:width .25s}
#obj.v3bar .v3dist{flex:none;font-weight:800;font-variant-numeric:tabular-nums;color:#9fe8d9;font-size:13px;text-align:right}
#obj.v3bar .v3dist small{display:block;font-weight:600;font-size:10.5px;color:#cfd6ee}
#npcDlg{position:absolute;z-index:6;left:50%;bottom:calc(118px + env(safe-area-inset-bottom));transform:translateX(-50%) translateY(12px);width:min(520px,calc(100vw - 24px));display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:16px;background:rgba(16,22,48,.92);border:1.5px solid rgba(255,210,63,.55);color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;font:500 14px/1.4 system-ui,sans-serif}
#npcDlg.on{opacity:1;transform:translateX(-50%) translateY(0);pointer-events:auto}
#npcDlg .npcAva{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:24px;border:2px solid rgba(255,255,255,.7)}
#npcDlg .npcName{font-weight:800;color:#ffd23f;font-size:13px;margin-bottom:2px}
#npcDlg .npcTxt{min-height:1.4em}
#npcDlg .npcNext{margin-top:6px;font-size:12px;opacity:.8}
@media (max-width:760px){
 #obj.v3bar{gap:7px;padding:5px 9px 5px 6px}
 #obj.v3bar .v3arrow{width:32px;height:32px}
 #obj.v3bar .v3title{font-size:12.5px}
 #npcDlg{bottom:calc(215px + env(safe-area-inset-bottom));font-size:13px}
 #obj.v3bar .v3title{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
}`;
  document.head.appendChild(style);

  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L20 20 L12 15.5 L4 20 Z" fill="#19c3a6" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  let missionStart = null, lastActiveId = null;
  const fmtDist = (m) => m >= 1000 ? (m / 1000).toFixed(1).replace('.', EN() ? '.' : ',') + ' km' : Math.round(m / 10) * 10 + ' m';

  function nextTarget() {
    const A0 = act();
    if (A0) return PLACES[A0.dest];
    if (H.gpsTarget) return PLACES[H.gpsTarget];
    if (save.mode !== 'story') return null;
    let best = null, bd = Infinity;
    for (const mk of markers()) {
      if (mk.lib || mk.locked) continue;
      const d = Math.hypot(mk.x - car.x, mk.y - car.y);
      if (d < bd) { bd = d; best = mk; }
    }
    return best ? { mx: best.x, my: best.y, name: best.m.title } : null;
  }

  function paintHud() {
    const o = $('#obj');
    const tp = nextTarget();
    if (!tp || !H.playing) { o.classList.remove('v3bar'); o.__h = null; return; }
    const A = act();
    const aid = A ? A.id + ':' + A.mode : null;
    if (aid !== lastActiveId) { lastActiveId = aid; missionStart = null; }
    const dist = H.routeLen != null && (A || H.gpsTarget) ? H.routeLen : Math.hypot(tp.mx - car.x, tp.my - car.y);
    let rel = Math.atan2(tp.my - car.y, tp.mx - car.x) - car.a;
    while (rel > Math.PI) rel -= TAU; while (rel < -Math.PI) rel += TAU;
    const deg = (rel * 180 / Math.PI).toFixed(0);
    let title, sub, prog = null, distLbl = '';
    if (A) {
      if (missionStart == null) missionStart = Math.max(dist, 1);
      prog = clamp(1 - dist / missionStart, 0, 1);
      const d = PLACES[A.dest];
      const tag = A.mode === 'duel' ? '⚔️ ' : A.mode === 'infinite' ? '♾️ ' : A.mode === 'daily' ? `📅 ${A.dailyIdx + 1}/3 · ` : '';
      const left = Math.max(0, Math.ceil(A.limit - A.time));
      title = `${tag}${A.icon} ${esc(A.title)}`;
      sub = `${T('Direction', 'Head to')} <b>${esc(d.name)}</b>` + (left > 0 ? ` · ⏱ ${left} s` : '');
      distLbl = T('restant', 'left');
    } else if (H.gpsTarget) {
      title = `GPS · <b>${esc(tp.name)}</b>`; sub = T('Suis la flèche', 'Follow the arrow');
    } else {
      const DI = H.deptInfo(), ms = H.levelMissions();
      title = `${T('Prochaine mission', 'Next mission')} · ${esc(tp.name)}`;
      sub = `${DI.icon} ${DI.short} · ${DI.lv} · ${ms.filter(m => m.done).length}/${ms.length} missions`;
    }
    o.classList.add('v3bar');
    const html = `<div class="v3arrow"><span style="transform:rotate(${deg}deg)">${ARROW}</span></div><div class="v3body"><div class="v3title">${title}</div><div class="v3sub">${sub}</div>${prog != null ? `<div class="v3prog"><i style="width:${Math.round(prog * 100)}%"></i></div>` : ''}</div><div class="v3dist">${fmtDist(dist)}<small>${distLbl || '&nbsp;'}</small></div>`;
    if (o.__h !== html || !o.firstElementChild || !o.firstElementChild.classList.contains('v3arrow')) { o.innerHTML = html; o.__h = html; }
  }
  let lastEN = null;
  function hudLoop() { try { paintHud(); const e = EN(); if (e !== lastEN) { lastEN = e; applyQuality(); } } catch (e) { if (!window.__v3err) { window.__v3err = String(e); console.warn('v3 hud', e); } } requestAnimationFrame(hudLoop); }
  requestAnimationFrame(hudLoop);

  /* ---------- Guides (PNJ) ---------- */
  const GUIDES = [
    { key: 'mairie', dx: -70, col: [0.95, 0.55, 0.18], skin: [0.93, 0.76, 0.58], hair: [0.20, 0.45, 0.62], ico: '🧭', bg: '#f08a2e', fr: 'Guide de la ville', en: 'City guide' },
    { key: 'college', dx: 70, col: [0.18, 0.66, 0.62], skin: [0.62, 0.42, 0.30], hair: [0.85, 0.30, 0.45], ico: '🔬', bg: '#19a89e', fr: 'Animatrice du club sciences', en: 'Science club leader' },
    { key: 'stade', dx: -70, col: [0.36, 0.40, 0.86], skin: [0.86, 0.66, 0.48], hair: [0.25, 0.18, 0.14], ico: '📐', bg: '#5b66db', fr: 'Coach de géométrie', en: 'Geometry coach' }
  ];
  for (const g of GUIDES) { const p = PLACES[g.key]; g.x = p.mx + g.dx; g.y = p.my + 34; g.ph = Math.random() * 6; g.near = false; }

  const dlg = document.createElement('div');
  dlg.id = 'npcDlg'; dlg.setAttribute('role', 'status'); dlg.setAttribute('aria-live', 'polite');
  dlg.innerHTML = '<div class="npcAva"></div><div style="flex:1;min-width:0"><div class="npcName"></div><div class="npcTxt"></div><div class="npcNext"></div></div>';
  document.body.appendChild(dlg);
  let dlgUntil = 0, typeT = null, cooldown = 0, wasResult = false, missionDoneFlag = false;
  const talked = new Set();

  function nextMissionInfo() {
    if (save.mode !== 'story') return null;
    const ms = H.levelMissions().filter(m => !m.done && !m.locked);
    return ms[0] || null;
  }
  function lineFor(done) {
    const nm = nextMissionInfo();
    if (!nm) return T('Bravo, toutes les missions de ce palier sont réussies ! Essaie un autre département ou le mode Infini.', 'Well done, every mission in this tier is complete! Try another department or Infinite mode.');
    const place = PLACES[nm.place].name;
    const lines = done ? [
      T(`Bien joué pour la mission précédente ! Prochaine étape : « ${nm.title} », la balise près de ${place}.`, `Nice work on the last mission! Next stop: “${nm.title}”, the beacon near the ${place}.`),
      T(`Tu progresses bien ! Va voir la balise de ${place} pour « ${nm.title} ».`, `You are doing well! Head to the beacon at the ${place} for “${nm.title}”.`)
    ] : [
      T(`Salut ! La prochaine mission est « ${nm.title} ». Suis la flèche jusqu’à la balise près de ${place}.`, `Hi! The next mission is “${nm.title}”. Follow the arrow to the beacon near the ${place}.`),
      T(`Besoin d’un indice ? Lis bien l’énoncé, puis vérifie ton calcul avant de valider. Prochaine mission : « ${nm.title} ».`, `Need a tip? Read the problem carefully, then check your calculation before you confirm. Next mission: “${nm.title}”.`),
      T(`Astuce : la Bibliothèque a une fiche pour chaque notion. Ensuite, direction « ${nm.title} » !`, `Tip: the Library has a card for every idea. Then head to “${nm.title}”!`)
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  function showDialogue(g, done) {
    const txt = lineFor(done);
    dlg.querySelector('.npcAva').textContent = g.ico;
    dlg.querySelector('.npcAva').style.background = g.bg;
    dlg.querySelector('.npcName').textContent = T(g.fr, g.en);
    const el = dlg.querySelector('.npcTxt');
    dlg.querySelector('.npcNext').textContent = T('Touchez pour fermer', 'Tap to close');
    dlg.classList.add('on');
    clearInterval(typeT);
    let i = 0; el.textContent = '';
    typeT = setInterval(() => { i += 2; el.textContent = txt.slice(0, i); if (i >= txt.length) clearInterval(typeT); }, 28);
    dlgUntil = performance.now() + 7500 + txt.length * 30;
  }
  function hideDialogue() { dlg.classList.remove('on'); clearInterval(typeT); }
  dlg.addEventListener('click', hideDialogue);

  function tickNpc(now) {
    requestAnimationFrame(tickNpc);
    const resOpen = !$('#result').classList.contains('hidden');
    if (wasResult && !resOpen) missionDoneFlag = true;
    wasResult = resOpen;
    if (!H.playing || overlayOpen()) { if (dlg.classList.contains('on')) hideDialogue(); return; }
    if (dlg.classList.contains('on') && now > dlgUntil) hideDialogue();
    for (const g of GUIDES) g.near = Math.hypot(g.x - car.x, g.y - car.y) < 150;
    if (act()) { missionDoneFlag = false; return; }
    if (missionDoneFlag && now > cooldown) {
      missionDoneFlag = false;
      let g = GUIDES[0], bd = Infinity;
      for (const q of GUIDES) { const d = Math.hypot(q.x - car.x, q.y - car.y); if (d < bd) { bd = d; g = q; } }
      showDialogue(g, true); cooldown = now + 12000;
      return;
    }
    if (now > cooldown && speed() < 120) {
      const g = GUIDES.find(q => q.near && !talked.has(q));
      if (g) { talked.add(g); showDialogue(g, false); cooldown = now + 10000; }
    }
  }
  requestAnimationFrame(tickNpc);

  window.__v3guides = GUIDES;
  applyQuality();
  window.__v3 = { get quality() { return { pref: qPref, low: effLow }; }, guides: GUIDES, showGuide(i = 0, done = false) { showDialogue(GUIDES[i], done); }, get dlgOpen() { return dlg.classList.contains('on'); }, get fps() { return window.__v3fps; } };
})();
