/* Ville des Maths 3D — Micro-synthétiseur ZzFX autonome (zéro dépendance externe)
 * Génère les bruitages de jeu à la volée : arrivée mission, réponse juste (hauteur croissante
 * avec la série), réponse fausse douce, palier de série, déblocage véhicule/badge,
 * Défi du jour réussi et clic discret d’interface.
 */
(function (root) {
  'use strict';

  const SAMPLE_RATE = 44100;
  let ac = null;
  let enabled = false;
  let masterVolume = 0.28;

  function ensureAC(existing) {
    if (existing) { ac = existing; return ac; }
    if (ac) return ac;
    const Ctx = root.AudioContext || root.webkitAudioContext;
    if (!Ctx) return null;
    try { ac = new Ctx(); } catch (_) { ac = null; }
    return ac;
  }

  // Synthétiseur procédural ZzFX (compact, sans dépendance)
  function zzfxSamples(
    volume = 1, randomness = 0.05, frequency = 220, attack = 0, sustain = 0,
    release = 0.1, shape = 0, shapeCurve = 1, slide = 0, deltaSlide = 0,
    pitchJump = 0, pitchJumpTime = 0, repeatTime = 0, noise = 0, modulation = 0,
    bitCrush = 0, delay = 0, sustainVolume = 1, decay = 0, tremolo = 0
  ) {
    const PI2 = Math.PI * 2;
    const sign = v => (v > 0 ? 1 : -1);
    const startSlide = (slide *= 500 * PI2 / SAMPLE_RATE / SAMPLE_RATE);
    let freq = (frequency *= (1 + randomness * 2 * Math.random() - randomness) * PI2 / SAMPLE_RATE);
    const b = [];
    let t = 0, tm = 0, i = 0, j = 1, r = 0, c = 0, s = 0;

    attack = attack * SAMPLE_RATE + 9;
    decay *= SAMPLE_RATE;
    sustain *= SAMPLE_RATE;
    release *= SAMPLE_RATE;
    delay *= SAMPLE_RATE;
    deltaSlide *= 500 * PI2 / SAMPLE_RATE ** 3;
    modulation *= PI2 / SAMPLE_RATE;
    pitchJump *= PI2 / SAMPLE_RATE;
    pitchJumpTime *= SAMPLE_RATE;
    repeatTime = (repeatTime * SAMPLE_RATE) | 0;

    const length = Math.min((attack + decay + sustain + release + delay + 0.5) | 0, SAMPLE_RATE * 2);
    for (; i < length; b[i++] = s) {
      if (!(++c % ((bitCrush * 100) | 0))) {
        s = shape
          ? shape > 1
            ? shape > 2
              ? shape > 3
                ? Math.sin((t % PI2) ** 3)
                : Math.max(Math.min(Math.tan(t), 1), -1)
              : 1 - (((((2 * t) / PI2) % 2) + 2) % 2)
            : 1 - 4 * Math.abs(Math.round(t / PI2) - t / PI2)
          : Math.sin(t);
        s = (repeatTime ? 1 - tremolo + tremolo * Math.sin((PI2 * i) / repeatTime) : 1) *
          sign(s) * Math.pow(Math.abs(s), shapeCurve) * volume * masterVolume *
          (i < attack
            ? i / attack
            : i < attack + decay
              ? 1 - ((i - attack) / decay) * (1 - sustainVolume)
              : i < attack + decay + sustain
                ? sustainVolume
                : i < length - delay
                  ? ((length - i - delay) / release) * sustainVolume
                  : 0);
        s = delay
          ? s / 2 + (delay > i ? 0 : (i < length - delay ? 1 : (length - i) / delay) * (b[(i - delay) | 0] || 0) / 2)
          : s;
      }
      const f = (freq += slide += deltaSlide) * Math.cos(modulation * tm++);
      t += f - f * noise * (1 - ((Math.sin(i) + 1) * 1e9 % 2));
      if (j && ++j > pitchJumpTime) {
        freq += pitchJump;
        startSlide;
        j = 0;
      }
      if (repeatTime && !(++r % repeatTime)) {
        freq = frequency;
        slide = startSlide;
        j = j || 1;
      }
    }
    return b;
  }

  function playParams(params, delaySec = 0) {
    if (!enabled) return;
    const ctx = ensureAC();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {});
      const samples = zzfxSamples(...params);
      if (!samples.length) return;
      const buf = ctx.createBuffer(1, samples.length, SAMPLE_RATE);
      buf.getChannelData(0).set(samples);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(ctx.currentTime + Math.max(0, delaySec));
    } catch (_) {
      // Silencieux en mode headless ou AudioContext verrouillé
    }
  }

  function play(name, arg) {
    if (!enabled) return;
    switch (name) {
      case 'click':
        playParams([0.35, 0.02, 740, 0.002, 0.012, 0.03, 0, 1.1, 1.2]);
        break;
      case 'go':
        playParams([0.55, 0.03, 520, 0.005, 0.04, 0.12, 1, 1.2, 2.5]);
        break;
      case 'arrive':
        playParams([0.65, 0.02, 587, 0.005, 0.06, 0.14, 1, 1.1, 0, 0, 147, 0.06]);
        playParams([0.60, 0.02, 880, 0.008, 0.08, 0.22, 0, 1.0], 0.08);
        break;
      case 'ok': {
        const st = Math.max(0, Math.min(10, Number(arg) || 0));
        const mul = Math.pow(1.045, st);
        playParams([0.75, 0.02, 523 * mul, 0.005, 0.05, 0.15, 1, 1.1, 0, 0, 131 * mul, 0.05]);
        playParams([0.70, 0.02, 784 * mul, 0.008, 0.07, 0.24, 0, 1.0], 0.09);
        break;
      }
      case 'ko':
        playParams([0.55, 0.03, 190, 0.01, 0.06, 0.20, 2, 1.4, -2.5]);
        break;
      case 'streak': {
        const notes = [587, 740, 880, 1175];
        notes.forEach((f, i) => {
          playParams([0.75, 0.01, f, 0.005, 0.05, 0.18, 1, 1.05], i * 0.065);
        });
        break;
      }
      case 'unlock': {
        const notes = [523, 659, 784, 1046, 1318];
        notes.forEach((f, i) => {
          playParams([0.8, 0.01, f, 0.008, 0.07, 0.24, 0, 1.0], i * 0.075);
        });
        break;
      }
      case 'daily': {
        const notes = [523, 659, 784, 988, 1046, 1318];
        notes.forEach((f, i) => {
          playParams([0.82, 0.01, f, 0.008, 0.08, 0.28, i % 2, 1.0], i * 0.07);
        });
        break;
      }
      case 'win': {
        const notes = [523, 659, 784, 1046];
        notes.forEach((f, i) => {
          playParams([0.78, 0.02, f, 0.006, 0.07, 0.24, 1, 1.1], i * 0.09);
        });
        break;
      }
      case 'crash':
        playParams([0.65, 0.08, 110, 0.005, 0.04, 0.18, 3, 1.6, -3.5, 0, 0, 0, 0, 0.65]);
        break;
      case 'horn':
        playParams([0.55, 0.02, 370, 0.01, 0.09, 0.08, 2, 1.2]);
        playParams([0.55, 0.02, 466, 0.01, 0.09, 0.08, 2, 1.2]);
        playParams([0.55, 0.02, 370, 0.01, 0.14, 0.10, 2, 1.2], 0.16);
        playParams([0.55, 0.02, 466, 0.01, 0.14, 0.10, 2, 1.2], 0.16);
        break;
      default:
        break;
    }
  }

  root.VilleSFX = {
    init(existingAC) { return ensureAC(existingAC); },
    setEnabled(on) { enabled = !!on; },
    isEnabled() { return enabled; },
    play,
    zzfx: playParams
  };
})(window);
