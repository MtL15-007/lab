/* L'aventure des deux labos — la partie du Labo (le site de Taha).
   1. Chez Ghaith (YayaCode), le joueur réussit le niveau « Le couloir secret » du robot et reçoit un code.
   2. Ici, dans Le coin des énigmes, ce code ouvre l'« Énigme secrète » : trois épreuves.
   3. À la fin : une carte de réussite et le bouton « Défier un ami ».
   Rien n'est envoyé : pas de compte, pas de serveur. La progression reste dans le navigateur.

   ===== À TAHA =====
   Ce défi a été préparé par un assistant, en attendant le tien. Tu peux réécrire les épreuves :
   - EPREUVES : pour chaque épreuve, la question, deux indices et la solution en français (fr) et
     en anglais (en), et la réponse (un nombre entier).
     Règle de la famille : on montre les indices avant la solution.
   - EMPREINTE : l'empreinte du code secret que donne le robot de Ghaith. Le code lui-même n'est
     écrit que chez Ghaith (site/js/aventure.js de YayaCode). Si vous changez de code tous les deux :
     node tools/aventure-empreinte.js "LE-NOUVEAU-CODE"   puis collez le résultat ici. */
(function () {
  'use strict';
  var EMPREINTE = '403ceac2161614eb63815266cd80a22332717baabf36498f2a4f5623912356fa';
  var DEPART = 'https://yayacode.laatigue.com/robot/';

  var EPREUVES = [
    {
      rep: 10,
      fr: {
        t: 'Avancer, reculer',
        q: 'Le robot du Labo sait aussi reculer. Il part de la case 0 d’une ligne numérotée et exécute :<br><code>Répéter 5 fois [ Avancer de 3 cases ; Reculer d’1 case ]</code><br>Sur quelle case s’arrête-t-il ?',
        h: ['Regarde un seul tour de la boucle : de combien de cases le robot a-t-il avancé, au total, à la fin de ce tour ?', 'Un tour le fait gagner 3 − 1 = 2 cases. Et il y a 5 tours.'],
        s: 'Chaque tour : +3 puis −1, soit <strong>+2</strong>. Cinq tours : 5 × 2 = <strong>10</strong>. Il s’arrête sur la case 10.'
      },
      en: {
        t: 'Forward, back',
        q: 'The Labo robot can also move back. It starts on square 0 of a numbered line and runs:<br><code>Repeat 5 times [ Move forward 3 squares ; Move back 1 square ]</code><br>Which square does it stop on?',
        h: ['Look at just one turn of the loop: how many squares has the robot gained in total by the end of that turn?', 'One turn gains 3 − 1 = 2 squares. And there are 5 turns.'],
        s: 'Each turn: +3 then −1, so <strong>+2</strong>. Five turns: 5 × 2 = <strong>10</strong>. It stops on square 10.'
      }
    },
    {
      rep: 8,
      fr: {
        t: 'Le carré du robot',
        q: 'Sur un quadrillage, le robot exécute :<br><code>Répéter 4 fois [ Avancer de 2 cases ; Tourner à gauche ]</code><br>Combien de cases <strong>différentes</strong> a-t-il touchées, en comptant sa case de départ ?',
        h: ['Dessine-le ! Le robot fait le tour d’un carré et revient à son point de départ.', 'Il fait 4 × 2 = 8 pas. Chaque pas l’amène sur une nouvelle case… sauf peut-être le dernier.'],
        s: 'Il fait 8 pas et le dernier le ramène sur sa case de départ. Il a donc touché la case de départ + 7 nouvelles cases = <strong>8</strong> cases : le contour d’un carré de 3 × 3 cases (9 cases moins celle du milieu).'
      },
      en: {
        t: 'The robot’s square',
        q: 'On a grid, the robot runs:<br><code>Repeat 4 times [ Move forward 2 squares ; Turn left ]</code><br>How many <strong>different</strong> squares has it touched, counting its starting square?',
        h: ['Draw it! The robot goes round a square and comes back to where it started.', 'It takes 4 × 2 = 8 steps. Each step brings it onto a new square… except maybe the last one.'],
        s: 'It takes 8 steps and the last one brings it back to its starting square. So it touched the starting square + 7 new squares = <strong>8</strong> squares: the border of a 3 × 3 square (9 squares minus the middle one).'
      }
    },
    {
      rep: 210,
      fr: {
        t: 'Le marathon du robot',
        q: 'Au 1er tour, le robot avance d’1 case. Au 2e tour, de 2 cases. Au 3e, de 3 cases… et ainsi de suite jusqu’au 20e tour, où il avance de 20 cases. Combien de cases a-t-il parcourues en tout ?',
        h: ['Pas besoin de tout additionner un par un. Écris la somme à l’endroit, puis à l’envers juste en dessous.', 'Associe 1 avec 20, 2 avec 19, 3 avec 18… Chaque paire fait 21. Combien y a-t-il de paires ?'],
        s: '1 + 20 = 2 + 19 = … = 10 + 11 = 21, et il y a 10 paires : 10 × 21 = <strong>210</strong> cases. C’est l’astuce qu’on attribue à Gauss enfant : 1 + 2 + … + n = n × (n + 1) ÷ 2.'
      },
      en: {
        t: 'The robot marathon',
        q: 'On turn 1, the robot moves forward 1 square. On turn 2, 2 squares. On turn 3, 3 squares… and so on until turn 20, when it moves 20 squares. How many squares has it covered in all?',
        h: ['No need to add them one by one. Write the sum forwards, then backwards just underneath.', 'Pair 1 with 20, 2 with 19, 3 with 18… Each pair makes 21. How many pairs are there?'],
        s: '1 + 20 = 2 + 19 = … = 10 + 11 = 21, and there are 10 pairs: 10 × 21 = <strong>210</strong> squares. It’s the trick credited to Gauss as a child: 1 + 2 + … + n = n × (n + 1) ÷ 2.'
      }
    }
  ];

  var zone = document.getElementById('aventure');
  if (!zone) return;
  var LB = window.LABO;
  var EN = !!(LB && LB.en);
  function L(fr, en) { return EN ? en : fr; }
  function T(i) { return EN ? EPREUVES[i].en : EPREUVES[i].fr; }

  var K = 'labo-aventure-v1', st;
  try { st = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { st = {}; }
  function save() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
  if (!Array.isArray(st.res)) st.res = [];
  if (typeof st.i !== 'number') st.i = 0;

  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  }
  function sha256(txt) {
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.reject(new Error('no-subtle'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  function stars(n, max) {
    var s = '';
    for (var k = 0; k < max; k++) s += k < n ? '★' : '<span class="av-off">★</span>';
    return '<span class="av-stars" aria-hidden="true">' + s + '</span>';
  }
  function total() { var t = 0; st.res.forEach(function (r) { if (r > 0) t += r; }); return t; }

  var head =
    '<div class="top"><span class="mono">' + L('Énigme secrète', 'Secret riddle') + '</span><span class="pill av-pill">' + L('AVENTURE', 'ADVENTURE') + '</span></div>' +
    '<h2>' + L('🗝️ L’aventure des deux labos', '🗝️ The two-labs adventure') + '</h2>';
  var note = '<p class="av-note">' + L('Défi préparé par un assistant, en attendant celui de Taha et Ghaith.', 'Challenge prepared by an assistant, until Taha and Ghaith write their own.') + '</p>';

  function render() {
    if (!st.ouvert) return renderLock();
    if (st.i >= EPREUVES.length) return renderCarte();
    return renderEpreuve(st.i);
  }

  function renderLock() {
    zone.innerHTML = head +
      '<p>' + L('Cette énigme est fermée par un code secret. Le code est caché chez Ghaith : guide son robot jusqu’à l’étoile du niveau « Le couloir secret ».',
        'This riddle is locked by a secret code. The code is hidden on Ghaith’s site: guide his robot to the star in the level “Le couloir secret” (the secret corridor).') + '</p>' +
      '<p><a href="' + DEPART + '" target="_blank" rel="noopener">' + L('Aller chercher le code sur YayaCode →', 'Get the code on YayaCode →') + '</a></p>' +
      '<form class="lock av-form" autocomplete="off"><label>' + L('Code secret', 'Secret code') +
      ' <input type="text" class="av-code-in" autocapitalize="characters" spellcheck="false" maxlength="40" required></label> ' +
      '<button type="submit">' + L('Ouvrir', 'Open') + '</button><p class="fb" role="status"></p></form>' + note;
    var f = zone.querySelector('form'), inp = f.querySelector('input'), fb = f.querySelector('.fb');
    f.onsubmit = function (ev) {
      ev.preventDefault();
      sha256(norm(inp.value)).then(function (h) {
        if (h === EMPREINTE) { st.ouvert = 1; st.i = 0; st.res = []; save(); render(); focusZone(); }
        else { fb.className = 'fb bad'; fb.textContent = L('Ce n’est pas le bon code. Vérifie les lettres, ou retourne voir le robot de Ghaith.', 'That’s not the right code. Check the letters, or go back to Ghaith’s robot.'); inp.focus(); }
      }, function () {
        fb.className = 'fb bad'; fb.textContent = L('Ce navigateur ne sait pas vérifier le code. Essaie avec un navigateur à jour.', 'This browser can’t check the code. Try an up-to-date browser.');
      });
    };
  }

  function renderEpreuve(i) {
    var e = T(i), hn = 0, vu = false;
    zone.innerHTML = head +
      '<p class="count">' + L('Épreuve ', 'Trial ') + (i + 1) + ' / ' + EPREUVES.length + ' · ' + e.t + '</p>' +
      '<p>' + e.q + '</p>' +
      '<div class="hints" aria-live="polite"></div>' +
      '<form class="lock av-form" autocomplete="off"><label>' + L('Ta réponse', 'Your answer') +
      ' <input type="number" inputmode="numeric" required></label> <button type="submit">' + L('Vérifier', 'Check') + '</button>' +
      '<p class="fb" role="status"></p></form>' +
      '<div class="btns"><button type="button" class="av-h">' + L('Indice 1', 'Hint 1') + '</button>' +
      '<button type="button" class="av-s" hidden>' + L('Voir la solution', 'See the answer') + '</button></div>' +
      '<div class="av-sol"></div>' + note;
    var f = zone.querySelector('form'), inp = f.querySelector('input'), fb = f.querySelector('.fb');
    var bh = zone.querySelector('.av-h'), bs = zone.querySelector('.av-s'), hz = zone.querySelector('.hints'), sz = zone.querySelector('.av-sol');
    bh.onclick = function () {
      if (hn >= e.h.length) return;
      var p = document.createElement('p'); p.className = 'hint';
      p.innerHTML = '<strong>' + L('Indice ' + (hn + 1) + ' :', 'Hint ' + (hn + 1) + ':') + '</strong> ' + e.h[hn];
      hz.appendChild(p); hn++;
      if (hn < e.h.length) bh.textContent = L('Indice ', 'Hint ') + (hn + 1);
      else { bh.textContent = L('Plus d’indices', 'No more hints'); bh.disabled = true; bs.hidden = false; }
    };
    function suivant(n) {
      st.res[i] = n; st.i = i + 1; save();
      var nx = document.createElement('button'); nx.type = 'button';
      nx.textContent = st.i >= EPREUVES.length ? L('Voir ma carte de réussite →', 'See my achievement card →') : L('Épreuve suivante →', 'Next trial →');
      nx.onclick = function () { render(); focusZone(); };
      zone.querySelector('.btns').appendChild(nx); nx.focus();
    }
    bs.onclick = function () {
      vu = true; bs.disabled = true; f.querySelector('button').disabled = true; inp.disabled = true;
      sz.innerHTML = '<div class="sol"><strong>' + L('Solution', 'Answer') + '</strong><p>' + e.s + '</p><p>' + L('Pas d’étoile pour cette épreuve, mais tu sais maintenant comment faire.', 'No star for this trial, but now you know how to do it.') + '</p></div>';
      suivant(0);
    };
    f.onsubmit = function (ev) {
      ev.preventDefault();
      if (vu) return;
      if (parseInt(inp.value, 10) === EPREUVES[i].rep) {
        var n = 3 - hn;
        fb.className = 'fb'; fb.innerHTML = L('✓ Bravo ! ', '✓ Well done! ') + stars(n, 3) + ' <span class="sr">' + n + ' / 3</span>';
        f.querySelector('button').disabled = true; inp.disabled = true; bh.disabled = true; bs.disabled = true;
        suivant(n);
      } else {
        fb.className = 'fb bad';
        fb.textContent = hn < e.h.length ? L('Pas encore. Réessaie, ou prends un indice.', 'Not yet. Try again, or take a hint.') : L('Pas encore. Relis les indices et réessaie.', 'Not yet. Read the hints again and try again.');
        inp.focus();
      }
    };
  }

  function renderCarte() {
    var t = total(), max = EPREUVES.length * 3;
    if (!st.fini) { st.fini = new Date().toISOString().slice(0, 10); save(); }
    var d = new Date(st.fini + 'T12:00:00');
    var date = isNaN(d) ? st.fini : d.toLocaleDateString(EN ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    var titre = t === max ? L('Maître des deux labos', 'Master of the two labs') : t >= max - 3 ? L('Explorateur des deux labos', 'Explorer of the two labs') : L('Apprenti des deux labos', 'Apprentice of the two labs');
    zone.innerHTML = head +
      '<div class="av-carte" role="group" aria-label="' + L('Carte de réussite', 'Achievement card') + '">' +
      '<p class="mono">' + L('Carte de réussite', 'Achievement card') + '</p>' +
      '<p class="av-titre">🏅 ' + titre + '</p>' +
      '<p>' + stars(t, max) + ' <strong>' + t + ' / ' + max + '</strong> ' + L('étoiles', 'stars') + '</p>' +
      '<p>' + L('Code du couloir secret trouvé chez Ghaith, trois épreuves relevées chez Taha.', 'Secret corridor code found on Ghaith’s site, three trials completed on Taha’s.') + '</p>' +
      '<p class="av-note">' + date + '</p></div>' +
      '<div class="btns"><button type="button" class="av-share">' + L('🤝 Défier un ami', '🤝 Challenge a friend') + '</button>' +
      '<button type="button" class="av-again">' + L('Rejouer les épreuves', 'Replay the trials') + '</button></div>' + note;
    zone.querySelector('.av-share').onclick = function () {
      var fr = 'J’ai terminé l’aventure des deux labos avec ' + t + '/' + max + ' étoiles ! Commence par le couloir secret du robot de YayaCode, puis viens chez Le Labo. Tu fais mieux ?';
      var en = 'I finished the two-labs adventure with ' + t + '/' + max + ' stars! Start in the secret corridor of the YayaCode robot, then come to Le Labo. Can you do better?';
      if (window.ShareChallenge) ShareChallenge.share({ text: L(fr, en), url: DEPART });
    };
    zone.querySelector('.av-again').onclick = function () { st.i = 0; st.res = []; st.fini = null; save(); render(); focusZone(); };
  }

  function focusZone() { var h = zone.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }

  var css = document.createElement('style');
  css.textContent =
    '#aventure{border:2px dashed var(--accent,#2F5D50)}' +
    '#aventure .av-pill{color:#fff;background:var(--accent,#2F5D50)}' +
    '#aventure code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:15px;background:#FBF7EE;border:1px solid var(--line,#DDD3C2);border-radius:6px;padding:2px 6px;display:inline-block;margin:4px 0}' +
    '#aventure .av-form input[type=text]{width:180px;text-transform:uppercase;letter-spacing:.08em}' +
    '#aventure .av-stars{color:#C9A227;font-size:20px;letter-spacing:2px}#aventure .av-off{color:#DDD3C2}' +
    '#aventure .av-note{color:var(--muted,#6B655B);font-size:14px;margin-top:12px}' +
    '#aventure .av-carte{margin-top:12px;padding:16px 18px;border-radius:14px;background:var(--facile-bg,#DFF2E4);border:2px solid var(--facile,#2E7D46);text-align:center}' +
    '#aventure .av-carte p{margin:6px 0}#aventure .av-titre{font-family:Georgia,serif;font-size:24px;font-weight:700}';
  document.head.appendChild(css);
  render();
  if (location.hash === '#aventure') setTimeout(function () { zone.scrollIntoView(); }, 0);
})();
