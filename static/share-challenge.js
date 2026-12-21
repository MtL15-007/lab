/* Bouton « Défier un ami » — Le Labo. Aucun SDK externe, aucun suivi, aucun paramètre de suivi.
   navigator.share (Web Share API) si disponible, sinon copie du texte + lien canonique dans le presse-papiers,
   avec un message de confirmation accessible (aria-live="polite"). Annuler la feuille de partage ne fait rien. */
(function () {
  'use strict';
  if (window.ShareChallenge) return;
  var TOAST = {
    fr: 'Lien copié ! Partage-le sur WhatsApp ou ailleurs.',
    en: 'Link copied! Share it on WhatsApp or anywhere.',
    ar: 'تم نسخ رابط التحدّي! شاركه في واتساب أو أي تطبيق.'
  };
  function langOf(forced) {
    if (forced === 'fr' || forced === 'en' || forced === 'ar') return forced;
    if (window.LABO && window.LABO.en) return 'en';
    var l = (document.documentElement.lang || 'fr').slice(0, 2);
    return l === 'en' || l === 'ar' ? l : 'fr';
  }
  // Lien propre : sans ?paramètres ni #ancre, pour ne jamais partager de suivi ni d’état local.
  function cleanUrl(u) {
    try { var x = new URL(u, location.href); return x.origin + x.pathname; }
    catch (e) { return String(u || '').split(/[?#]/)[0]; }
  }
  var toastEl = null, toastT = 0;
  function ensureStyle() {
    if (document.getElementById('sc-style')) return;
    var st = document.createElement('style');
    st.id = 'sc-style';
    st.textContent = '.sc-toast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translate(-50%,14px);z-index:2147483000;max-width:min(92vw,440px);box-sizing:border-box;background:#1c2430;color:#fff;padding:12px 18px;border-radius:14px;font:600 15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;text-align:center}.sc-toast.on{opacity:1;transform:translate(-50%,0)}@media (prefers-reduced-motion:reduce){.sc-toast{transition:none}}';
    (document.head || document.documentElement).appendChild(st);
  }
  function toast(msg, lang) {
    ensureStyle();
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'sc-toast';
      toastEl.id = 'scToast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    toastEl.setAttribute('lang', lang);
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 3400);
  }
  function legacy(payload) {
    var t = document.createElement('textarea');
    t.value = payload;
    t.setAttribute('readonly', '');
    t.setAttribute('aria-hidden', 'true');
    t.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
    var active = document.activeElement;
    document.body.appendChild(t);
    t.select();
    try { t.setSelectionRange(0, payload.length); } catch (e) {}
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(t);
    try { if (active && active.focus) active.focus({ preventScroll: true }); } catch (e) {}
    return ok;
  }
  function copy(payload, lang) {
    function done(ok) { if (ok) toast(TOAST[lang] || TOAST.fr, lang); return ok ? 'copied' : 'failed'; }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext !== false) {
      return navigator.clipboard.writeText(payload).then(function () { return done(true); }, function () { return done(legacy(payload)); });
    }
    return Promise.resolve(done(legacy(payload)));
  }
  /* opts : { text, url, title, lang } — text peut être une fonction (lang) => texte */
  function share(opts) {
    opts = opts || {};
    var lang = langOf(opts.lang);
    var text = typeof opts.text === 'function' ? opts.text(lang) : (opts.text || '');
    var url = cleanUrl(opts.url || location.href);
    var payload = text ? text + '\n' + url : url;
    window.__shareChallengeLast = { text: text, url: url, payload: payload, lang: lang };
    if (typeof navigator.share === 'function') {
      var p;
      try { p = navigator.share({ title: opts.title || document.title, text: text, url: url }); }
      catch (e) { p = Promise.reject(e); }
      return Promise.resolve(p).then(function () { window.__shareChallengeLast.result = 'shared'; return 'shared'; }, function (e) {
        if (e && (e.name === 'AbortError' || e.name === 'AbortError')) { window.__shareChallengeLast.result = 'cancelled'; return 'cancelled'; }
        return copy(payload, lang).then(function (r) { window.__shareChallengeLast.result = r; return r; });
      });
    }
    return copy(payload, lang).then(function (r) { window.__shareChallengeLast.result = r; return r; });
  }
  window.ShareChallenge = { share: share, lang: langOf, cleanUrl: cleanUrl, toast: toast };
})();
