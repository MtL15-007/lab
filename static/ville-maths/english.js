/* Ville des Maths : textes anglais (mode English).
   Tout reste dans le navigateur : aucun service extérieur. */
(function () {
  'use strict';
  window.VILLE_EN = {
    places: {
      bib: 'Library', gare: 'Bus Station', trafic: 'Traffic Office', atelier: 'Repair Shop',
      jardin: 'Olive Tree Garden', marche: 'Market', tour: 'Radio Tower', taxis: 'Taxi Company',
      mairie: 'City Hall', parc: 'Central Park', stade: 'Stadium', lac: 'Lake',
      college: 'Youth Center', musee: 'Science Museum', galerie: 'Shopping Mall',
      parking: 'Parking Lot', cinema: 'Movie Theater', centrale: 'Solar Power Plant',
      neonporte: 'Neon Gate', neonpi: 'Pi Square', neonsum: 'Sigma Tower', neonsqrt: 'Root Gallery'
    },
    districts: {
      centre: 'Downtown', jardins: 'The Gardens', ateliers: 'The Workshops',
      campus: 'Science Campus', loisirs: 'Fun Zone', neon: 'Neon District'
    },
    landmarks: {
      'Tour Horizon': 'Horizon Tower', 'Grande roue': 'Ferris Wheel', 'Planétarium': 'Planetarium',
      'Parc éolien': 'Wind Farm', 'Chantier de la grue': 'Crane Building Site'
    },
    vehicles: { taxi: 'Taxi', bus: 'City Bus', ev: 'Electric Car', labo: 'Lab Van' },
    depts: {
      maths: { name: 'Mathematics', short: 'Maths', desc: 'From first calculations to the grand challenge: equations, functions, Δ, vectors, sequences, derivatives, ln/exp, integrals & complex numbers' },
      physique: { name: 'Physics', short: 'Physics', desc: 'From first calculations to the grand challenge: optics, circuits, speed, Ohm’s law, Hooke, Boyle-Mariotte, energy, RC circuits, radioactivity & Newton' },
      chimie: { name: 'Chemistry', short: 'Chemistry', desc: 'From first calculations to the grand challenge: air, Lavoisier, pH, ions, moles, dilution, conductivity, titration, kinetics, pKa & batteries' }
    },
    levels: [
      { short: 'Warm-up', name: 'Warm-up', desc: 'An easy start' },
      { short: 'Learner driver', name: 'Learner driver', desc: 'Calculations in several steps' },
      { short: 'Skilled driver', name: 'Skilled driver', desc: 'Problems that combine several ideas' },
      { short: 'Expert driver', name: 'Expert driver', desc: 'Long problems with several reasoning steps · timed' },
      { short: 'Grand challenge', name: 'Grand challenge', desc: 'The hardest missions · tight timer' }
    ],
    themes: ['Spring', 'Summer', 'Autumn', 'Winter', 'Golden desert'],
    ranks: {
      '👑 Lauréat des Sciences': '👑 Science Laureate', '🔬 Grand chercheur': '🔬 Senior Researcher',
      '⚙️ Ingénieur de la ville': '⚙️ City Engineer', '🧭 Explorateur': '🧭 Explorer',
      '🌱 Apprenti chercheur': '🌱 Apprentice Researcher'
    },
    facts: [
      'Sunlight takes about 8 minutes to reach the Earth.',
      'At sea level, water boils at 100 °C.',
      'A lightning bolt is hotter than the surface of the Sun.',
      'In air, sound travels about 340 meters per second.',
      'The Earth spins once on its axis in about 24 hours.',
      'A wind turbine turns the energy of the wind into electricity.',
      'An adult skeleton has 206 bones.',
      'The heart beats about 100,000 times a day.',
      'Ice floats because it is less dense than liquid water.',
      'In a triangle, the angles always add up to 180°.',
      'π is about 3.14: the distance around a circle divided by its diameter.',
      'Plants make their food from light: this is photosynthesis.',
      'The Moon does not shine on its own: it reflects sunlight.',
      'The air we breathe is about 21% oxygen.',
      'A prime number has exactly two divisors: 1 and itself.',
      'Jupiter is the largest planet in the solar system.',
      'Water covers about 71% of the Earth’s surface.',
      'A solar panel turns light into electricity.',
      'At 50 km/h, a car needs about 28 meters to stop.',
      'A magnet attracts iron, but not aluminium or copper.'
    ],
// Textes de la page (clé data-i18n → HTML anglais)
    html: {
      noscript: 'This game needs JavaScript.',
      backLab: '← Back to Le Labo',
      hudTitle: 'Maths City 3D',
      joyHelp: 'Slide to drive',
      btnB: 'Brake',
      btnR: '<b>R</b><span>Reverse</span>',
      stKicker: 'Le Labo · 📐 Maths · ⚡ Physics · 🧪 Chemistry in 3D',
      stTitle: 'Maths City 3D',
      stIntro: 'Explore the city in 3D: <b>3 departments</b> (Maths, Physics, Chemistry), <b>62 missions</b> on 5 difficulty tiers, from the warm-up to the grand challenge, a <b>Daily challenge</b> and an <b>Infinite Mode</b>!',
      stVeh: 'Choose your vehicle <span style="font-weight:600;color:#5a6488;font-size:13px">(the others unlock as you win stars)</span>:',
      bQuickInf: '♾️ Infinite Mode',
      bHow: 'How to play',
      bReset: 'New game',
      stBack: '← Back to Le Labo', stYaya: 'YayaCode',
      stCtrls: 'Keyboard: <kbd>↑</kbd> accelerate · <kbd>↓</kbd> <kbd>S</kbd> brake / reverse · <kbd>←</kbd> <kbd>→</kbd> steer · <kbd>Shift</kbd> Turbo ⚡ · <kbd>V</kbd> Easy/Sport driving · <kbd>C</kbd> 3D/2D camera · <kbd>T</kbd> day/night · <kbd>H</kbd> horn.',
      stCtrlsTouch: 'Touch: joystick on the left to steer and accelerate · <b>⚡</b> Turbo · <b>Brake</b> · <b>R</b> reverse · <b>A</b> action · 🐢 easy/sport driving · <b>3D</b> camera · ☀️ day/night.',
      stCredit: 'Game made especially for Le Labo, a gift for its young researcher. No account. Anonymous, cookie-free audience measurement. Your progress stays on this device.',
      lvKicker: 'Tiers &amp; modes',
      lvTitle: 'Choose your path',
      lvLab: '← Back to Le Labo',
      hpKicker: 'User guide',
      hpTitle: 'How to play',
      hp1: 'Choose a department (<b>📐 Maths</b>, <b>⚡ Physics</b> or <b>🧪 Chemistry</b>) and a difficulty tier (<b>Warm-up</b>, <b>Learner driver</b>, <b>Skilled driver</b>, <b>Expert driver</b> or <b>Grand challenge</b>), drive in 3D to a <b>glowing beacon</b> and follow the <b>blue GPS route</b>.',
      hk1: 'Accelerate', hk2: 'Brake, then reverse once stopped', hk3: 'Steer (smooth assisted steering)', hk4: 'Turbo ⚡ (recharges by itself)',
      hk5: '<b>Easy driving</b> (recommended): the car slows down by itself in tight turns and straightens up in its lane when you let go. <b>Sport driving</b>: faster, less help.',
      hk6: 'Change camera: 3D Chase, 3D Hood, 3D Drone or 2D', hk7: 'Switch Day / Sunset / Night (with headlights!)', hk8: 'Horn',
      hk9: 'Start a mission / talk', hk10: 'Mission list, departments and GPS', hk11l: 'Touch screen',
      hk11: 'Joystick on the left: left/right to steer, up to accelerate. While your finger turns the wheel, the car keeps its speed. <b>⚡</b> Turbo; <b>A</b> to act; <b>Brake</b> and <b>R · Reverse</b>.',
      hpCity: '<b>🏙️ A real city to explore:</b> five districts (Downtown, The Gardens, The Workshops, Science Campus, Fun Zone) and their landmarks: Horizon Tower, Ferris Wheel, Planetarium, Wind Farm and the Crane Building Site. Stop at the <b>traffic lights</b> 🚦: the other cars stop there too!',
      hpStars: '<b>💡 Knowledge stars:</b> 20 stars are hidden in the streets (yellow dots on the mini-map). Each one teaches you a science fact and is worth 10 points.',
      hpFree: '<b>Open access:</b> all 5 tiers are open from the start. Start wherever you like and move up when you feel ready.',
      hpDuel: '<b>⚔️ Duel:</b> two players on one device take turns playing the same three missions, with the same numbers, and the best total wins. To play on two devices, the first player starts a 1-driver duel: the game creates a code (for example M3-K7QX, never with 0 or 1). Their friend types that code in the ⚔️ Duel tab, then you compare totals. The details are under “❓ How to play?” in that tab.',
      hpLib: '<b>📚 Library:</b> next to the Library, a purple beacon opens the lesson cards (the idea, the formula and a worked example). Advanced 🔒 missions open once you have read their card and passed an easier practice mission. During those missions, the 💡 Hint button reminds you of the lesson, then shows the first step.',
      hpInf: '<b>♾️ Infinite Mode &amp; 📅 Daily challenge:</b> the game never ends! In Infinite Mode, choose your subject and tier (or the progressive mode, which goes up by itself) to grow your streak 🔥 up to <b>×2.5</b>.',
      hpLang: '<b>🌐 English &amp; music:</b> the 🌐 button switches the game between French and English. In English, a voice reads the mission and the GPS directions (🗣️ to turn it off). 🎵 turns the soft music on or off. Each difficulty tier has its own season: spring, summer, autumn, winter and the golden desert.',
      hpOk: 'Got it',
      iGo: 'Accept the mission', iLater: 'Later',
      qOk: 'Check', qSol: 'Show the solution', qNext: 'Continue →',
      rKicker: 'Mission complete', rNextInf: '🚨 Next call →', rOk: 'Keep driving', rLevels: 'Departments &amp; modes',
      mKicker: 'Road book', mTitle: 'Missions', mResume: 'Resume', mAbort: 'Give up the mission',
      mLevels: 'Departments / Infinite', mFinal: 'Summary', mHome: 'Home screen', mLab: '← Back to Le Labo',
      fKicker: 'Science summary', fTitle: 'Maths City 3D', fOk: 'Keep driving', fReset: 'New game (progress erased)',
      fCredit: 'Game made especially for Le Labo.'
    },
    // Infobulles et libellés d’accessibilité (id → [aria-label, title])
    attrs: {
      bCam: ['Change camera (C)', '3D / 2D camera (C)'],
      bTime: ['Change the time of day (T)', 'Day / Sunset / Night (T)'],
      bMenu: ['Missions and menu (M)', 'Missions (M)'],
      bHelp: ['How to play', 'Help'],
      mini: ['Mini-map (tap to open the missions)', ''],
      btnB: ['Brake', ''],
      btnR: ['Reverse: hold to back up', ''],
      btnT: ['Turbo: hold to speed up', ''],
      btnA: ['Action: start the mission', ''],
      hKnow: ['', 'Knowledge stars found']
    }
  };
})();
