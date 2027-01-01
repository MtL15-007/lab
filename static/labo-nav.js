/* Navigation, Explorer dropdown, Scroll progress & Local XP Rank */
(function(){
  'use strict';
  var top = document.querySelector('.lb-top');
  var burger = document.querySelector('.lb-burger');
  var moreItem = document.querySelector('.lb-more-item');
  var moreBtn = document.querySelector('.lb-more-btn');

  if (top && burger) {
    burger.addEventListener('click', function () {
      var open = top.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  if (moreItem && moreBtn) {
    moreBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = moreItem.classList.toggle('open');
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!moreItem.contains(e.target)) {
        moreItem.classList.remove('open');
        moreBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (moreItem && moreBtn) { moreItem.classList.remove('open'); moreBtn.setAttribute('aria-expanded', 'false'); }
      if (top && burger && top.classList.contains('open')) { top.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
    }
  });

  /* Top scroll progress bar */
  var bar = document.createElement('div');
  bar.className = 'lb-scroll-bar';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
        bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
        ticking = false;
      });
    }, { passive: true });
  }

  /* Local Explorer XP System (stored strictly in this browser) */
  var XP_KEY = 'labo.xp.v1';
  var WORLDS = [
    { id: 'home', match: /^\/(index\.html)?$/ },
    { id: 'ville', match: /\/ville-maths/ },
    { id: 'echecs', match: /\/echecs/ },
    { id: 'sciences', match: /\/sciences|\/enigmes/ },
    { id: 'art', match: /\/art|\/animations|\/rain-case/ },
    { id: 'gaming', match: /\/gaming|\/jeux|\/serie/ }
  ];

  function loadXP() {
    try {
      var d = JSON.parse(localStorage.getItem(XP_KEY) || 'null');
      if (d && Array.isArray(d.visited)) return d;
    } catch (e) {}
    return { xp: 0, visited: [] };
  }
  function saveXP(d) {
    try { localStorage.setItem(XP_KEY, JSON.stringify(d)); } catch (e) {}
  }

  var state = loadXP();
  var path = location.pathname || '/';
  var gained = 0;
  for (var i = 0; i < WORLDS.length; i++) {
    if (WORLDS[i].match.test(path) && state.visited.indexOf(WORLDS[i].id) === -1) {
      state.visited.push(WORLDS[i].id);
      state.xp += 25;
      gained = 25;
    }
  }
  if (gained) saveXP(state);

  function renderXP() {
    var lvl = Math.min(6, 1 + Math.floor(state.xp / 35));
    var pill = document.querySelector('.lb-xp-pill');
    if (pill) pill.textContent = 'LVL ' + lvl + ' · ' + state.xp + ' XP';

    var strip = document.getElementById('xpStrip');
    if (strip) {
      var en = document.documentElement.getAttribute('data-lang') === 'en';
      var ranksFr = ['Visiteur', 'Explorateur', 'Stratège', 'Créateur', 'Architecte', 'Maître du Labo'];
      var ranksEn = ['Visitor', 'Explorer', 'Strategist', 'Creator', 'Architect', 'Lab Master'];
      var rankEl = document.getElementById('xpRank');
      var lvlEl = document.getElementById('xpLvl');
      var countEl = document.getElementById('xpCount');
      var fillEl = document.getElementById('xpFill');
      if (lvlEl) lvlEl.textContent = 'L' + lvl;
      if (rankEl) rankEl.textContent = (en ? ranksEn : ranksFr)[lvl - 1];
      if (countEl) countEl.textContent = state.visited.length + '/6 · ' + state.xp + ' XP';
      if (fillEl) fillEl.style.width = Math.max(12, Math.round((state.visited.length / 6) * 100)) + '%';
      var chips = strip.querySelectorAll('.xp-chip[data-world]');
      for (var c = 0; c < chips.length; c++) {
        if (state.visited.indexOf(chips[c].getAttribute('data-world')) !== -1) {
          chips[c].classList.add('done');
        }
      }
    }
  }

  window.LABO_ADD_XP = function (amount, labelFr, labelEn) {
    state.xp += amount;
    saveXP(state);
    renderXP();
    var en = document.documentElement.getAttribute('data-lang') === 'en';
    var toast = document.querySelector('.lb-xp-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'lb-xp-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.innerHTML = '<b>+' + amount + ' XP</b> · ' + (en ? labelEn : labelFr);
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  };

  renderXP();
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-lb-lang]')) {
      setTimeout(renderXP, 30);
    }
  });
})();
