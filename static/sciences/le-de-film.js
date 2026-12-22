(() => {
  'use strict';
  const player = document.getElementById('de-film-player');
  const play = player.querySelector('button');
  function syncConnection() {
    player.hidden = !navigator.onLine;
    if (player.hidden) {
      player.querySelector('iframe')?.remove();
      play.hidden = false;
    }
  }
  play.addEventListener('click', () => {
    if (!navigator.onLine) { syncConnection(); return; }
    /* Lecteur construit comme l'embed que YouTube donne lui-même, sans autoplay=1 :
       un iframe injecté par script qui démarre tout seul reste bloqué sur un sablier
       dans Safari iOS. playsinline=1 garde la lecture dans la page sur iPhone. */
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube.com/embed/${player.dataset.video}?rel=0&playsinline=1`;
    frame.width = '560';
    frame.height = '315';
    frame.title = play.getAttribute('aria-label');
    frame.setAttribute('frameborder', '0');
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.setAttribute('allowfullscreen', '');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    play.hidden = true;
    player.appendChild(frame);
    frame.focus();
  });
  addEventListener('online', syncConnection);
  addEventListener('offline', syncConnection);
  syncConnection();
})();
