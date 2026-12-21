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
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${player.dataset.video}?rel=0&autoplay=1`;
    frame.title = play.getAttribute('aria-label');
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    play.hidden = true;
    player.appendChild(frame);
    frame.focus();
  });
  addEventListener('online', syncConnection);
  addEventListener('offline', syncConnection);
  syncConnection();
})();
