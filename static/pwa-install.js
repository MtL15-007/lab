/* Le Labo — application « Jeux éducatifs » : bouton d'installation discret + enregistrement du service worker (PWA).
   Aucune donnée personnelle, aucun suivi, aucun stockage.
   - Enregistre /sw.js (jamais depuis /etude/).
   - Le bouton « 📲 Installer l'app » / « 📲 Install App » n'apparaît que sur les pages des jeux éducatifs :
     /jeux/, /ville-maths/, /sciences/mots-fleches/, /enigmes, /echecs/robot (sans .html, la forme servie par le serveur ;
     les anciennes adresses en .html restent acceptées).
   - iPhone/iPad : une carte fixée en bas de l'écran (toujours visible) explique « Partager → Sur l'écran d'accueil ».
   - Android/Chrome : la fenêtre d'installation du navigateur est ouverte d'abord, le bouton ne disparaît que si l'installation est acceptée.
   - Caché si le site tourne déjà comme application installée, et après l'installation. */
(function () {
  'use strict';
  var d = document, w = window, p = location.pathname;
  if (p === '/etude' || p.indexOf('/etude/') === 0) return;
  var local = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && local) {
    var reg = function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); };
    if (d.readyState === 'complete') reg(); else w.addEventListener('load', reg);
  }
  var retry = d.getElementById('retry');
  if (retry) retry.addEventListener('click', function () { location.reload(); });

  var GAMES = ['/jeux', '/jeux/', '/jeux/index.html', '/ville-maths', '/ville-maths/', '/ville-maths/index.html', '/sciences/mots-fleches', '/sciences/mots-fleches/', '/sciences/mots-fleches/index.html', '/enigmes', '/enigmes/', '/enigmes.html', '/echecs/robot', '/echecs/robot/', '/echecs/robot.html'];
  if (GAMES.indexOf(p) === -1) return;

  function isEN() {
    if (w.LABO && w.LABO.lang) return w.LABO.lang === 'en';
    if (d.documentElement.lang === 'en') return true;
    try { var s = JSON.parse(localStorage.getItem('villeDesMaths.v1') || 'null'); if (s && s.lang === 'en') return true; } catch (e) {}
    try { if (localStorage.getItem('labo.lang') === 'en') return true; } catch (e) {}
    return false;
  }
  function standalone() {
    try { if (w.matchMedia && w.matchMedia('(display-mode: standalone)').matches) return true; } catch (e) {}
    return w.navigator.standalone === true;
  }
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  if (standalone()) return;

  var deferred = null, wrap = null, btn = null, mode = null;
  var sheet = null, backdrop = null, closeBtn = null, lastFocus = null;

  var T = {
    fr: {
      btn: '📲 Installer l\u2019app', aria: 'Installer les jeux éducatifs du Labo comme application',
      title: 'Installer les jeux du Labo', close: 'Fermer',
      s1: 'Touche le bouton <b>Partager</b> (<span aria-hidden="true">⬆️</span>) en bas de Safari.',
      s2: 'Choisis <b>« Sur l\u2019écran d\u2019accueil »</b> puis <b>« Ajouter »</b>.',
      note: '(Si tu viens d\u2019une autre appli, ouvre d\u2019abord ce lien dans Safari.)'
    },
    en: {
      btn: '📲 Install App', aria: 'Install the Labo educational games as an app',
      title: 'Install the Labo games', close: 'Close',
      s1: 'Tap the <b>Share</b> button (<span aria-hidden="true">⬆️</span>) at the bottom of Safari.',
      s2: 'Choose <b>\u201cAdd to Home Screen\u201d</b>, then <b>\u201cAdd\u201d</b>.',
      note: '(If opened inside another app, open this link in Safari first.)'
    }
  };
  function t() { return isEN() ? T.en : T.fr; }

  function css() {
    if (d.getElementById('pwa-install-css')) return;
    var s = d.createElement('style');
    s.id = 'pwa-install-css';
    s.textContent =
      '.pwa-install{display:inline-flex;flex-direction:column;align-items:flex-start;gap:6px;margin:0 0 0 10px;vertical-align:middle;font:600 13px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.pwa-install[hidden]{display:none!important}' +
      '.pwa-install-btn{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:5px 11px;background:transparent;color:inherit;border:1.5px solid currentColor;border-radius:6px;font:inherit;cursor:pointer;opacity:.9;white-space:nowrap}' +
      '.pwa-install-btn:hover,.pwa-install-btn:focus-visible{opacity:1;background:rgba(232,163,61,.28);outline:2px solid #e8a33d;outline-offset:2px}' +
      '.pwa-install-float{position:fixed;z-index:40;left:calc(10px + env(safe-area-inset-left));bottom:calc(10px + env(safe-area-inset-bottom));margin:0;padding:4px;border-radius:8px;background:rgba(19,24,39,.96);color:#eef2ff;border:1px solid #33405f;box-shadow:0 4px 14px rgba(0,0,0,.18)}' +
      '.pwa-install-float .pwa-install-btn{min-height:30px;font-size:12px}' +
      '.pwa-install-card{display:flex;margin:10px 0 0;color:#eef2ff}' +
      '.pwa-sheet-bg{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.6)}' +
      '.pwa-sheet-bg[hidden],.pwa-sheet[hidden]{display:none!important}' +
      '.pwa-sheet{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9999;max-width:460px;margin:0 auto;box-sizing:border-box;padding:18px 18px 16px;background:#131827;color:#eef2ff;border:1px solid #33405f;border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.3);font:500 15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:start}' +
      '.pwa-sheet-title{margin:0 44px 10px 0;font:800 18px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.pwa-sheet ol{margin:0 0 10px;padding-inline-start:22px}' +
      '.pwa-sheet li{margin:0 0 6px}' +
      '.pwa-sheet-note{margin:0;font-size:13px;color:#9aa8c7}' +
      '.pwa-sheet-close{position:absolute;top:8px;right:8px;width:38px;height:38px;border:1.5px solid #33405f;border-radius:50%;background:#1a2236;color:#eef2ff;font:700 22px/1 system-ui,sans-serif;cursor:pointer}' +
      '.pwa-sheet-close:hover,.pwa-sheet-close:focus-visible{background:#e8a33d;color:#0b0d14;outline:2px solid #e8a33d;outline-offset:2px}' +
      '@media print{.pwa-install,.pwa-sheet,.pwa-sheet-bg{display:none!important}}';
    (d.head || d.documentElement).appendChild(s);
  }
  function labels() {
    var L = t(), en = isEN();
    if (btn) { btn.textContent = L.btn; btn.setAttribute('aria-label', L.aria); }
    if (wrap) wrap.setAttribute('lang', en ? 'en' : 'fr');
    if (sheet) {
      sheet.setAttribute('lang', en ? 'en' : 'fr');
      sheet.querySelector('.pwa-sheet-title').textContent = L.title;
      sheet.querySelector('.s1').innerHTML = L.s1;
      sheet.querySelector('.s2').innerHTML = L.s2;
      sheet.querySelector('.pwa-sheet-note').textContent = L.note;
      closeBtn.setAttribute('aria-label', L.close);
    }
  }
  function buildSheet() {
    if (sheet) return;
    backdrop = d.createElement('div');
    backdrop.className = 'pwa-sheet-bg';
    backdrop.id = 'pwaSheetBg';
    backdrop.hidden = true;
    sheet = d.createElement('div');
    sheet.className = 'pwa-sheet';
    sheet.id = 'pwaSheet';
    sheet.hidden = true;
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'pwaSheetTitle');
    sheet.innerHTML = '<button type="button" class="pwa-sheet-close">\u00d7</button>' +
      '<p class="pwa-sheet-title" id="pwaSheetTitle"></p>' +
      '<ol><li class="s1"></li><li class="s2"></li></ol>' +
      '<p class="pwa-sheet-note"></p>';
    closeBtn = sheet.querySelector('.pwa-sheet-close');
    d.body.appendChild(backdrop);
    d.body.appendChild(sheet);
    closeBtn.addEventListener('click', closeSheet);
    backdrop.addEventListener('click', closeSheet);
    d.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.key === 'Esc') && sheet && !sheet.hidden) closeSheet(); });
  }
  function openSheet() {
    buildSheet();
    labels();
    lastFocus = d.activeElement;
    backdrop.hidden = false;
    sheet.hidden = false;
    if (btn) btn.setAttribute('aria-expanded', 'true');
    try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); }
  }
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    backdrop.hidden = true;
    if (btn) { btn.setAttribute('aria-expanded', 'false'); try { btn.focus({ preventScroll: true }); } catch (e) {} }
  }
  function build() {
    if (wrap) return;
    css();
    wrap = d.createElement('div');
    wrap.className = 'pwa-install';
    wrap.id = 'pwaInstall';
    btn = d.createElement('button');
    btn.type = 'button';
    btn.className = 'pwa-install-btn';
    wrap.appendChild(btn);
    var foot = d.querySelector('body > footer') || d.querySelector('footer');
    var startCard = !foot && d.querySelector('#start .card'); // Ville des Maths : pas de pied de page, on place le bouton dans la carte d'accueil
    if (foot) foot.appendChild(wrap);
    else if (startCard) { wrap.className += ' pwa-install-card'; startCard.appendChild(wrap); }
    else { wrap.className += ' pwa-install-float'; d.body.appendChild(wrap); }
    btn.addEventListener('click', function () {
      if (mode === 'prompt' && deferred) {
        var ev = deferred; deferred = null;
        var pr;
        try { pr = ev.prompt(); } catch (e) {} // d'abord : la fenêtre d'installation, dans le geste de l'utilisateur
        Promise.resolve(pr).then(function () { return ev.userChoice; }).then(function (choice) {
          if (choice && choice.outcome === 'accepted') hide();
          else if (wrap) wrap.hidden = false; // annulé : le bouton reste disponible
        }, function () { if (wrap) wrap.hidden = false; });
      } else if (mode === 'ios') {
        openSheet();
      }
    });
    labels();
  }
  function show(m) {
    if (standalone()) return;
    mode = m;
    var add = function () { build(); wrap.hidden = false; labels(); if (m === 'ios') { btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-controls', 'pwaSheet'); btn.setAttribute('aria-expanded', 'false'); } };
    if (d.body) add(); else d.addEventListener('DOMContentLoaded', add);
  }
  function hide() { if (wrap) wrap.hidden = true; closeSheet(); }

  w.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    show('prompt');
  });
  w.addEventListener('appinstalled', function () { deferred = null; hide(); });
  if (isIOS() && !standalone()) {
    var iosCheck = function () { if (!deferred) show('ios'); };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iosCheck); else iosCheck();
  }
})();
