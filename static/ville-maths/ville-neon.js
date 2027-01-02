/* Ville des Maths 3D — Quartier Néon (aperçu local).
   Nouveau quartier de nuit à l'est de la ville : enseignes néon en symboles de maths,
   tours lumineuses, route mouillée et reflets, particules de lumière, gerbes d'eau selon la vitesse,
   drones et feux animés, transformation « Mode Néon » du véhicule, 8 missions de maths.
   Tout est procédural et original ; aucune donnée personnelle. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  // Géométrie du quartier (unités du monde : la ville d'origine va de x=0 à CITY_X1)
  const CITY_X1 = 3240, X1 = 5000;
  const ROAD_Z0 = 1040, ROAD_Z1 = 1160, ROAD_ZC = 1100;
  const GATE_X0 = 3252, GATE_X1 = 3472;
  const CROSS_X0 = 4140, CROSS_X1 = 4260;
  const DZ0 = 380, DZ1 = 1980;

  const COL = {
    pink: [1.0, 0.24, 0.72], cyan: [0.18, 0.92, 1.0], yellow: [1.0, 0.88, 0.25], purple: [0.66, 0.36, 1.0],
    green: [0.30, 1.0, 0.55], orange: [1.0, 0.52, 0.18], blue: [0.30, 0.55, 1.0], white: [0.95, 0.97, 1.0]
  };
  const PAL = [COL.pink, COL.cyan, COL.yellow, COL.purple, COL.green, COL.orange];

  const S = {
    ready: false, active: false, blend: 0, inside: false, announced: false,
    transform: false, tAnim: 0, spray: [], drift: [], drones: [], cars: [], lights: [], signs: [],
    low: false, car: null, rects: null, lang: () => false, toast: null, sfx: null, lastSpray: 0, frame: 0
  };
  const T = (fr, en) => (S.lang() ? en : fr);

  /* ---------------- Symboles de maths en tubes néon (segments 2D) ---------------- */
  // Chaque glyphe : liste de segments [x0,y0,x1,y1] dans une boîte 0..1 (y vers le haut)
  const GLYPH = {
    pi: [[0.05, 0.82, 0.95, 0.82], [0.30, 0.82, 0.24, 0.05], [0.70, 0.82, 0.70, 0.18], [0.70, 0.18, 0.92, 0.10]],
    sqrt: [[0.02, 0.45, 0.16, 0.36], [0.16, 0.36, 0.34, 0.04], [0.34, 0.04, 0.52, 0.96], [0.52, 0.96, 0.98, 0.96]],
    sum: [[0.92, 0.95, 0.10, 0.95], [0.10, 0.95, 0.56, 0.50], [0.56, 0.50, 0.10, 0.05], [0.10, 0.05, 0.92, 0.05]],
    inf: null, plus: [[0.5, 0.12, 0.5, 0.88], [0.12, 0.5, 0.88, 0.5]],
    eq: [[0.12, 0.64, 0.88, 0.64], [0.12, 0.36, 0.88, 0.36]],
    times: [[0.18, 0.18, 0.82, 0.82], [0.18, 0.82, 0.82, 0.18]],
    div: [[0.12, 0.5, 0.88, 0.5], [0.5, 0.78, 0.5, 0.80], [0.5, 0.2, 0.5, 0.22]],
    delta: [[0.5, 0.95, 0.06, 0.08], [0.06, 0.08, 0.94, 0.08], [0.94, 0.08, 0.5, 0.95]],
    pct: [[0.15, 0.08, 0.85, 0.92], [0.22, 0.78, 0.34, 0.78], [0.66, 0.22, 0.78, 0.22]]
  };
  const SEG = { // 7 segments
    a: [0.15, 0.95, 0.85, 0.95], b: [0.88, 0.92, 0.88, 0.53], c: [0.88, 0.47, 0.88, 0.08], d: [0.15, 0.05, 0.85, 0.05],
    e: [0.12, 0.47, 0.12, 0.08], f: [0.12, 0.92, 0.12, 0.53], g: [0.15, 0.5, 0.85, 0.5]
  };
  const DIG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  function glyphSegs(ch) {
    if (DIG[ch]) return DIG[ch].split('').map(k => SEG[k]);
    if (ch === '∞') { const s = []; for (let k = 0; k < 8; k++) { const a0 = k / 8 * TAU, a1 = (k + 1) / 8 * TAU; s.push([0.27 + Math.cos(a0) * 0.2, 0.5 + Math.sin(a0) * 0.26, 0.27 + Math.cos(a1) * 0.2, 0.5 + Math.sin(a1) * 0.26]); s.push([0.73 + Math.cos(a0) * 0.2, 0.5 + Math.sin(a0) * 0.26, 0.73 + Math.cos(a1) * 0.2, 0.5 + Math.sin(a1) * 0.26]); } return s; }
    const NAME = { 'π': 'pi', '√': 'sqrt', '∑': 'sum', '+': 'plus', '=': 'eq', '×': 'times', '÷': 'div', 'Δ': 'delta', '%': 'pct', ',': 'comma', '−': 'minus', '-': 'minus', '/': 'slash', '²': 'two' };
    if (ch === ',' ) return [[0.5, 0.12, 0.42, -0.08]];
    if (ch === '−' || ch === '-') return [[0.15, 0.5, 0.85, 0.5]];
    if (ch === '/') return [[0.2, 0.05, 0.8, 0.95]];
    if (ch === '²') return glyphSegs('2').map(([a, b, c, d]) => [0.2 + a * 0.6, 0.45 + b * 0.55, 0.2 + c * 0.6, 0.45 + d * 0.55]);
    return GLYPH[NAME[ch]] || [];
  }
  const GWID = { '1': 0.45, ',': 0.3, '²': 0.5, '∞': 1.5 };

  // Dessine une suite de glyphes sur un plan vertical. face : 'S' (vers +z), 'N' (vers -z), 'E' (vers +x), 'W' (vers -x)
  function neonText(mb, text, cx, cy, cz, face, size, col, thick, alpha = 1) {
    const chars = [...text];
    const widths = chars.map(c => (GWID[c] || (c === ' ' ? 0.5 : 0.8)) * size);
    const gap = size * 0.22;
    const total = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
    let u = -total / 2;
    const put = (uu, vv) => {
      // uu le long du texte (gauche->droite vu de face), vv vertical
      if (face === 'S') return [cx + uu, cy + vv, cz];
      if (face === 'N') return [cx - uu, cy + vv, cz];
      if (face === 'E') return [cx, cy + vv, cz - uu];
      return [cx, cy + vv, cz + uu];
    };
    const t = thick;
    chars.forEach((c, i) => {
      const w = widths[i];
      for (const [x0, y0, x1, y1] of glyphSegs(c)) {
        const p0 = put(u + x0 * w, (y0 - 0.5) * size), p1 = put(u + x1 * w, (y1 - 0.5) * size);
        tube(mb, p0, p1, t, col, alpha);
      }
      u += w + gap;
    });
  }
  function tube(mb, p0, p1, t, col, alpha) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const horiz = Math.abs(dy) < Math.hypot(dx, dz);
    const x0 = Math.min(p0[0], p1[0]), x1 = Math.max(p0[0], p1[0]);
    const y0 = Math.min(p0[1], p1[1]), y1 = Math.max(p0[1], p1[1]);
    const z0 = Math.min(p0[2], p1[2]), z1 = Math.max(p0[2], p1[2]);
    if (Math.abs(dx) > 0.5 || Math.abs(dz) > 0.5) {
      // segment oblique : chaîne de petits cubes le long du segment (fiable, sans rotation)
      const len = Math.hypot(dx, dy, dz);
      const n = Math.max(2, Math.ceil(len / (t * 1.1)));
      for (let k = 0; k <= n; k++) {
        const f = k / n, x = p0[0] + dx * f, y = p0[1] + dy * f, z = p0[2] + dz * f;
        mb.box(x - t, y - t, z - t, x + t, y + t, z + t, col, col, 2, 2, alpha);
      }
      return;
    }
    mb.box(x0 - t, y0 - t, z0 - t, x1 + t, y1 + t, z1 + t, col, col, 2, 2, alpha);
  }

  /* ---------------- Construction statique du quartier ---------------- */
  const towers = [];
  function tower(x, z, w, d, h, col, accent) { towers.push({ x, z, w, d, h, col, accent }); }
  function defineTowers() {
    if (towers.length) return;
    const dark = ['#141a33', '#1a1f3d', '#10162c', '#1d1a3a', '#121d36'];
    // côté nord de l'avenue
    tower(3560, 560, 230, 380, 210, dark[0], COL.pink);
    tower(3830, 520, 260, 420, 330, dark[1], COL.cyan);
    tower(3860, 960 - 0, 0, 0, 0, dark[0], COL.cyan);
    towers.pop();
    tower(4290, 540, 250, 400, 260, dark[2], COL.yellow);
    tower(4570, 500, 300, 440, 420, dark[3], COL.purple);
    tower(3560, 1500, 240, 400, 240, dark[4], COL.green);
    tower(3840, 1540, 250, 380, 300, dark[0], COL.orange);
    tower(4300, 1520, 260, 400, 360, dark[1], COL.pink);
    tower(4590, 1560, 280, 360, 230, dark[2], COL.cyan);
    // fond du quartier
    tower(4880 - 60, 760, 120, 220, 520, dark[3], COL.cyan);
    tower(4880 - 60, 1300, 120, 220, 470, dark[0], COL.pink);
  }

  function buildStatic(mb, rects) {
    defineTowers();
    const body = c => c;
    for (const tw of towers) {
      const x0 = tw.x, z0 = tw.z, x1 = tw.x + tw.w, z1 = tw.z + tw.d;
      const base = hex(tw.col);
      mb.box(x0, 0, z0, x1, tw.h, z1, base, [base[0] * 1.3, base[1] * 1.3, base[2] * 1.4], 1, 0, 1);
      // bandes lumineuses verticales sur les arêtes
      const a = tw.accent, e = 2.2;
      for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
        mb.box(cx - e, 4, cz - e, cx + e, tw.h - 2, cz + e, a, a, 2, 2, 0.95);
      }
      // couronne lumineuse au sommet + antenne
      mb.box(x0 - 3, tw.h, z0 - 3, x1 + 3, tw.h + 5, z1 + 3, a, a, 2, 2, 0.9);
      mb.box((x0 + x1) / 2 - 2, tw.h + 5, (z0 + z1) / 2 - 2, (x0 + x1) / 2 + 2, tw.h + 46, (z0 + z1) / 2 + 2, [0.3, 0.32, 0.4], [0.3, 0.32, 0.4], 0, 0, 1);
      mb.box((x0 + x1) / 2 - 4, tw.h + 46, (z0 + z1) / 2 - 4, (x0 + x1) / 2 + 4, tw.h + 54, (z0 + z1) / 2 + 4, COL.pink, COL.pink, 2, 2, 1);
      // bandeaux horizontaux néon
      for (let y = 60; y < tw.h - 30; y += 70) {
        mb.box(x0 - 1.2, y, z1 + 0.2, x1 + 1.2, y + 2.4, z1 + 1.6, a, a, 2, 2, 0.55);
        mb.box(x0 - 1.2, y, z0 - 1.6, x1 + 1.2, y + 2.4, z0 - 0.2, a, a, 2, 2, 0.55);
      }
      if (rects) rects.push({ x: x0, y: z0, w: tw.w, h: tw.d });
    }

    // Enseignes : panneaux sombres + symboles néon, face à l'avenue
    const sign = (text, cx, cy, cz, face, size, col, bw) => {
      const bh = size * 1.45, t = 3;
      const back = [0.04, 0.05, 0.10];
      if (face === 'S' || face === 'N') {
        const zz = face === 'S' ? cz - 4 : cz + 4;
        mb.box(cx - bw / 2, cy - bh / 2, Math.min(cz, zz), cx + bw / 2, cy + bh / 2, Math.max(cz, zz), back, back, 0, 0, 1);
        // cadre néon
        frame(mb, cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2, face === 'S' ? cz + 0.6 : cz - 0.6, 'z', col);
      } else {
        const xx = face === 'E' ? cx - 4 : cx + 4;
        mb.box(Math.min(cx, xx), cy - bh / 2, cz - bw / 2, Math.max(cx, xx), cy + bh / 2, cz + bw / 2, back, back, 0, 0, 1);
        frame(mb, cz - bw / 2, cy - bh / 2, cz + bw / 2, cy + bh / 2, face === 'E' ? cx + 0.6 : cx - 0.6, 'x', col);
      }
      const off = face === 'S' ? 1.6 : face === 'N' ? -1.6 : face === 'E' ? 1.6 : -1.6;
      neonText(mb, text, cx + (face === 'E' || face === 'W' ? off : 0), cy, cz + (face === 'S' || face === 'N' ? off : 0), face, size, col, Math.max(1.6, size * 0.045));
      S.signs.push({ text, cx, cy, cz, face, col, size });
    };
    // façades sud des tours nord (z = 940..960) regardent vers +z ? Les tours nord ont z de 500 à ~940-960 : leur face sud est z1.
    sign('π', 3675, 120, 941, 'S', 70, COL.pink, 120);
    sign('3,14', 3960, 150, 941, 'S', 52, COL.cyan, 190);
    sign('∑', 4415, 140, 941, 'S', 70, COL.yellow, 120);
    sign('√2', 4720, 170, 941, 'S', 60, COL.purple, 170);
    // façades nord des tours sud (z0 ≈ 1500) regardent vers -z
    sign('√', 3680, 130, 1500, 'N', 70, COL.green, 120);
    sign('½ + ¼', 3965, 140, 1540, 'N', 44, COL.orange, 230);
    sign('x²', 4430, 150, 1520, 'N', 64, COL.pink, 150);
    sign('∞', 4730, 130, 1560, 'N', 64, COL.cyan, 170);
    // grandes enseignes verticales sur les côtés
    sign('Δ = b² − 4ac', 3558, 150, 750, 'W', 26, COL.yellow, 250);
    sign('7 × 8 = 56', 4870, 160, 870, 'W', 26, COL.green, 230);

    // Portail / tunnel d'entrée : arche néon
    const arch = COL.cyan;
    for (const x of [GATE_X0 + 30, GATE_X1 - 30]) {
      for (const z of [ROAD_Z0 - 26, ROAD_Z1 + 26]) {
        mb.box(x - 5, 0, z - 5, x + 5, 150, z + 5, [0.10, 0.12, 0.2], [0.1, 0.12, 0.2], 0, 0, 1);
        mb.box(x - 1.6, 6, z + 5.2, x + 1.6, 146, z + 6.4, arch, arch, 2, 2, 0.9);
        mb.box(x - 1.6, 6, z - 6.4, x + 1.6, 146, z - 5.2, arch, arch, 2, 2, 0.9);
      }
      mb.box(x - 6, 150, ROAD_Z0 - 32, x + 6, 160, ROAD_Z1 + 32, [0.08, 0.09, 0.16], [0.08, 0.09, 0.16], 0, 0, 1);
    }
    // toit du tunnel (semi ouvert) avec liserés
    mb.box(GATE_X0 + 20, 166, ROAD_Z0 - 36, GATE_X1 - 20, 172, ROAD_Z1 + 36, [0.06, 0.07, 0.13], [0.06, 0.07, 0.13], 0, 0, 0.92);
    mb.box(GATE_X0 + 20, 160, ROAD_Z0 - 37, GATE_X1 - 20, 165, ROAD_Z0 - 34, COL.pink, COL.pink, 2, 2, 1);
    mb.box(GATE_X0 + 20, 160, ROAD_Z1 + 34, GATE_X1 - 20, 165, ROAD_Z1 + 37, COL.pink, COL.pink, 2, 2, 1);
    neonText(mb, 'π ∑ √', (GATE_X0 + GATE_X1) / 2, 196, ROAD_Z0 - 38, 'N', 40, COL.yellow, 2.2);
    neonText(mb, 'NÉON', (GATE_X0 + GATE_X1) / 2, 196, ROAD_Z1 + 38, 'S', 40, COL.pink, 2.2);

    // Lampadaires néon le long de l'avenue
    for (let x = 3540; x < 4840; x += 180) {
      for (const z of [ROAD_Z0 - 14, ROAD_Z1 + 14]) {
        mb.box(x - 2.5, 0, z - 2.5, x + 2.5, 92, z + 2.5, [0.16, 0.18, 0.26], [0.16, 0.18, 0.26], 0, 0, 1);
        const c = ((x / 180) | 0) % 2 ? COL.cyan : COL.pink;
        mb.box(x - 9, 90, z - 9, x + 9, 96, z + 9, c, c, 2, 2, 1);
      }
    }

    // Feux tricolores au croisement
    for (const [x, z] of [[CROSS_X0 - 16, ROAD_Z0 - 16], [CROSS_X1 + 16, ROAD_Z1 + 16]]) {
      mb.box(x - 3, 0, z - 3, x + 3, 80, z + 3, [0.12, 0.13, 0.18], [0.12, 0.13, 0.18], 0, 0, 1);
      mb.box(x - 8, 80, z - 6, x + 8, 116, z + 6, [0.05, 0.05, 0.08], [0.05, 0.05, 0.08], 0, 0, 1);
      S.lights.push({ x, z });
    }

    // Murs de limite du quartier (invisibles côté collision, visibles : bordures basses lumineuses)
    if (rects) {
      rects.push({ x: CITY_X1 - 14, y: 0, w: 16, h: ROAD_Z0 - 4 });
      rects.push({ x: CITY_X1 - 14, y: ROAD_Z1 + 4, w: 16, h: 2720 - ROAD_Z1 });
      rects.push({ x: X1 - 30, y: 0, w: 30, h: 2720 });
      rects.push({ x: CITY_X1, y: DZ0 - 30, w: X1 - CITY_X1, h: 30 });
      rects.push({ x: CITY_X1, y: DZ1, w: X1 - CITY_X1, h: 30 });
      // piliers du tunnel
      for (const x of [GATE_X0 + 30, GATE_X1 - 30]) for (const z of [ROAD_Z0 - 26, ROAD_Z1 + 26]) rects.push({ x: x - 9, y: z - 9, w: 18, h: 18 });
    }
    // bordures lumineuses au sol
    const edge = [0.25, 0.2, 0.5];
    mb.box(CITY_X1 + 4, 0, DZ0 - 6, X1 - 30, 10, DZ0, edge, COL.purple, 0, 2, 1);
    mb.box(CITY_X1 + 4, 0, DZ1, X1 - 30, 10, DZ1 + 6, edge, COL.purple, 0, 2, 1);
    mb.box(X1 - 36, 0, DZ0, X1 - 30, 10, DZ1, edge, COL.cyan, 0, 2, 1);
    S.ready = true;
  }
  function frame(mb, u0, v0, u1, v1, w, axis, col) {
    const t = 1.8;
    const put = (a0, b0, a1, b1) => {
      if (axis === 'z') mb.box(a0, b0, w - 0.8, a1, b1, w + 0.8, col, col, 2, 2, 0.9);
      else mb.box(w - 0.8, b0, a0, w + 0.8, b1, a1, col, col, 2, 2, 0.9);
    };
    put(u0, v1 - t, u1, v1 + t); put(u0, v0 - t, u1, v0 + t); put(u0 - t, v0, u0 + t, v1); put(u1 - t, v0, u1 + t, v1);
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }

  /* ---------------- Sol : route mouillée ---------------- */
  function paintGround(g) {
    // sol sombre du quartier
    g.fillStyle = '#0c0f1c';
    g.fillRect(CITY_X1, 0, X1 - CITY_X1, 2720);
    // îlots / trottoirs
    g.fillStyle = '#161a2c';
    const blocks = [[3480, DZ0, CROSS_X0, ROAD_Z0], [CROSS_X1, DZ0, X1 - 30, ROAD_Z0], [3480, ROAD_Z1, CROSS_X0, DZ1], [CROSS_X1, ROAD_Z1, X1 - 30, DZ1]];
    for (const [x0, z0, x1, z1] of blocks) g.fillRect(x0, z0, x1 - x0, z1 - z0);
    // route mouillée : asphalte très sombre bleuté
    g.fillStyle = '#070912';
    g.fillRect(CITY_X1 - 120, ROAD_Z0, X1 - 30 - CITY_X1 + 120, ROAD_Z1 - ROAD_Z0);
    g.fillRect(CROSS_X0, DZ0, CROSS_X1 - CROSS_X0, DZ1 - DZ0);
    // reflets colorés étirés sur la chaussée (reflet des enseignes)
    const refl = (x, z, w, h, col, a) => {
      const grd = g.createLinearGradient(0, z, 0, z + h);
      grd.addColorStop(0, rgba(col, a)); grd.addColorStop(1, rgba(col, 0));
      g.fillStyle = grd; g.fillRect(x, z, w, h);
    };
    const reflUp = (x, z, w, h, col, a) => {
      const grd = g.createLinearGradient(0, z, 0, z + h);
      grd.addColorStop(0, rgba(col, 0)); grd.addColorStop(1, rgba(col, a));
      g.fillStyle = grd; g.fillRect(x, z, w, h);
    };
    const spots = [[3640, COL.pink], [3900, COL.cyan], [4380, COL.yellow], [4680, COL.purple], [3700, COL.green], [3980, COL.orange], [4440, COL.pink], [4740, COL.cyan]];
    spots.forEach(([x, c], i) => { if (i < 4) refl(x, ROAD_Z0, 70, 110, c, 0.42); else reflUp(x, ROAD_Z1 - 110, 70, 110, c, 0.62); });
    // flaques
    for (let k = 0; k < 26; k++) {
      const x = 3300 + Math.random() * 1640, z = ROAD_Z0 + 8 + Math.random() * 104;
      g.fillStyle = 'rgba(120,150,220,.10)';
      g.beginPath(); g.ellipse(x, z, 18 + Math.random() * 30, 6 + Math.random() * 9, 0, 0, TAU); g.fill();
    }
    // lignes centrales lumineuses
    g.fillStyle = 'rgba(90,220,255,.55)';
    for (let x = CITY_X1 - 100; x < X1 - 80; x += 90) { if (x > CROSS_X0 - 30 && x < CROSS_X1 + 30) continue; g.fillRect(x, ROAD_ZC - 3, 46, 6); }
    for (let z = DZ0 + 20; z < DZ1 - 20; z += 90) { if (z > ROAD_Z0 - 30 && z < ROAD_Z1 + 30) continue; g.fillRect((CROSS_X0 + CROSS_X1) / 2 - 3, z, 6, 46); }
    // bords de route néon
    g.fillStyle = 'rgba(255,70,190,.55)'; g.fillRect(CITY_X1 - 100, ROAD_Z0 + 2, X1 - 30 - CITY_X1 + 100, 3);
    g.fillStyle = 'rgba(60,230,255,.55)'; g.fillRect(CITY_X1 - 100, ROAD_Z1 - 5, X1 - 30 - CITY_X1 + 100, 3);
    // passages piétons
    g.fillStyle = 'rgba(220,230,255,.35)';
    for (let s = 8; s < 112; s += 16) { g.fillRect(CROSS_X0 - 26, ROAD_Z0 + s, 20, 8); g.fillRect(CROSS_X1 + 6, ROAD_Z0 + s, 20, 8); }
  }
  function rgba(c, a) { return `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`; }

  /* ---------------- Lieux et missions ---------------- */
  const PLACES_DEF = {
    neonporte: { cx: 3560, name: 'Porte Néon', en: 'Neon Gate', mx: 3560 },
    neonpi: { cx: 3960, name: 'Place π', en: 'Pi Square', mx: 3960 },
    neonsum: { cx: 4400, name: 'Tour ∑', en: 'Sigma Tower', mx: 4400 },
    neonsqrt: { cx: 4720, name: 'Galerie √', en: 'Root Gallery', mx: 4720 }
  };
  function addPlaces(PLACES) {
    for (const k in PLACES_DEF) {
      const d = PLACES_DEF[k];
      PLACES[k] = { key: k, i: 7, j: 2, name: d.name, cx: d.cx, cy: ROAD_ZC - 60, mx: d.mx, my: ROAD_ZC, neon: true };
    }
  }

  function missions(H) {
    const { ri, pick, F, tx } = H;
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const figText = (lines, cols) => (g, w, h) => {
      g.fillStyle = '#0d1024'; g.fillRect(0, 0, w, h);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach((ln, i) => {
        g.font = `bold ${Math.round(Math.min(h / (lines.length + 1), w / (ln.length * 0.62 + 1)))}px system-ui, sans-serif`;
        g.fillStyle = cols[i % cols.length]; g.shadowColor = cols[i % cols.length]; g.shadowBlur = 14;
        g.fillText(ln, w / 2, h * (i + 1) / (lines.length + 1));
      });
      g.shadowBlur = 0;
    };
    const NEON = ['#ff4fc3', '#4fe3ff', '#ffe45c', '#a86bff'];
    return [
      { id: 'nn1', gen() {
        const a = ri(2, 6), b = a + ri(1, 4), c = ri(1, b - 1);
        return { story: tx(`À la Porte Néon, une enseigne affiche la fraction ${a}/${b} de sa luminosité. Le technicien veut l’écrire avec le dénominateur ${b * 2}.`, `At the Neon Gate, a sign shows the fraction ${a}/${b} of its brightness. The technician wants to write it with denominator ${b * 2}.`),
          fig: figText([`${a}/${b} = ?/${b * 2}`], NEON),
          steps: [{ q: tx(`Complète : ${a}/${b} = ?/${b * 2}`, `Complete: ${a}/${b} = ?/${b * 2}`), fields: [F('= ', a * 2)],
            hint: [tx(`Le dénominateur passe de ${b} à ${b * 2} : il est multiplié par 2.`, `The denominator goes from ${b} to ${b * 2}: it is multiplied by 2.`), tx('Pour garder une fraction égale, multiplie aussi le numérateur par 2.', 'To keep an equal fraction, multiply the numerator by 2 as well.')],
            sol: tx(`${a}/${b} = ${a}×2 / ${b}×2 = ${a * 2}/${b * 2}.`, `${a}/${b} = ${a}×2 / ${b}×2 = ${a * 2}/${b * 2}.`) },
          { q: tx(`Une autre enseigne est allumée aux ${c}/${b}. Quelle fraction des lampes est éteinte ? (dénominateur ${b})`, `Another sign has ${c}/${b} of its lights on. What fraction of the lights is off? (denominator ${b})`), fields: [F('= ', b - c), F('/', b)],
            hint: [tx('Allumées + éteintes = le tout, c’est-à-dire 1.', 'On + off = the whole, that is 1.'), tx(`1 = ${b}/${b}, donc éteintes = ${b}/${b} − ${c}/${b}.`, `1 = ${b}/${b}, so off = ${b}/${b} − ${c}/${b}.`)],
            sol: tx(`${b}/${b} − ${c}/${b} = ${b - c}/${b}.`, `${b}/${b} − ${c}/${b} = ${b - c}/${b}.`) }] };
      } },
      { id: 'nn2', gen() {
        const n = pick([40, 60, 80, 120, 150, 200]), p = pick([10, 20, 25, 50]);
        const r = n * p / 100;
        return { story: tx(`Sur la Place π, un panneau publicitaire a ${n} pixels lumineux. ${p} % d’entre eux sont roses.`, `On Pi Square, a billboard has ${n} light pixels. ${p}% of them are pink.`),
          fig: figText([`${p} % × ${n}`], NEON),
          steps: [{ q: tx(`Combien de pixels sont roses ?`, `How many pixels are pink?`), fields: [F('', r)],
            hint: [tx('Prendre p % d’un nombre, c’est multiplier ce nombre par p/100.', 'Taking p% of a number means multiplying it by p/100.'), tx(`${p} % de ${n} = ${n} × ${p} / 100.`, `${p}% of ${n} = ${n} × ${p} / 100.`)],
            sol: tx(`${n} × ${p} / 100 = ${r}. Il y a ${r} pixels roses.`, `${n} × ${p} / 100 = ${r}. There are ${r} pink pixels.`) }] };
      } },
      { id: 'nn3', gen() {
        const d = pick([2, 4, 5, 10]), k = ri(2, 6);
        const peri = Math.round(2 * d * 3.14 * 10) / 10;
        return { story: tx(`Le rond lumineux de la Place π a un diamètre de ${d * 10} m. On prend π ≈ 3,14.`, `The glowing circle on Pi Square has a diameter of ${d * 10} m. We use π ≈ 3.14.`),
          fig: figText(['P = π × d', `d = ${d * 10} m`], NEON),
          steps: [{ q: tx('Quel est le périmètre du rond, en mètres ?', 'What is the perimeter of the circle, in metres?'), fields: [F('P =', peri, 'm')],
            hint: [tx('Le périmètre d’un cercle vaut π × diamètre.', 'The perimeter of a circle is π × diameter.'), tx(`P ≈ 3,14 × ${d * 10}.`, `P ≈ 3.14 × ${d * 10}.`)],
            sol: tx(`P ≈ 3,14 × ${d * 10} = ${String(peri).replace('.', ',')} m.`, `P ≈ 3.14 × ${d * 10} = ${peri} m.`) },
          { q: tx(`Un drone fait ${k} tours complets de ce rond. Quelle distance parcourt-il ? (arrondis au dixième)`, `A drone flies ${k} full laps around this circle. What distance does it cover? (round to one decimal place)`), fields: [F('', Math.round(peri * k * 10) / 10, 'm')],
            hint: [tx('Un tour = un périmètre.', 'One lap = one perimeter.'), tx(`Distance = ${k} × ${String(peri).replace('.', ',')}.`, `Distance = ${k} × ${peri}.`)],
            sol: tx(`${k} × ${String(peri).replace('.', ',')} = ${String(Math.round(peri * k * 10) / 10).replace('.', ',')} m.`, `${k} × ${peri} = ${Math.round(peri * k * 10) / 10} m.`) }] };
      } },
      { id: 'nn4', gen() {
        const a = ri(3, 9), x = ri(2, 12), b = ri(1, 15), c = a * x + b;
        return { story: tx(`La Tour ∑ affiche une énigme : ${a}x + ${b} = ${c}. Trouve x pour allumer la tour.`, `Sigma Tower shows a puzzle: ${a}x + ${b} = ${c}. Find x to light up the tower.`),
          fig: figText([`${a}x + ${b} = ${c}`], NEON),
          steps: [{ q: tx('Quelle est la valeur de x ?', 'What is the value of x?'), fields: [F('x =', x)],
            hint: [tx(`Enlève ${b} des deux côtés : ${a}x = ${c} − ${b}.`, `Subtract ${b} from both sides: ${a}x = ${c} − ${b}.`), tx(`Puis divise par ${a}.`, `Then divide by ${a}.`)],
            sol: tx(`${a}x = ${c} − ${b} = ${c - b}, donc x = ${c - b} / ${a} = ${x}.`, `${a}x = ${c} − ${b} = ${c - b}, so x = ${c - b} / ${a} = ${x}.`) }] };
      } },
      { id: 'nn5', gen() {
        const n = ri(6, 20);
        const s = n * (n + 1) / 2;
        return { story: tx(`La Tour ∑ additionne les étages lumineux : 1 + 2 + 3 + … + ${n}.`, `Sigma Tower adds up its glowing floors: 1 + 2 + 3 + … + ${n}.`),
          fig: figText([`1 + 2 + … + ${n}`], NEON),
          steps: [{ q: tx('Quelle est la somme ?', 'What is the sum?'), fields: [F('', s)],
            hint: [tx('Astuce : associe le premier et le dernier, le deuxième et l’avant-dernier…', 'Tip: pair the first and the last, the second and the second-to-last…'), tx(`Chaque paire vaut ${n + 1}, et il y a ${n} / 2 = ${String(n / 2).replace('.', ',')} paires. Formule : n(n + 1)/2.`, `Each pair equals ${n + 1}, and there are ${n} / 2 = ${n / 2} pairs. Formula: n(n + 1)/2.`)],
            sol: tx(`${n} × ${n + 1} / 2 = ${s}.`, `${n} × ${n + 1} / 2 = ${s}.`) }] };
      } },
      { id: 'nn6', gen() {
        const r = ri(3, 12), sq = r * r;
        return { story: tx(`À la Galerie √, un carré lumineux a une aire de ${sq} m².`, `At the Root Gallery, a glowing square has an area of ${sq} m².`),
          fig: figText([`A = ${sq} m²`, 'c = √A'], NEON),
          steps: [{ q: tx('Quelle est la longueur d’un côté du carré ?', 'How long is one side of the square?'), fields: [F('c =', r, 'm')],
            hint: [tx('L’aire d’un carré vaut côté × côté.', 'The area of a square is side × side.'), tx(`Cherche le nombre qui, multiplié par lui-même, donne ${sq} : c’est √${sq}.`, `Find the number which, multiplied by itself, gives ${sq}: that is √${sq}.`)],
            sol: tx(`${r} × ${r} = ${sq}, donc √${sq} = ${r}. Le côté mesure ${r} m.`, `${r} × ${r} = ${sq}, so √${sq} = ${r}. The side is ${r} m long.`) }] };
      } },
      { id: 'nn7', gen() {
        let a, b, d; do { a = ri(2, 9); b = ri(2, 9); d = gcd(a, b); } while (d === 1 || a === b);
        return { story: tx(`Pour décorer la Galerie √, on découpe une plaque de ${a * 6} cm sur ${b * 6} cm en carrés identiques, les plus grands possible.`, `To decorate the Root Gallery, a ${a * 6} cm by ${b * 6} cm plate is cut into identical squares, as large as possible.`),
          fig: figText([`${a * 6} cm × ${b * 6} cm`], NEON),
          steps: [{ q: tx('Quelle est la longueur du côté d’un carré, en cm ?', 'How long is the side of one square, in cm?'), fields: [F('', d * 6, 'cm')],
            hint: [tx('Le côté doit diviser les deux dimensions : c’est le PGCD.', 'The side must divide both dimensions: it is the GCD.'), tx(`PGCD(${a * 6} ; ${b * 6}) : utilise l’algorithme d’Euclide ou les diviseurs communs.`, `GCD(${a * 6}, ${b * 6}): use the Euclidean algorithm or the common divisors.`)],
            sol: tx(`PGCD(${a * 6} ; ${b * 6}) = ${d * 6}. Les carrés ont un côté de ${d * 6} cm.`, `GCD(${a * 6}, ${b * 6}) = ${d * 6}. The squares have sides of ${d * 6} cm.`) },
          { q: tx('Combien de carrés obtient-on ?', 'How many squares do you get?'), fields: [F('', (a / d) * (b / d))],
            hint: [tx(`Sur la longueur : ${a * 6} / ${d * 6} = ${a / d}. Sur la largeur : ${b * 6} / ${d * 6} = ${b / d}.`, `Along the length: ${a * 6} / ${d * 6} = ${a / d}. Along the width: ${b * 6} / ${d * 6} = ${b / d}.`)],
            sol: tx(`${a / d} × ${b / d} = ${(a / d) * (b / d)} carrés.`, `${a / d} × ${b / d} = ${(a / d) * (b / d)} squares.`) }] };
      } },
      { id: 'nn8', gen() {
        const x = ri(2, 9), y = ri(2, 9);
        const s = x + y, p = x * y;
        return { story: tx(`Grand défi néon ! Deux nombres vérifient x + y = ${s} et x × y = ${p}.`, `Neon grand challenge! Two numbers satisfy x + y = ${s} and x × y = ${p}.`),
          fig: figText([`x + y = ${s}`, `x × y = ${p}`], NEON),
          steps: [{ q: tx('Trouve les deux nombres (le plus petit d’abord).', 'Find the two numbers (smallest first).'), fields: [F('x =', Math.min(x, y)), F('y =', Math.max(x, y))],
            hint: [tx('Cherche deux nombres dont la somme et le produit correspondent.', 'Look for two numbers whose sum and product match.'), tx(`Essaie les paires de facteurs de ${p} et vérifie leur somme.`, `Try the factor pairs of ${p} and check their sum.`)],
            sol: tx(`${Math.min(x, y)} + ${Math.max(x, y)} = ${s} et ${Math.min(x, y)} × ${Math.max(x, y)} = ${p}.`, `${Math.min(x, y)} + ${Math.max(x, y)} = ${s} and ${Math.min(x, y)} × ${Math.max(x, y)} = ${p}.`) },
          { q: tx('Calcule x² + y². (Astuce : (x + y)² = x² + 2xy + y²)', 'Compute x² + y². (Tip: (x + y)² = x² + 2xy + y²)'), fields: [F('x² + y² =', x * x + y * y)],
            hint: [tx(`x² + y² = (x + y)² − 2xy = ${s}² − 2 × ${p}.`, `x² + y² = (x + y)² − 2xy = ${s}² − 2 × ${p}.`)],
            sol: tx(`${s * s} − ${2 * p} = ${x * x + y * y}.`, `${s * s} − ${2 * p} = ${x * x + y * y}.`) }] };
      } }
    ];
  }

  /* ---------------- État, transformation, commandes ---------------- */
  function setup(o) {
    S.car = o.car; S.lang = o.isEN || S.lang; S.toast = o.toast; S.sfx = o.sfx;
    // bouton HUD
    const btns = document.querySelector('#hudR .btns');
    if (btns) {
      const b = document.createElement('button');
      b.className = 'ib'; b.id = 'bNeon'; b.type = 'button'; b.textContent = '🌃';
      b.title = T('Quartier Néon (GPS)', 'Neon District (GPS)'); b.setAttribute('aria-label', b.title);
      b.addEventListener('click', () => o.gps && o.gps('neonporte'));
      btns.insertBefore(b, btns.firstChild);
      const t = document.createElement('button');
      t.className = 'ib'; t.id = 'bXform'; t.type = 'button'; t.textContent = '💠';
      t.title = T('Transformation Mode Néon (X)', 'Neon Mode transformation (X)'); t.setAttribute('aria-label', t.title);
      t.addEventListener('click', toggleTransform);
      btns.insertBefore(t, b.nextSibling);
    }
    const touch = document.querySelector('#touch');
    if (touch) {
      const tb = document.createElement('button');
      tb.id = 'btnX'; tb.type = 'button'; tb.textContent = '💠';
      tb.setAttribute('aria-label', T('Transformation Mode Néon', 'Neon Mode transformation'));
      tb.style.cssText = 'position:absolute;left:calc(14px + env(safe-area-inset-left));top:calc(236px + env(safe-area-inset-top));width:54px;height:54px;border-radius:50%;font-size:26px;border:2px solid rgba(255,90,210,.8);background:rgba(20,12,40,.72);color:#fff;box-shadow:0 0 16px rgba(255,80,210,.45)';
      tb.addEventListener('pointerdown', e => { e.preventDefault(); toggleTransform(); });
      touch.appendChild(tb);
    }
    addEventListener('keydown', e => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'KeyX' && !e.repeat && o.canAct()) toggleTransform();
    });
    // drones et voitures du quartier
    for (let k = 0; k < 5; k++) S.drones.push({ x: 3500 + k * 280, z: k % 2 ? 980 : 1230, y: 120 + k * 22, ph: k * 1.3, col: PAL[k % PAL.length], sp: 40 + k * 9 });
    for (let k = 0; k < 6; k++) S.cars.push({ x: 3300 + k * 260, lane: k % 2, sp: 120 + (k * 17) % 60, col: PAL[(k + 2) % PAL.length] });
    S.active = true;
  }
  function toggleTransform() {
    S.transform = !S.transform;
    if (S.toast) S.toast(S.transform ? T('💠 Mode Néon activé : ailerons déployés, vitesse + !', '💠 Neon Mode on: fins deployed, extra speed!') : T('💠 Mode Néon désactivé', '💠 Neon Mode off'), 2000);
    if (S.sfx) try { S.sfx(S.transform ? 'go' : 'click'); } catch (_) {}
  }
  function speedMul() { return S.transform ? 1.18 : 1; }

  function update(dt, playing) {
    const car = S.car; if (!car) return;
    const target = car.x > CITY_X1 - 60 ? 1 : 0;
    S.blend += (target - S.blend) * (1 - Math.exp(-2.2 * dt));
    const inside = car.x > CITY_X1 - 20;
    if (inside && !S.inside) { S.inside = true; if (S.toast) S.toast(T('🌃 Bienvenue dans le Quartier Néon ! Missions néon : suis les balises.', '🌃 Welcome to the Neon District! Neon missions: follow the beacons.'), 3200); }
    if (!inside && S.inside && car.x < CITY_X1 - 80) S.inside = false;
    S.tAnim += ((S.transform ? 1 : 0) - S.tAnim) * (1 - Math.exp(-5 * dt));
    if (!playing) return;
    for (const d of S.drones) { d.x += d.sp * dt; if (d.x > 4880) d.x = 3280; }
    for (const c of S.cars) { const dir = c.lane ? 1 : -1; c.x += dir * c.sp * dt; if (c.x > 4900) c.x = 3260; if (c.x < 3260) c.x = 4900; }
  }
  function nightBoost() { return S.blend; }
  function districtName() { return S.car && S.car.x > CITY_X1 - 20; }

  /* ---------------- Rendu dynamique ---------------- */
  function drawDynamic(mb, st) {
    if (!S.active) return;
    const low = !!st.low;
    const car = st.car, time = st.timeSec, dt = Math.min(st.dt || 0.016, 0.05);
    const sp = Math.hypot(car.vx, car.vy);
    if (S.blend > 0.02) {
      // drones
      const nd = low ? 3 : S.drones.length;
      for (let k = 0; k < nd; k++) {
        const d = S.drones[k];
        const y = d.y + Math.sin(time * 1.4 + d.ph) * 8;
        const z = d.z + Math.sin(time * 0.6 + d.ph) * 30;
        mb.box(d.x - 9, y - 3, z - 9, d.x + 9, y + 3, z + 9, [0.12, 0.13, 0.2], [0.15, 0.16, 0.24], 0, 0, 1);
        mb.box(d.x - 11, y - 4, z - 2, d.x + 11, y - 1.5, z + 2, d.col, d.col, 2, 2, 1);
        if (!low) for (const [ox, oz] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) mb.box(d.x + ox - 5, y + 3, z + oz - 5, d.x + ox + 5, y + 3.8, z + oz + 5, [0.5, 0.55, 0.7], [0.5, 0.55, 0.7], 0, 0, 0.45);
        // faisceau vers le sol
        if (!low) mb.box(d.x - 1.5, 1, z - 1.5, d.x + 1.5, y - 3, z + 1.5, d.col, d.col, 2, 2, 0.10);
      }
      // voitures du trafic (silhouettes lumineuses)
      for (const c of S.cars) {
        const z = c.lane ? ROAD_ZC + 30 : ROAD_ZC - 30;
        const dir = c.lane ? 1 : -1;
        mb.rotBox(c.x, z, dir > 0 ? 0 : Math.PI, -24, 3, -11, 24, 15, 11, [0.08, 0.09, 0.15], 3, 1);
        mb.rotBox(c.x, z, dir > 0 ? 0 : Math.PI, -14, 15, -9, 10, 24, 9, [0.10, 0.14, 0.24], 3, 1);
        mb.rotBox(c.x, z, dir > 0 ? 0 : Math.PI, -25, 4, -11.5, -23, 7, 11.5, [1, 0.15, 0.2], 2, 1);
        mb.rotBox(c.x, z, dir > 0 ? 0 : Math.PI, 23, 5, -10, 25, 8, 10, [0.8, 0.95, 1], 2, 1);
        mb.rotBox(c.x, z, dir > 0 ? 0 : Math.PI, -20, 2.2, -12, 20, 3.2, 12, c.col, 2, 0.9);
      }
      // feux tricolores animés
      const ph = (time % 9) / 9;
      S.lights.forEach((L, i) => {
        const p = (ph + i * 0.5) % 1;
        const cols = [[1, 0.12, 0.18], [1, 0.65, 0.1], [0.15, 1, 0.4]];
        const on = p < 0.45 ? 0 : p < 0.55 ? 1 : 2;
        for (let k = 0; k < 3; k++) {
          const y = 108 - k * 11;
          const c = k === on ? cols[k] : cols[k].map(v => v * 0.15);
          mb.box(L.x - 4, y - 4, L.z - 7, L.x + 4, y + 4, L.z + 7, c, c, 2, 2, 1);
        }
      });
      // particules de lumière qui dérivent
      const want = low ? 26 : 90;
      while (S.drift.length < want) S.drift.push({ x: 3260 + Math.random() * 1640, z: DZ0 + Math.random() * (DZ1 - DZ0), y: 10 + Math.random() * 200, ph: Math.random() * TAU, col: PAL[Math.floor(Math.random() * PAL.length)], s: 1.6 + Math.random() * 2.4 });
      for (const p of S.drift) {
        p.y += Math.sin(time * 0.8 + p.ph) * 6 * dt + 3 * dt;
        p.x += Math.cos(time * 0.5 + p.ph) * 10 * dt;
        if (p.y > 230) p.y = 8;
        const s = p.s * (0.8 + 0.2 * Math.sin(time * 3 + p.ph));
        mb.box(p.x - s, p.y - s, p.z - s, p.x + s, p.y + s, p.z + s, p.col, p.col, 2, 2, 0.85 * S.blend);
      }
    }
    // gerbes d'eau : intensité selon la vitesse, seulement sur la route mouillée du quartier
    const wet = car.x > CITY_X1 - 80;
    if (wet && sp > 40) {
      const rate = (low ? 18 : 60) * Math.min(1, sp / 260);
      S.lastSpray += rate * dt;
      const fx = Math.cos(car.a), fz = Math.sin(car.a);
      while (S.lastSpray >= 1) {
        S.lastSpray -= 1;
        for (const side of [-1, 1]) {
          const bx = car.x - fx * 22 - fz * side * 11, bz = car.y - fz * 22 + fx * side * 11;
          S.spray.push({ x: bx, y: 2, z: bz, vx: -fx * sp * 0.25 - fz * side * (20 + Math.random() * 40), vz: -fz * sp * 0.25 + fx * side * (20 + Math.random() * 40), vy: 40 + Math.random() * 50 * Math.min(1, sp / 200), life: 0.55 + Math.random() * 0.3, max: 0.85 });
        }
      }
      if (S.spray.length > 260) S.spray.splice(0, S.spray.length - 260);
    }
    for (let i = S.spray.length - 1; i >= 0; i--) {
      const p = S.spray[i];
      p.life -= dt;
      if (p.life <= 0) { S.spray.splice(i, 1); continue; }
      p.vy -= 160 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y = Math.max(0.6, p.y + p.vy * dt);
      const a = Math.max(0, p.life / p.max);
      const s = 0.9 + (1 - a) * 1.5;
      mb.box(p.x - s * 0.55, p.y - s * 1.6, p.z - s * 0.55, p.x + s * 0.55, p.y + s * 1.6, p.z + s * 0.55, [0.70, 0.90, 1.0], [0.8, 0.95, 1.0], 2, 2, 0.5 * a);
    }

    // transformation du véhicule
    const k = S.tAnim;
    if (k > 0.01 && st.camMode !== 'hood') {
      const fx = Math.cos(car.a), fz = Math.sin(car.a);
      const roll = st.roll || 0;
      const glow = [0.25, 0.95, 1.0], pink = [1.0, 0.28, 0.78];
      // bandes lumineuses latérales
      for (const side of [-1, 1]) {
        mb.rotBox(car.x, car.y, car.a, -24, 5.5, side * 12.2 - 1.2, 22, 7.5, side * 12.2 + 1.2, glow, 2, 0.95 * k, roll);
        // ailerons latéraux qui se déploient
        mb.rotBox(car.x, car.y, car.a, -30, 12, side * (12 + 10 * k) - 1.5, -12, 14, side * (12 + 10 * k) + 1.5, pink, 2, 0.95 * k, roll);
        mb.rotBox(car.x, car.y, car.a, -22, 12.5, Math.min(side * 12, side * (12 + 10 * k)), -19, 13.5, Math.max(side * 12, side * (12 + 10 * k)), pink, 2, 0.8 * k, roll);
      }
      // aileron arrière
      mb.rotBox(car.x, car.y, car.a, -30, 20 + 8 * k, -17, -25, 22 + 8 * k, 17, glow, 2, 0.95 * k, roll);
      mb.rotBox(car.x, car.y, car.a, -28, 15, -15, -26, 20 + 8 * k, -13, [0.2, 0.22, 0.3], 0, k, roll);
      mb.rotBox(car.x, car.y, car.a, -28, 15, 13, -26, 20 + 8 * k, 15, [0.2, 0.22, 0.3], 0, k, roll);
      // halo sous la voiture
      mb.rotBox(car.x, car.y, car.a, -30, 0.5, -18, 30, 1.2, 18, glow, 2, 0.28 * k);
      // roues inclinées : disques lumineux inclinés
      for (const [lx, side] of [[15, -1], [15, 1], [-15, -1], [-15, 1]]) {
        mb.rotBox(car.x, car.y, car.a, lx - 8, 1, side * 12 - 2.5, lx + 8, 15, side * 12 + 2.5, glow, 2, 0.35 * k, side * 0.45 * k, 0, 8);
      }
      // traînée
      if (sp > 60 && Math.random() < (low ? 0.4 : 0.9)) {
        for (const side of [-6, 6]) S.trailQ.push({ x: car.x - fx * 28 - fz * side, y: 6, z: car.y - fz * 28 + fx * side, life: 0.4 });
      }
    }
    for (let i = S.trailQ.length - 1; i >= 0; i--) {
      const p = S.trailQ[i]; p.life -= dt;
      if (p.life <= 0) { S.trailQ.splice(i, 1); continue; }
      const a = p.life / 0.4, s = 3 * a + 1;
      mb.box(p.x - s, p.y - s, p.z - s, p.x + s, p.y + s, p.z + s, i % 2 ? COL.pink : COL.cyan, i % 2 ? COL.pink : COL.cyan, 2, 2, 0.8 * a);
    }
  }
  S.trailQ = [];

  window.VilleNeon = {
    CITY_X1, X1, buildStatic, paintGround, addPlaces, missions, setup, update, drawDynamic, nightBoost, speedMul, toggleTransform,
    state: S, districtName,
    placesEN: Object.fromEntries(Object.entries(PLACES_DEF).map(([k, v]) => [k, v.en])),
    isTransformed: () => S.transform
  };
})();
