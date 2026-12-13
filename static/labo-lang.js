/* Langue du Labo : français par défaut, anglais au choix (bouton « English » / « Français » de la barre du haut).
   Le choix reste dans ce navigateur (localStorage « labo.lang ») et suit aussi la Ville des Maths.
   Chargé tout en haut du <head>, avant le contenu.
   - Texte court : <h2 data-en="Gallery">Galerie</h2> (innerHTML remplacé en anglais).
   - Attributs : data-en-aria-label, data-en-title, data-en-alt, data-en-placeholder, data-en-content.
   - Titre de l'onglet : <html data-title-en="…">.
   - Blocs longs : class="lb-fr" (français seulement) / class="lb-en" (anglais seulement).
   - Dans les scripts : LABO.L('texte français', 'English text'). Aucune donnée n'est envoyée. */
(function () {
  'use strict';
  var d = document, h = d.documentElement, KEY = 'labo.lang', CITY = 'villeDesMaths.v1';
  // Si le stockage du navigateur est bloqué, le choix de langue suit quand même la navigation (window.name)
  function nameLang() { var m = /(?:^|;)labo-lang=(en|fr)(?:;|$)/.exec(window.name || ''); return m ? m[1] : null; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return k === KEY ? nameLang() : null; } }
  function put(k, v) {
    try { localStorage.setItem(k, v); }
    catch (e) { if (k === KEY) { try { window.name = (window.name || '').replace(/(?:^|;)labo-lang=(en|fr)/g, '') + ';labo-lang=' + v; } catch (e2) {} } }
  }
  function syncCity(l) {
    try {
      var s = JSON.parse(get(CITY) || 'null');
      if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
      if (s.lang !== l) { s.lang = l; put(CITY, JSON.stringify(s)); }
    } catch (e) {}
  }
  function cityLang() {
    try { var s = JSON.parse(get(CITY) || 'null'); return s && (s.lang === 'en' || s.lang === 'fr') ? s.lang : null; } catch (e) { return null; }
  }
  function stored() { var s = get(KEY); return s === 'en' || s === 'fr' ? s : null; }

  var lang = null, q = /[?&]lang=(en|fr)(?:&|$)/.exec(location.search);
  if (q) { lang = q[1]; put(KEY, lang); syncCity(lang); }
  if (!lang) lang = stored() || cityLang() || 'fr';
  var en = lang === 'en';

  if (en) {
    h.lang = 'en';
    h.className += (h.className ? ' ' : '') + 'lb-lang-en lb-pending';
    var st = d.createElement('style');
    st.textContent = 'html.lb-pending body{visibility:hidden}';
    (d.head || h).appendChild(st);
  }
  // Blocs propres à une langue (toujours actifs, même sans JS pour le français)
  var st2 = d.createElement('style');
  st2.textContent = 'html:not(.lb-lang-en) .lb-en{display:none!important}html.lb-lang-en .lb-fr{display:none!important}';
  (d.head || h).appendChild(st2);

  var ATTRS = ['aria-label', 'title', 'alt', 'placeholder', 'content'];
  function apply(root) {
    if (!en) return;
    root = root || d;
    var t = h.getAttribute('data-title-en');
    if (t) d.title = t;
    var els = root.querySelectorAll ? root.querySelectorAll('[data-en]') : [];
    for (var i = 0; i < els.length; i++) { els[i].innerHTML = els[i].getAttribute('data-en'); els[i].removeAttribute('data-en'); }
    for (var a = 0; a < ATTRS.length; a++) {
      var n = 'data-en-' + ATTRS[a], list = root.querySelectorAll ? root.querySelectorAll('[' + n + ']') : [];
      for (var j = 0; j < list.length; j++) { list[j].setAttribute(ATTRS[a], list[j].getAttribute(n)); list[j].removeAttribute(n); }
    }
  }
  function reveal() { h.className = h.className.replace(/\s*\blb-pending\b/g, ''); }
  function paintButtons() {
    var bs = d.querySelectorAll('[data-lb-lang]');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      b.setAttribute('lang', en ? 'fr' : 'en');
      b.setAttribute('aria-label', en ? 'Lire le site en français' : 'Read this site in English');
      b.innerHTML = '<span aria-hidden="true">🌐</span> ' + (en ? 'Français' : 'English');
    }
  }
  function set(l) {
    if (l !== 'en' && l !== 'fr') return;
    put(KEY, l); syncCity(l);
    var url = location.href.replace(/([?&])lang=(en|fr)(&|$)/, function (m, a, b, c) { return c ? a : ''; }).replace(/\?$/, '');
    if (url === location.href) { if (l !== lang) location.reload(); return; }
    location.replace(url);
  }
  window.LABO = {
    lang: lang, en: en,
    L: function (fr, eng) { return en && eng != null ? eng : fr; },
    apply: apply, set: set,
    toggle: function () { set(en ? 'fr' : 'en'); }
  };
  function ready() { apply(); paintButtons(); reveal(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready); else ready();
  setTimeout(reveal, 2500); // jamais de page blanche, même si un script plante
  d.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-lb-lang]') : null;
    if (b) { e.preventDefault(); window.LABO.toggle(); }
  });
  // Retour arrière (cache du navigateur) après un changement de langue ailleurs : recharger dans la bonne langue
  window.addEventListener('pageshow', function (e) { var s = stored(); if (e.persisted && s && s !== lang) location.reload(); });
})();
