/* Le Labo — bouton d'installation discret + enregistrement du service worker (PWA).
   Aucune donnée personnelle, aucun suivi, aucun stockage.
   - Enregistre /sw.js (jamais depuis /etude/).
   - Affiche « 📲 Installer l'app » / « 📲 Install App » seulement quand le navigateur permet l'installation
     (beforeinstallprompt), ou sur iPhone/iPad avec une petite astuce « Partager → Sur l'écran d'accueil ».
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

  var deferred = null, wrap = null, btn = null, tip = null, mode = null;

  function css() {
    if (d.getElementById('pwa-install-css')) return;
    var s = d.createElement('style');
    s.id = 'pwa-install-css';
    s.textContent =
      '.pwa-install{display:inline-flex;flex-direction:column;align-items:flex-start;gap:6px;margin:0 0 0 10px;vertical-align:middle;font:600 13px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.pwa-install[hidden]{display:none!important}' +
      '.pwa-install-btn{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:5px 11px;background:transparent;color:inherit;border:1.5px solid currentColor;border-radius:6px;font:inherit;cursor:pointer;opacity:.9;white-space:nowrap}' +
      '.pwa-install-btn:hover,.pwa-install-btn:focus-visible{opacity:1;background:rgba(232,163,61,.28);outline:2px solid #e8a33d;outline-offset:2px}' +
      '.pwa-install-tip{max-width:280px;padding:8px 10px;border-radius:6px;background:#fff;color:#141414;border:1.5px solid #141414;font-weight:500;text-align:start}' +
      '.pwa-install-tip[hidden]{display:none!important}' +
      '.pwa-install-float{position:fixed;z-index:40;left:calc(10px + env(safe-area-inset-left));bottom:calc(10px + env(safe-area-inset-bottom));margin:0;padding:4px;border-radius:8px;background:rgba(243,239,230,.94);color:#141414;box-shadow:0 4px 14px rgba(0,0,0,.18)}' +
      '.pwa-install-float .pwa-install-btn{min-height:30px;font-size:12px}' +
      '.pwa-install-card{display:flex;margin:10px 0 0;color:#1a2140}' +
      '@media print{.pwa-install{display:none!important}}';
    (d.head || d.documentElement).appendChild(s);
  }
  function labels() {
    var en = isEN();
    if (btn) {
      btn.textContent = en ? '📲 Install App' : '📲 Installer l\u2019app';
      btn.setAttribute('aria-label', en ? 'Install Le Labo as an app' : 'Installer Le Labo comme application');
    }
    if (tip) tip.textContent = en
      ? 'To install: tap Share, then \u201cAdd to Home Screen\u201d.'
      : 'Pour installer : touche Partager, puis « Sur l\u2019écran d\u2019accueil ».';
    if (wrap) wrap.setAttribute('lang', en ? 'en' : 'fr');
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
    tip = d.createElement('p');
    tip.className = 'pwa-install-tip';
    tip.id = 'pwaInstallTip';
    tip.hidden = true;
    tip.setAttribute('role', 'status');
    btn.setAttribute('aria-controls', 'pwaInstallTip');
    wrap.appendChild(btn);
    wrap.appendChild(tip);
    var foot = d.querySelector('body > footer') || d.querySelector('footer');
    var startCard = !foot && d.querySelector('#start .card'); // Ville des Maths : pas de pied de page, on place le bouton dans la carte d'accueil
    if (foot) foot.appendChild(wrap);
    else if (startCard) { wrap.className += ' pwa-install-card'; startCard.appendChild(wrap); }
    else { wrap.className += ' pwa-install-float'; d.body.appendChild(wrap); }
    btn.addEventListener('click', function () {
      if (mode === 'prompt' && deferred) {
        var ev = deferred; deferred = null;
        hide();
        try { ev.prompt(); } catch (e) {}
        if (ev.userChoice && ev.userChoice.then) ev.userChoice.then(function () {}, function () {});
      } else if (mode === 'ios') {
        tip.hidden = !tip.hidden;
        btn.setAttribute('aria-expanded', tip.hidden ? 'false' : 'true');
      }
    });
    labels();
  }
  function show(m) {
    if (standalone()) return;
    mode = m;
    var add = function () { build(); wrap.hidden = false; labels(); };
    if (d.body) add(); else d.addEventListener('DOMContentLoaded', add);
  }
  function hide() { if (wrap) wrap.hidden = true; }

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
