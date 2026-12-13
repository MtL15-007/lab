/* Ville des Maths : musique de conduite générée (Web Audio) et voix du GPS (synthèse vocale du navigateur).
   Aucun fichier son, aucun service extérieur : tout est calculé sur l’appareil.
   Chaque saison a son style (batterie, basse, accords, mélodie). La musique avance par sections
   d’environ 20 secondes (intro, couplet, variation, pause, refrain) avec une nouvelle mélodie
   et souvent une nouvelle grille d’accords à chaque section : elle ne tourne jamais en boucle.
   Plus la voiture roule vite, plus le tempo monte un peu et plus la batterie se remplit. */
(function () {
  'use strict';
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], HIJ = [0, 1, 4, 5, 7, 8, 10];
  // Grilles : x = coup, - = tenue, . = silence (16 doubles croches par mesure)
  const STYLES = {
    1: { // Printemps : pop funky et lumineuse
      bpm: 112, root: 53, scale: MAJ, swing: 0, sec: 12,
      progs: [[0, 4, 5, 3], [5, 3, 0, 4], [0, 5, 3, 4], [3, 4, 2, 5], [0, 2, 3, 4]],
      drums: { k: 'x.....x.x.....x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..............x.' },
      bass: ['r--.r.o.r--.f.a.', 'r.r..or.r--.f-a.', 'r--.o.r.f--.r.a.'], bassWave: 'sawtooth', bassCut: 700,
      comp: '..x...x...x..x..', compLen: 0.14, compWave: 'square', compCut: 2400, pad: 0,
      lead: { wave: 'square', cut: 2600, vol: 0.075, oct: 24, rh: ['x.x.x...x.x.x-..', 'x-.xx.x.x---..x.', '..x.x.x.x-..x.x.', 'x.xx..x.x.x.x---'] },
      arp: { wave: 'triangle', vol: 0.05 }, duck: 0.15
    },
    2: { // Été : tropical house
      bpm: 122, root: 55, scale: MAJ, swing: 0, sec: 12,
      progs: [[5, 3, 0, 4], [0, 4, 5, 3], [3, 0, 4, 5], [5, 4, 3, 4]],
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.', sh: 'x.xxx.xxx.xxx.xx' },
      bass: ['r..r..r.r..r..o.', '.r.r.r.ro.r.r.f.', 'r..f..o.r..r..a.'], bassWave: 'square', bassCut: 520,
      comp: '..x...x...x...x.', compLen: 0.16, compWave: 'sawtooth', compCut: 1900, pad: 0,
      lead: { wave: 'triangle', cut: 4200, vol: 0.12, oct: 24, rh: ['x..x..x.x..x..x.', '..x..x..x.x.x...', 'x-x-..x-x...x.x.', 'x..x..x...x.x.x.'] },
      arp: { wave: 'triangle', vol: 0.05 }, duck: 0.32
    },
    3: { // Automne : lo-fi hip-hop, piano électrique
      bpm: 90, root: 53, scale: MAJ, swing: 0.55, sec: 8, sev: true,
      progs: [[1, 4, 0, 5], [3, 2, 1, 4], [0, 5, 1, 4], [3, 4, 2, 5]],
      drums: { k: 'x......x..x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xx', o: '' },
      bass: ['r-----..f---..a-', 'r---..r.f-----a-', 'r-----r-o---f-a-'], bassWave: 'triangle', bassCut: 900,
      comp: 'x-------x--x----', compLen: 0, compWave: 'rhodes', compCut: 2200, pad: 0,
      lead: { wave: 'sine', cut: 5000, vol: 0.13, oct: 24, rh: ['x-----x.x---..x-', '..x-x---....x-x-', 'x---..x---x-----', 'x.x---x-....x---'] },
      arp: null, duck: 0.12
    },
    4: { // Hiver : synthwave nocturne
      bpm: 104, root: 52, scale: MIN, swing: 0, sec: 12,
      progs: [[0, 5, 2, 6], [0, 3, 5, 4], [5, 6, 0, 0], [0, 6, 5, 6], [3, 4, 0, 0]],
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', o: '' },
      bass: ['r.r.r.r.r.r.r.o.', 'r.r.o.r.r.r.o.f.', 'rrr.rrr.rrr.o.f.'], bassWave: 'sawtooth', bassCut: 600,
      comp: 'x---------------', compLen: 0, compWave: 'pad', compCut: 1300, pad: 1, bigSnare: true,
      lead: { wave: 'sawtooth', cut: 2200, vol: 0.075, oct: 24, rh: ['x-------x---x---', 'x---x---x-x-x---', 'x-----x-x-------', 'x---x-x-x---x---'] },
      arp: { wave: 'square', vol: 0.035 }, duck: 0.3
    },
    5: { // Désert doré : rythme maqsum, mode hijaz, cordes pincées
      bpm: 100, root: 50, scale: HIJ, swing: 0.15, sec: 8,
      progs: [[0, 0, 1, 0], [0, 6, 5, 0], [0, 3, 1, 0], [3, 1, 0, 0]],
      drums: { d: 'x.......x.......', t: '..x...x.....x...', r: 'x.xx.xx.x.xx.xx.' },
      bass: ['r--.r.f.r--.o.f.', 'r-.rr.f.r-.ro.f.', 'r--.f.r.r--.f.a.'], bassWave: 'triangle', bassCut: 800,
      comp: 'x---------------', compLen: 0, compWave: 'pad', compCut: 900, pad: 0.6, drone: true,
      lead: { wave: 'pluck', cut: 3200, vol: 0.14, oct: 24, rh: ['x.xxx...x.x.x---', 'x---x.x.xxx.x---', '.xx.x---x.x.x.x-', 'xxx.x.x.x---x.x.'] },
      arp: { wave: 'pluck', vol: 0.05 }, duck: 0.1
    }
  };
  // Sections : quelles couches jouent
  const SECTIONS = {
    intro: { kick: 1, snare: 0, hats: 1, bass: 0, comp: 1, lead: 0, arp: 0 },
    A: { kick: 1, snare: 1, hats: 1, bass: 1, comp: 1, lead: 1, arp: 0 },
    B: { kick: 1, snare: 1, hats: 1, bass: 1, comp: 1, lead: 1, arp: 1, up: 1 },
    pause: { kick: 0, snare: 0, hats: 0, bass: 0, comp: 1, lead: 1, arp: 1, soft: 1 },
    refrain: { kick: 1, snare: 1, hats: 2, bass: 1, comp: 1, lead: 1, arp: 1 }
  };
  const NEXT = { intro: ['A'], A: ['B', 'B', 'pause'], B: ['A', 'refrain', 'pause'], pause: ['refrain'], refrain: ['A', 'B'] };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function createMusic() {
    let ac = null, master = null, mus = null, drum = null, fx = null, noise = null;
    let on = false, theme = 1, timer = 0, nextT = 0, step = 0, seed = 1;
    let drive = 0, driveT = 0;
    // mode « exercice » : musique calme (accords doux, sans batterie) pendant qu’un exercice est ouvert
    let focus = false, resumeA = false;
    // état de la chanson
    let sec = 'intro', secBar = 0, prog = [0, 4, 5, 3], transpose = 0, bassPat = '', motif = null, answer = null, leadRh = '', arpDir = 1, lastPitch = 0;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const pick = a => a[Math.floor(rnd() * a.length) % a.length];

    function ensure() {
      if (ac) return true;
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ac.createDynamicsCompressor();
        master = ac.createGain(); master.gain.value = 0;
        master.connect(comp); comp.connect(ac.destination);
        drum = ac.createGain(); drum.gain.value = 0.6; drum.connect(master);
        mus = ac.createGain(); mus.gain.value = 0.6; mus.connect(master);
        // écho + réverbération légère pour la mélodie et les accords
        fx = ac.createGain(); fx.gain.value = 0.25;
        if (ac.createDelay) {
          const dl = ac.createDelay(1.5), fb = ac.createGain(), lp = ac.createBiquadFilter();
          dl.delayTime.value = 0.36; fb.gain.value = 0.32; lp.type = 'lowpass'; lp.frequency.value = 2600;
          fx.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(mus);
          fx._dl = dl;
        }
        if (ac.createConvolver) {
          const cv = ac.createConvolver(), len = Math.floor(ac.sampleRate * 1.6), ir = ac.createBuffer(2, len, ac.sampleRate);
          for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
          cv.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.5;
          fx.connect(cv); cv.connect(rg); rg.connect(master); fx._rv = cv;
        }
        const n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        noise = n;
        return true;
      } catch (e) { ac = null; return false; }
    }
    const env = (g, t, vol, a, dur) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    };
    // Une note synthétique : forme d’onde, filtre passe-bas (avec petite enveloppe), sortie
    function tone(midi, t, dur, wave, vol, cut, out, opts = {}) {
      const g = ac.createGain(), f = ac.createBiquadFilter();
      f.type = 'lowpass';
      const voices = wave === 'pad' ? [-9, 9] : wave === 'sawtooth' && opts.wide ? [-7, 7] : [0];
      const real = wave === 'pad' ? 'sawtooth' : wave === 'rhodes' ? 'sine' : wave === 'pluck' ? 'sawtooth' : wave;
      for (const dt of voices) {
        const o = ac.createOscillator(); o.type = real; o.frequency.value = mtof(midi);
        if (o.detune) o.detune.value = dt;
        o.connect(f); o.start(t); o.stop(t + dur + 0.1);
      }
      if (wave === 'rhodes') { // un peu de cloche par-dessus
        const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.type = 'sine'; o2.frequency.value = mtof(midi) * 2;
        env(g2, t, vol * 0.35, 0.005, Math.min(dur, 0.6)); o2.connect(g2); g2.connect(f); o2.start(t); o2.stop(t + dur + 0.1);
      }
      const c0 = wave === 'pluck' ? cut * 1.6 : cut;
      if (f.frequency.setValueAtTime) {
        f.frequency.setValueAtTime(c0, t);
        f.frequency.exponentialRampToValueAtTime(Math.max(120, wave === 'pluck' ? cut * 0.25 : cut * 0.6), t + Math.min(dur, wave === 'pluck' ? 0.25 : 0.9));
      } else f.frequency.value = c0;
      if (f.Q) f.Q.value = wave === 'pluck' ? 4 : 1;
      const atk = opts.atk != null ? opts.atk : (wave === 'pad' ? 0.35 : 0.008);
      env(g, t, vol, atk, dur);
      f.connect(g); g.connect(out || mus);
      if (opts.fx && fx) g.connect(fx);
    }
    function noiseHit(t, dur, vol, type, freq, q, out) {
      const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
      s.buffer = noise; f.type = type; f.frequency.value = freq; if (f.Q) f.Q.value = q || 0.7;
      env(g, t, vol, 0.002, dur);
      s.connect(f); f.connect(g); g.connect(out || drum);
      s.start(t, Math.random() * 0.7); s.stop(t + dur + 0.05);
      return g;
    }
    function kick(t, vol = 0.55) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      if (o.frequency.setValueAtTime) { o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.12); } else o.frequency.value = 60;
      env(g, t, vol, 0.003, 0.42); o.connect(g); g.connect(drum); o.start(t); o.stop(t + 0.5);
    }
    function snare(t, vol, big) {
      const g = noiseHit(t, big ? 0.3 : 0.18, vol, 'bandpass', 1900, 0.6);
      if (big && fx) g.connect(fx);
      const o = ac.createOscillator(), g2 = ac.createGain(); o.type = 'triangle'; o.frequency.value = 190;
      env(g2, t, vol * 0.6, 0.002, 0.1); o.connect(g2); g2.connect(drum); o.start(t); o.stop(t + 0.15);
    }
    const clap = (t, vol) => { for (let i = 0; i < 3; i++) noiseHit(t + i * 0.011, 0.12 + i * 0.03, vol * (i === 2 ? 1 : 0.6), 'bandpass', 1500, 1.2); };
    const hatC = (t, vol) => noiseHit(t, 0.045, vol, 'highpass', 8000);
    const hatO = (t, vol) => noiseHit(t, 0.28, vol, 'highpass', 7500);
    const crash = (t) => { const g = noiseHit(t, 1.4, 0.09, 'highpass', 5000); if (fx) g.connect(fx); };
    const riser = (t, dur) => {
      const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
      s.buffer = noise; s.loop = true; f.type = 'bandpass'; if (f.Q) f.Q.value = 2;
      if (f.frequency.setValueAtTime) { f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(6000, t + dur); } else f.frequency.value = 2000;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
      s.connect(f); f.connect(g); g.connect(drum); s.start(t); s.stop(t + dur + 0.1);
    };
    const dum = (t, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine';
      if (o.frequency.setValueAtTime) { o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.15); } else o.frequency.value = 80;
      env(g, t, vol, 0.003, 0.35); o.connect(g); g.connect(drum); o.start(t); o.stop(t + 0.4); };
    const tek = (t, vol) => { noiseHit(t, 0.06, vol, 'bandpass', 3400, 2.5);
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = 620; env(g, t, vol * 0.5, 0.001, 0.05); o.connect(g); g.connect(drum); o.start(t); o.stop(t + 0.08); };
    function duckAt(t, amt) {
      if (!amt || !mus.gain.setValueAtTime) return;
      mus.gain.setValueAtTime(0.6 * (1 - amt), t);
      mus.gain.linearRampToValueAtTime(0.6, t + 0.2);
    }

    // ---- harmonie et mélodie ----
    const S = () => STYLES[theme] || STYLES[1];
    // note de la gamme (indice pouvant dépasser 7) en MIDI
    const sn = (S0, i) => { const L = S0.scale.length, o = Math.floor(i / L); return S0.root + transpose + S0.scale[((i % L) + L) % L] + 12 * o; };
    const chordIdx = (deg, S0) => S0.sev ? [deg, deg + 2, deg + 4, deg + 6] : [deg, deg + 2, deg + 4];
    // Un motif d’une mesure : rythme + hauteurs relatives à la fondamentale de l’accord (en degrés)
    function makeMotif(rh) {
      const notes = []; let cur = pick([0, 2, 4, 7]);
      for (let i = 0; i < 16; i++) {
        if (rh[i] !== 'x') continue;
        let len = 1; while (i + len < 16 && rh[i + len] === '-') len++;
        if (i % 4 === 0) cur = pick([0, 2, 4, 7, 4, 2]); // temps fort : note de l’accord
        else cur = Math.max(-2, Math.min(9, cur + pick([-2, -1, -1, 1, 1, 2, 3, -3])));
        notes.push({ i, len, d: cur });
      }
      return notes;
    }
    function vary(m) { // même rythme, fin de phrase changée
      return m.map((n, k) => k < m.length - 2 ? n : { ...n, d: Math.max(-2, Math.min(9, n.d + pick([-2, -1, 1, 2, 3]))) });
    }
    function cadence(rh) { // dernière mesure de la phrase : finit longuement sur la fondamentale
      const m = makeMotif(rh); if (m.length) { const last = m[m.length - 1]; last.d = pick([0, 7]); last.len = Math.max(last.len, 16 - last.i); }
      return m;
    }
    function newSection(name) {
      const S0 = S();
      sec = name; secBar = 0;
      if (name !== 'intro' && (name === 'A' || rnd() < 0.7)) prog = pick(S0.progs);
      if (name === 'refrain' && rnd() < 0.3) transpose = pick([0, 2, -2, 5, -3]);
      if (name === 'A' && rnd() < 0.25) transpose = 0;
      bassPat = pick(S0.bass); leadRh = pick(S0.lead.rh);
      const m = makeMotif(leadRh);
      motif = [m, vary(m), m, cadence(pick(S0.lead.rh))];
      answer = [makeMotif(leadRh), vary(m), makeMotif(pick(S0.lead.rh)), cadence(leadRh)];
      arpDir = rnd() < 0.5 ? 1 : -1;
    }
    function resetSong() { seed = (theme * 977 + 13 + Math.floor(Math.random() * 100000)) % 2147483646 + 1; transpose = 0; step = 0; newSection('intro'); }

    // pendant un exercice : un accord tenu par mesure et une note de cloche toutes les deux mesures, très doux
    function focusStep(t, spb16) {
      const S0 = S(), st = step % 16, bar = secBar;
      const deg = prog[bar % prog.length], chord = chordIdx(deg, S0);
      if (st === 0) for (const k of chord) tone(sn(S0, k), t, spb16 * 16 * 1.15, 'pad', 0.055, 1100, mus, { fx: true, atk: 0.9 });
      if (st === 8 && bar % 2 === 1) tone(sn(S0, chord[(bar >> 1) % chord.length]) + 12, t, spb16 * 6, 'sine', 0.05, 2400, mus, { fx: true, atk: 0.02 });
    }
    function playStep(t, spb16) {
      if (focus) { focusStep(t, spb16); return; }
      const S0 = S(), L = SECTIONS[sec], st = step % 16, bar = secBar;
      const deg = prog[bar % prog.length], chord = chordIdx(deg, S0);
      const D = S0.drums, lastBar = bar === secLen() - 1;
      const on16 = (p) => p && p[st] === 'x';
      const fill = lastBar && st >= 12 && sec !== 'pause';
      const swingT = (st % 2 === 1 && S0.swing) ? t + spb16 * S0.swing * 0.5 : t;
      const busy = drive > 0.55;
      // batterie
      if (L.kick && (on16(D.k) || on16(D.d))) { if (D.d) dum(t, 0.55); else kick(t); duckAt(t, S0.duck); }
      if (L.snare && !fill && on16(D.s)) snare(t, 0.26, S0.bigSnare);
      if (L.snare && !fill && on16(D.c)) clap(t, 0.24);
      if (L.snare && !fill && on16(D.t)) tek(swingT, 0.3);
      if (fill) snare(t, 0.08 + (st - 12) * 0.05, false);
      if (L.hats) {
        if (on16(D.h)) hatC(swingT, st % 4 === 0 ? 0.07 : 0.05);
        if (on16(D.o)) hatO(swingT, 0.05);
        if (on16(D.r)) hatC(swingT, 0.035);
        if ((L.hats > 1 || busy) && D.sh && on16(D.sh)) hatC(swingT, 0.03);
        if ((L.hats > 1 || busy) && !D.sh && D.h && st % 2 === 1 && !on16(D.h)) hatC(swingT, 0.025);
      }
      if (lastBar && st === 0 && (NEXTPREVIEW === 'refrain')) riser(t, spb16 * 16);
      // basse
      if (L.bass && bassPat[st] && 'rofa'.includes(bassPat[st])) {
        let len = 1; while (st + len < 16 && bassPat[st + len] === '-') len++;
        const c = bassPat[st], nd = prog[(bar + 1) % prog.length];
        const m = c === 'r' ? sn(S0, deg) : c === 'o' ? sn(S0, deg) + 12 : c === 'f' ? sn(S0, deg + 4) : sn(S0, nd + (nd > deg ? -1 : 1));
        tone(m - 12, swingT, spb16 * len * 0.92, S0.bassWave, 0.2, S0.bassCut, mus, { atk: 0.006 });
      }
      // accords
      if (L.comp && S0.comp[st] === 'x') {
        let len = 1; while (st + len < 16 && S0.comp[st + len] === '-') len++;
        const dur = S0.compLen || spb16 * len;
        const v = (S0.compWave === 'pad' ? 0.05 * (S0.pad || 1) : S0.compWave === 'rhodes' ? 0.07 : 0.045) * (L.soft ? 0.8 : 1);
        for (const k of chord) tone(sn(S0, k), swingT, dur, S0.compWave, v, S0.compCut, mus, { fx: S0.compWave !== 'square' });
      }
      if (S0.drone && st === 0) tone(S0.root + transpose - 12, t, spb16 * 16, 'pad', 0.04, 500, mus);
      // arpège
      if (L.arp && S0.arp && st % 2 === 0) {
        const k = Math.floor(st / 2), idx = arpDir > 0 ? k % chord.length : chord.length - 1 - (k % chord.length);
        tone(sn(S0, chord[idx]) + 12 + (k >= chord.length ? 12 : 0), t, spb16 * 1.6, S0.arp.wave, S0.arp.vol, 3000, mus, { fx: true });
      }
      // mélodie
      if (L.lead && !(sec === 'pause' && bar < 2)) {
        const phrase = (bar >= 4 ? answer : motif)[bar % 4];
        for (const n of phrase) if (n.i === st) {
          const up = L.up ? 12 : 0;
          const m = sn(S0, deg + n.d) + S0.lead.oct - 12 + up;
          lastPitch = m;
          const cut = S0.lead.cut * (1 + drive * 0.5) * (L.soft ? 0.7 : 1);
          tone(m, swingT, spb16 * n.len * 0.95 + 0.05, S0.lead.wave, S0.lead.vol, cut, mus, { fx: true, wide: true });
        }
      }
      if (st === 0 && bar === 0 && sec !== 'intro' && sec !== 'pause') crash(t);
    }
    let NEXTPREVIEW = '';
    // l’intro est courte pour que le rythme arrive vite ; la pause dure une demi-section
    const secLen = () => sec === 'intro' ? 4 : sec === 'pause' ? Math.max(4, S().sec / 2) : S().sec;
    function schedule() {
      if (!ac || !on) return;
      drive += (driveT - drive) * 0.08;
      const S0 = S();
      while (nextT < ac.currentTime + 0.3) {
        const spb16 = 60 / (S0.bpm * (focus ? 0.8 : 1 + drive * 0.08)) / 4;
        if (step % 16 === 0 && step > 0) {
          secBar++;
          // fin de l’exercice : la musique de conduite repart sur une nouvelle section, avec une cymbale
          if (resumeA) { resumeA = false; NEXTPREVIEW = ''; newSection('A'); }
          if (secBar >= secLen()) { newSection(NEXTPREVIEW || pick(NEXT[sec])); }
          if (secBar === secLen() - 1) NEXTPREVIEW = pick(NEXT[sec]);
          else if (secBar === 0) NEXTPREVIEW = '';
        }
        playStep(nextT, spb16);
        nextT += spb16; step++;
      }
    }
    function fadeTo(v, sec2) {
      if (!ac) return;
      const t = ac.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(v, t + sec2);
    }
    return {
      // À appeler depuis un geste de l’utilisateur (clic, touche)
      start() {
        if (!ensure()) return false;
        if (ac.resume) ac.resume();
        if (on) return true;
        on = true; nextT = ac.currentTime + 0.1; resetSong();
        fadeTo(focus ? 0.3 : 0.58, 1.2);
        clearInterval(timer); timer = setInterval(schedule, 90); schedule();
        return true;
      },
      stop() { if (!ac || !on) return; on = false; fadeTo(0, 0.6); clearInterval(timer); },
      setTheme(n) {
        if (n === theme || !STYLES[n]) { theme = STYLES[n] ? n : theme; return; }
        theme = n;
        if (ac && on) { nextT = Math.max(nextT, ac.currentTime + 0.05); resetSong(); }
      },
      // 0 = à l’arrêt, 1 = pleine vitesse
      setDrive(x) { driveT = Math.max(0, Math.min(1, +x || 0)); },
      // true pendant un exercice : musique calme et plus basse ; false : la musique de conduite revient
      setFocus(b) {
        b = !!b; if (b === focus) return; focus = b; resumeA = !b;
        if (!ac) return;
        const t = ac.currentTime;
        if (drum.gain.setTargetAtTime) { drum.gain.cancelScheduledValues(t); drum.gain.setTargetAtTime(b ? 0 : 0.6, t, b ? 0.12 : 0.05); } else drum.gain.value = b ? 0 : 0.6;
        if (on) fadeTo(b ? 0.3 : 0.58, b ? 0.8 : 1.2);
      },
      get focus() { return focus; },
      suspend(b) { if (!ac) return; if (b) { if (ac.suspend) ac.suspend(); } else if (on && ac.resume) ac.resume(); },
      get playing() { return on; },
      get section() { return sec; },
      get styles() { return STYLES; }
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
