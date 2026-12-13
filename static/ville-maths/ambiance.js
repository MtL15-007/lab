/* Ville des Maths : musique douce générée (Web Audio) et voix du GPS (synthèse vocale du navigateur).
   Aucun fichier son, aucun service extérieur : tout est calculé sur l’appareil. */
(function () {
  'use strict';
  // Une ambiance par palier : 1 printemps, 2 été, 3 automne, 4 hiver, 5 désert doré
  const STYLES = {
    1: { bpm: 96, root: 60, scale: [0, 2, 4, 7, 9], prog: [0, 5, 3, 4], lead: 'triangle', bass: 'sine', pad: 0.5, hat: false, oct: 12, decay: 0.45, rest: 0.3 },
    2: { bpm: 108, root: 67, scale: [0, 2, 4, 7, 9], prog: [0, 3, 4, 0], lead: 'square', bass: 'triangle', pad: 0.35, hat: true, oct: 0, decay: 0.28, rest: 0.25 },
    3: { bpm: 84, root: 57, scale: [0, 3, 5, 7, 10], prog: [0, 5, 3, 4], lead: 'sine', bass: 'sine', pad: 0.7, hat: false, oct: 12, decay: 0.6, rest: 0.35 },
    4: { bpm: 72, root: 64, scale: [0, 2, 3, 7, 10], prog: [0, 3, 5, 4], lead: 'sine', bass: 'sine', pad: 0.8, hat: false, oct: 24, decay: 1.2, rest: 0.45 },
    5: { bpm: 90, root: 62, scale: [0, 1, 4, 5, 7, 8, 10], prog: [0, 0, 5, 0], lead: 'triangle', bass: 'triangle', pad: 0.45, hat: true, oct: 12, decay: 0.4, rest: 0.3, drone: true }
  };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function createMusic() {
    let ac = null, master = null, on = false, theme = 1, timer = 0, nextT = 0, step = 0, noise = null;
    let walk = 2, seed = 1;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    function ensure() {
      if (ac) return true;
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ac.createDynamicsCompressor();
        master = ac.createGain(); master.gain.value = 0;
        master.connect(comp); comp.connect(ac.destination);
        const n = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate), d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        noise = n;
        return true;
      } catch (e) { ac = null; return false; }
    }
    function note(freq, t, dur, type, vol, attack = 0.02) {
      const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
      o.type = type; o.frequency.value = freq;
      f.type = 'lowpass'; f.frequency.value = type === 'square' ? 1800 : 3200;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f); f.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.05);
    }
    function hat(t, vol) {
      const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
      s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 0.08);
    }
    function schedule() {
      if (!ac || !on) return;
      const S = STYLES[theme] || STYLES[1], spb = 60 / S.bpm / 2; // croches
      while (nextT < ac.currentTime + 0.45) {
        const bar = Math.floor(step / 8) % S.prog.length, beat = step % 8;
        const deg = S.prog[bar], sc = S.scale, root = S.root;
        const chordNote = k => root + sc[(deg + k) % sc.length] + 12 * Math.floor((deg + k) / sc.length);
        if (beat === 0) {
          note(mtof(chordNote(0) - 24), nextT, spb * 3.6, S.bass, 0.22, 0.03);
          if (S.pad) for (const k of [0, 2, 4]) note(mtof(chordNote(k) - 12), nextT, spb * 8, 'sine', 0.05 * S.pad, 0.5);
          if (S.drone) note(mtof(root - 24), nextT, spb * 8, 'sine', 0.06, 0.4);
        }
        if (beat === 4) note(mtof(chordNote(S.scale.length > 5 ? 4 : 3) - 24), nextT, spb * 3.2, S.bass, 0.16, 0.03);
        if (rnd() > S.rest) {
          walk = Math.max(0, Math.min(sc.length * 2 - 1, walk + Math.round((rnd() - 0.5) * 3.2)));
          if (beat === 0) walk = deg + (rnd() < 0.5 ? 0 : sc.length);
          const m = root + S.oct + sc[walk % sc.length] + 12 * Math.floor(walk / sc.length);
          note(mtof(m), nextT, S.decay + spb, S.lead, S.lead === 'square' ? 0.05 : 0.11);
        }
        if (S.hat && beat % 2 === 1) hat(nextT, 0.025);
        nextT += spb; step++;
      }
    }
    function fadeTo(v, sec) {
      if (!ac) return;
      const t = ac.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(v, t + sec);
    }
    return {
      // À appeler depuis un geste de l’utilisateur (clic, touche)
      start() {
        if (!ensure()) return false;
        if (ac.resume) ac.resume();
        if (on) return true;
        on = true; nextT = ac.currentTime + 0.1; step = 0; seed = theme * 977 + 13;
        fadeTo(0.35, 1.5);
        clearInterval(timer); timer = setInterval(schedule, 120); schedule();
        return true;
      },
      stop() { if (!ac || !on) return; on = false; fadeTo(0, 0.6); clearInterval(timer); },
      setTheme(n) {
        if (n === theme || !STYLES[n]) { theme = STYLES[n] ? n : theme; return; }
        theme = n; seed = n * 977 + 13; walk = 2;
        if (ac && on) { step = 0; nextT = Math.max(nextT, ac.currentTime + 0.05); }
      },
      suspend(b) { if (!ac) return; if (b) { if (ac.suspend) ac.suspend(); } else if (on && ac.resume) ac.resume(); },
      get playing() { return on; }
    };
  }

  function createVoice() {
    const ss = window.speechSynthesis;
    let voice = null;
    const pickVoice = () => {
      if (!ss || !ss.getVoices) return;
      const vs = ss.getVoices().filter(v => /^en(-|_|$)/i.test(v.lang));
      voice = vs.find(v => /en-US/i.test(v.lang) && v.localService) || vs.find(v => /en-GB/i.test(v.lang)) || vs[0] || null;
    };
    if (ss) { pickVoice(); if ('onvoiceschanged' in ss) ss.onvoiceschanged = pickVoice; }
    return {
      available: !!(ss && window.SpeechSynthesisUtterance),
      say(text, urgent) {
        if (!ss || !window.SpeechSynthesisUtterance) return;
        try {
          if (urgent) ss.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = voice ? voice.lang : 'en-US'; if (voice) u.voice = voice;
          u.rate = 1; u.pitch = 1; u.volume = 0.95;
          ss.speak(u);
        } catch (e) { }
      },
      cancel() { try { ss && ss.cancel(); } catch (e) { } }
    };
  }

  window.createAmbiance = function () { return { music: createMusic(), voice: createVoice() }; };
})();
