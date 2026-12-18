/* Boîte à idées anonyme pour tout Le Labo (même Worker et même nettoyeur que Ville des Maths).
   - Aucun compte, aucun nom, aucun e-mail, aucune adresse IP enregistrée.
   - Masquée en production tant que IdeesClean.DEFAULT_URL est vide (testable avec ?idees=apercu). */
(function () {
  'use strict';
  if (!window.IdeesClean) return;
  var URL_SEND = window.IdeesClean.resolveUrl();
  if (!URL_SEND) return;

  var L = function (fr, en) {
    return (window.LABO && window.LABO.en) ? en : fr;
  };
  var WAIT_MS = 60000;
  var WAIT_KEY = 'laboIdeeT';

  function detectSection() {
    var p = (location.pathname || '').toLowerCase();
    if (p.indexOf('mots-fleches') !== -1) return 'site:mots-fleches';
    if (p.indexOf('enigmes') !== -1) return 'site:enigmes';
    if (p.indexOf('physique') !== -1) return 'site:physique';
    if (p.indexOf('art') !== -1) return 'site:dessin';
    if (p.indexOf('echecs') !== -1 || p.indexOf('marshall') !== -1) return 'site:echecs';
    if (p.indexOf('gaming') !== -1) return 'site:gaming';
    if (p.endsWith('/') || p.endsWith('/index.html') || p === '') return 'site:accueil';
    return 'site:labo';
  }

  function mount() {
    var host = document.querySelector('footer') || document.body;
    if (!host || document.getElementById('lbIdeaBtn')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'lbIdeaBtn';
    btn.className = 'lb-idea-btn';
    btn.textContent = L('💡 Boîte à idées', '💡 Idea box');
    host.appendChild(btn);

    var ov = document.createElement('div');
    ov.id = 'lbIdeaOv';
    ov.className = 'lb-idea-ov';
    ov.hidden = true;
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'lbIdeaTitle');
    ov.innerHTML =
      '<div class="lb-idea-card">' +
      '<p class="kicker">' + L('Boîte à idées · Anonyme', 'Idea box · Anonymous') + '</p>' +
      '<h2 id="lbIdeaTitle">' + L('Une idée pour améliorer Le Labo ?', 'An idea to improve Le Labo?') + '</h2>' +
      '<p class="lb-idea-note">' + L(
        'Message 100 % anonyme, lu uniquement par le parent superviseur. N’écris ni ton nom, ni ton école, ni e-mail, ni numéro, ni pseudo.',
        '100% anonymous message, read only by the supervising parent. Do not write your name, school, email, phone number, or handle.'
      ) + '</p>' +
      '<div class="lb-idea-cats" id="lbIdeaCats">' +
      '<button type="button" class="lb-idea-pill" data-cat="idee">' + L('💡 Idée d’amélioration', '💡 Improvement idea') + '</button>' +
      '<button type="button" class="lb-idea-pill" data-cat="erreur">' + L('❌ Erreur / bug', '❌ Mistake / bug') + '</button>' +
      '<button type="button" class="lb-idea-pill" data-cat="ennui">' + L('✨ Avis sur un jeu', '✨ Feedback on a game') + '</button>' +
      '</div>' +
      '<input type="text" id="lbIdeaHp" class="lb-idea-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<textarea id="lbIdeaText" class="lb-idea-ta" maxlength="300" rows="4" placeholder="' + L(
        'Écris ton idée ici (300 caractères max)…',
        'Write your idea here (300 characters max)…'
      ) + '"></textarea>' +
      '<div class="lb-idea-meta"><span id="lbIdeaRedacted" class="lb-idea-warn"></span><span id="lbIdeaCount">0 / 300</span></div>' +
      '<div id="lbIdeaPrev" class="lb-idea-prev" hidden></div>' +
      '<div id="lbIdeaMsg" class="lb-idea-msg" role="status" aria-live="polite"></div>' +
      '<div class="lb-idea-row">' +
      '<button type="button" class="lb-idea-act pri" id="lbIdeaSend" disabled>' + L('Envoyer', 'Send') + '</button>' +
      '<button type="button" class="lb-idea-act sec" id="lbIdeaCancel">' + L('Fermer', 'Close') + '</button>' +
      '</div></div>';
    document.body.appendChild(ov);

    var cat = null;
    var ta = ov.querySelector('#lbIdeaText');
    var hp = ov.querySelector('#lbIdeaHp');
    var cnt = ov.querySelector('#lbIdeaCount');
    var red = ov.querySelector('#lbIdeaRedacted');
    var prev = ov.querySelector('#lbIdeaPrev');
    var msg = ov.querySelector('#lbIdeaMsg');
    var sendBtn = ov.querySelector('#lbIdeaSend');
    var cancelBtn = ov.querySelector('#lbIdeaCancel');
    var pills = ov.querySelectorAll('[data-cat]');

    function upd() {
      var raw = ta.value;
      cnt.textContent = raw.length + ' / 300';
      var cleaned = window.IdeesClean.clean(raw);
      red.textContent = cleaned.indexOf('[…]') !== -1
        ? L('🔒 Contact/lien masqué automatiquement', '🔒 Contact/link auto-hidden')
        : '';
      sendBtn.disabled = !cat || cleaned.replace(/\[…\]/g, '').trim().length < 3;
    }

    function open() {
      cat = null;
      ta.value = '';
      hp.value = '';
      prev.hidden = true;
      msg.textContent = '';
      msg.className = 'lb-idea-msg';
      for (var i = 0; i < pills.length; i++) pills[i].classList.remove('on');
      upd();
      ov.hidden = false;
      setTimeout(function () { ta.focus(); }, 40);
    }

    function close() { ov.hidden = true; }

    btn.addEventListener('click', open);
    cancelBtn.addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) close(); });
    for (var i = 0; i < pills.length; i++) {
      pills[i].addEventListener('click', function () {
        cat = this.getAttribute('data-cat');
        for (var j = 0; j < pills.length; j++) pills[j].classList.toggle('on', pills[j] === this);
        upd();
      });
    }
    ta.addEventListener('input', upd);

    sendBtn.addEventListener('click', async function () {
      var body = { cat: cat, text: ta.value, district: detectSection(), hp: hp.value };
      var rec = window.IdeesClean.record(body);
      if (!rec) {
        msg.textContent = L('Choisis un type et écris au moins quelques mots.', 'Pick a type and write a few words.');
        msg.className = 'lb-idea-msg ko';
        return;
      }
      var last = 0;
      try { last = +localStorage.getItem(WAIT_KEY) || 0; } catch (_) {}
      if (Date.now() - last < WAIT_MS) {
        msg.textContent = L('Merci ! Attends une minute avant d’envoyer une autre idée.', 'Thanks! Wait a minute before sending another idea.');
        msg.className = 'lb-idea-msg ko';
        return;
      }
      if (URL_SEND === 'apercu') {
        prev.textContent = L(
          'Aperçu (rien n’a été envoyé) — voici exactement ce qui serait enregistré :\n',
          'Preview (nothing was sent) — this is exactly what would be stored:\n'
        ) + JSON.stringify(rec, null, 2);
        prev.hidden = false;
        msg.textContent = L('Mode aperçu actif : vérifie le nettoyage ci-dessus.', 'Preview mode active: check the cleaned text above.');
        msg.className = 'lb-idea-msg ok';
        return;
      }
      sendBtn.disabled = true;
      msg.textContent = L('Envoi…', 'Sending…');
      msg.className = 'lb-idea-msg';
      try {
        var r = await fetch(URL_SEND, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cat: rec.cat, text: rec.text, district: rec.district, hp: hp.value }),
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          cache: 'no-store'
        });
        if (!r.ok) throw new Error(String(r.status));
        try { localStorage.setItem(WAIT_KEY, String(Date.now())); } catch (_) {}
        msg.textContent = L('Merci ! Ton idée a bien été envoyée. 💬', 'Thanks! Your idea was sent. 💬');
        msg.className = 'lb-idea-msg ok';
        setTimeout(close, 1400);
      } catch (_) {
        msg.textContent = L('L’envoi n’a pas fonctionné. Réessaie plus tard.', 'Sending failed. Try again later.');
        msg.className = 'lb-idea-msg ko';
        upd();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
