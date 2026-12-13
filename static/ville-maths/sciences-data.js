/* Missions supplémentaires de Physique & Chimie pour Ville des Sciences 3D (Le Labo)
 * Chargé avant le script principal dans static/ville-maths/index.html.
 * Aucune donnée envoyée : tout fonctionne 100 % en local.
 */
(function () {
  'use strict';

  window.createSciencesMissions = function (H) {
    const { ri, pick, fmt, isNice, F, figBase, drawCar, label, arrowLine, pillText, rrect, TAU } = H;

    /* ---- Figures utilitaires Chimie / Physique ---- */
    function drawBeaker(g, x, y, w, h, fillRatio, liqCol, title, sub) {
      const ly = y + h * (1 - fillRatio);
      g.fillStyle = liqCol;
      g.fillRect(x + 4, ly, w - 8, y + h - ly - 3);
      // Ménisque
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.fillRect(x + 6, ly, w - 12, 4);
      // Parois du bécher
      g.strokeStyle = '#1a2140';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(x - 4, y);
      g.lineTo(x + 2, y + 6);
      g.lineTo(x + 2, y + h);
      g.lineTo(x + w - 2, y + h);
      g.lineTo(x + w - 2, y + 6);
      g.lineTo(x + w + 4, y);
      g.stroke();
      // Graduations
      g.lineWidth = 1.2;
      for (let k = 1; k <= 4; k++) {
        const gy = y + h - (h * 0.8 * k) / 4;
        g.beginPath();
        g.moveTo(x + 3, gy);
        g.lineTo(x + 12, gy);
        g.stroke();
      }
      if (title) label(g, title, x + w / 2, y - 14, '#1a2140', 'center', 13);
      if (sub) label(g, sub, x + w / 2, y + h + 16, '#5a6488', 'center', 12);
    }

    const PHYSICS = [
      /* ---------- PHYSIQUE · NIVEAU 1 ---------- */
      {
        id: 'p1', dept: 'physique', level: 1, place: 'centrale', dest: 'tour', icon: '🔌',
        title: 'La loi d’Ohm à la tour', topic: 'Physique · Loi d’Ohm (U = R × I)',
        intro: 'Un capteur de la Tour de la radio clignote : apporte un multimètre depuis la Centrale solaire pour vérifier le circuit !',
        gen() {
          const R = pick([20, 25, 40, 50, 60, 80, 100, 120, 150, 200]);
          const I = pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8]);
          const U = Math.round(R * I * 100) / 100;
          let U2, R2, I2;
          do {
            R2 = pick([15, 20, 25, 30, 40, 50, 60, 80, 100]);
            I2 = pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2]);
            U2 = Math.round(R2 * I2 * 100) / 100;
          } while (R2 === R || !isNice(U2, 1));
          const ImA = Math.round(I2 * 1000);
          return {
            story: `Te voilà à la Tour de la radio ! Un dipôle ohmique de résistance R = ${R} Ω est traversé par un courant d’intensité I = ${fmt(I)} A.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const cx = w / 2, cy = h * 0.52, bw = Math.min(w - 130, 280), bh = 110;
              g.strokeStyle = '#1a2140'; g.lineWidth = 2.5;
              g.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh);
              // Pile à gauche
              g.fillStyle = '#fff'; g.fillRect(cx - bw / 2 - 12, cy - 18, 24, 36);
              g.strokeStyle = '#1a2140'; g.lineWidth = 3;
              g.beginPath(); g.moveTo(cx - bw / 2 - 14, cy - 8); g.lineTo(cx - bw / 2 + 14, cy - 8); g.stroke();
              g.lineWidth = 5;
              g.beginPath(); g.moveTo(cx - bw / 2 - 7, cy + 8); g.lineTo(cx - bw / 2 + 7, cy + 8); g.stroke();
              label(g, 'Générateur', cx - bw / 2 - 22, cy, '#5a6488', 'right', 12);
              // Résistance en haut
              g.fillStyle = '#fff3c4'; g.strokeStyle = '#e8590c'; g.lineWidth = 2.5;
              rrect(g, cx - 44, cy - bh / 2 - 15, 88, 30, 6); g.fill(); g.stroke();
              label(g, `R = ${R} Ω`, cx, cy - bh / 2, '#1a2140', 'center', 14);
              // Ampèremètre à droite
              g.fillStyle = '#eafaf6'; g.strokeStyle = '#0f8f7a'; g.lineWidth = 2.5;
              g.beginPath(); g.arc(cx + bw / 2, cy, 18, 0, TAU); g.fill(); g.stroke();
              label(g, 'A', cx + bw / 2, cy, '#0f8f7a', 'center', 15);
              label(g, `I = ${fmt(I)} A`, cx + bw / 2 + 26, cy, '#0f8f7a', 'left', 13);
              // Flèche tension U
              arrowLine(g, cx - 52, cy - bh / 2 - 34, cx + 52, cy - bh / 2 - 34, '#d23b30');
              label(g, 'U = ? V', cx, cy - bh / 2 - 48, '#d23b30', 'center', 15);
            },
            steps: [
              {
                q: `Quelle est la tension U aux bornes de la résistance R = ${R} Ω ?`,
                fields: [F('U =', U, 'V')],
                hint: [
                  'Applique la loi d’Ohm : U = R × I (U en volts, R en ohms, I en ampères).',
                  `Calcule U = ${R} × ${fmt(I)}.`
                ],
                sol: `U = R × I = ${R} × ${fmt(I)} = ${fmt(U)} V.`
              },
              {
                q: `Un second capteur reçoit une tension U = ${fmt(U2)} V et est traversé par un courant I = ${ImA} mA. Quelle est sa résistance R ?`,
                fields: [F('R =', R2, 'Ω')],
                hint: [
                  `Convertis d’abord l’intensité en ampères : 1 A = 1 000 mA, donc ${ImA} mA = ${fmt(I2)} A.`,
                  'De U = R × I on tire R = U ÷ I.',
                  `Calcule R = ${fmt(U2)} ÷ ${fmt(I2)}.`
                ],
                sol: `I = ${ImA} ÷ 1 000 = ${fmt(I2)} A. Donc R = U ÷ I = ${fmt(U2)} ÷ ${fmt(I2)} = ${R2} Ω.`
              }
            ]
          };
        }
      },

      /* ---------- PHYSIQUE · NIVEAU 2 ---------- */
      {
        id: 'p2', dept: 'physique', level: 2, place: 'parking', dest: 'atelier', icon: '🏗️',
        title: 'La grue de l’atelier', topic: 'Physique · Poids et masse (P = m × g)',
        intro: 'Des pièces lourdes attendent au Parking : transporte les mesures jusqu’à l’Atelier mécanique pour régler la grue !',
        gen() {
          const gT = 9.8, gL = 1.6;
          const m = pick([15, 20, 25, 30, 40, 50, 60, 75, 80, 120]);
          const P = Math.round(m * gT * 10) / 10;
          const PL = Math.round(m * gL * 10) / 10;
          let m2;
          do { m2 = pick([10, 15, 25, 35, 45, 50, 65, 80, 90, 100]); } while (m2 === m);
          const P2 = Math.round(m2 * gT * 10) / 10;
          return {
            story: `À l’atelier, une grue doit soulever un moteur de masse m = ${m} kg. Sur Terre, l’intensité de la pesanteur vaut g = 9,8 N/kg (sur la Lune : g_Lune = 1,6 N/kg).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const cx = w * 0.42;
              // Poutre de la grue
              g.fillStyle = '#ffd23f'; g.strokeStyle = '#1a2140'; g.lineWidth = 2;
              g.fillRect(40, 24, w - 80, 16); g.strokeRect(40, 24, w - 80, 16);
              // Câble
              g.strokeStyle = '#5a6488'; g.lineWidth = 3;
              g.beginPath(); g.moveTo(cx, 40); g.lineTo(cx, 96); g.stroke();
              // Bloc moteur
              g.fillStyle = '#4aa8ff'; g.strokeStyle = '#1a2140'; g.lineWidth = 2;
              rrect(g, cx - 44, 96, 88, 56, 8); g.fill(); g.stroke();
              label(g, `m = ${m} kg`, cx, 124, '#fff', 'center', 15);
              // Vecteur Poids P vers le bas
              g.strokeStyle = '#d23b30'; g.lineWidth = 4;
              g.beginPath(); g.moveTo(cx, 152); g.lineTo(cx, 212); g.stroke();
              g.fillStyle = '#d23b30';
              g.beginPath(); g.moveTo(cx, 222); g.lineTo(cx - 8, 206); g.lineTo(cx + 8, 206); g.closePath(); g.fill();
              pillText(g, 'P = ? N', cx + 60, 188, '#d23b30');
              // Encart g
              g.fillStyle = '#f5f7fc'; g.strokeStyle = '#cfd5e6'; g.lineWidth = 1.5;
              rrect(g, w * 0.66, 68, w * 0.3, 86, 10); g.fill(); g.stroke();
              label(g, '🌍 Terre : 9,8 N/kg', w * 0.81, 96, '#1a2140', 'center', 12);
              label(g, '🌙 Lune : 1,6 N/kg', w * 0.81, 128, '#5a6488', 'center', 12);
            },
            steps: [
              {
                q: `Calcule l’intensité du poids P du moteur sur Terre (en newtons, N).`,
                fields: [F('P =', P, 'N', 0.15)],
                hint: [
                  'Le poids se calcule avec la relation P = m × g.',
                  `Ici m = ${m} kg et g = 9,8 N/kg.`,
                  `Calcule P = ${m} × 9,8.`
                ],
                sol: `P = m × g = ${m} × 9,8 = ${fmt(P, 1)} N.`
              },
              {
                q: `Si on transportait ce même moteur sur la Lune (g = 1,6 N/kg), quel serait son poids ?`,
                fields: [F('P_Lune =', PL, 'N', 0.15)],
                hint: [
                  'La masse d’un objet ne change jamais : sur la Lune, m vaut toujours ' + m + ' kg.',
                  `Calcule P_Lune = ${m} × 1,6.`
                ],
                sol: `La masse reste ${m} kg, donc P_Lune = ${m} × 1,6 = ${fmt(PL, 1)} N.`
              },
              {
                q: `Un second colis a un poids de ${fmt(P2, 1)} N sur Terre. Quelle est sa masse m ?`,
                fields: [F('m =', m2, 'kg')],
                hint: [
                  'De P = m × g on tire m = P ÷ g.',
                  `Calcule m = ${fmt(P2, 1)} ÷ 9,8.`
                ],
                sol: `m = P ÷ g = ${fmt(P2, 1)} ÷ 9,8 = ${m2} kg.`
              }
            ]
          };
        }
      },
      {
        id: 'p3', dept: 'physique', level: 2, place: 'musee', dest: 'mairie', icon: '⚖️',
        title: 'L’enquête sur le métal inconnu', topic: 'Physique · Masse volumique (ρ = m ÷ V)',
        intro: 'Le Musée des sciences a trouvé une pièce métallique mystérieuse. Apporte le rapport à l’Hôtel de ville !',
        gen() {
          const MATS = [
            { name: 'Aluminium', rho: 2.7, col: '#b8c4d4' },
            { name: 'Fer', rho: 7.8, col: '#6d7788' },
            { name: 'Cuivre', rho: 8.9, col: '#d47c4a' },
            { name: 'Argent', rho: 10.5, col: '#dde4ec' }
          ];
          const mat = pick(MATS);
          const V0 = pick([40, 50, 60, 80, 100]);
          const dV = pick([20, 25, 30, 40, 50]);
          const V1 = V0 + dV;
          const m = Math.round(mat.rho * dV * 10) / 10;
          const V2 = pick([60, 80, 100, 120, 150]);
          const m2 = Math.round(mat.rho * V2 * 10) / 10;
          return {
            story: `L’objet a une masse m = ${fmt(m, 1)} g. Plongé dans une éprouvette contenant ${V0} mL d’eau, le niveau monte à ${V1} mL (rappel : 1 mL = 1 cm³).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              drawBeaker(g, 54, 52, 66, 130, 0.45, '#bfe3ff', 'Avant', `${V0} mL`);
              arrowLine(g, 136, 118, 178, 118, '#1a2140');
              drawBeaker(g, 194, 52, 66, 130, 0.72, '#91caff', 'Après', `${V1} mL`);
              // Bloc immergé
              g.fillStyle = mat.col; g.strokeStyle = '#1a2140'; g.lineWidth = 1.5;
              rrect(g, 212, 148, 30, 28, 4); g.fill(); g.stroke();
              // Balance / fiche
              g.fillStyle = '#f5f7fc'; g.strokeStyle = '#cfd5e6'; g.lineWidth = 1.5;
              rrect(g, 290, 44, w - 310, 148, 10); g.fill(); g.stroke();
              label(g, `Balance : m = ${fmt(m, 1)} g`, 290 + (w - 310) / 2, 68, '#d23b30', 'center', 14);
              label(g, 'Repères (g/cm³) :', 290 + (w - 310) / 2, 96, '#5a6488', 'center', 12);
              label(g, 'Alu 2,7 · Fer 7,8', 290 + (w - 310) / 2, 124, '#1a2140', 'center', 12);
              label(g, 'Cuivre 8,9 · Argent 10,5', 290 + (w - 310) / 2, 150, '#1a2140', 'center', 12);
            },
            steps: [
              {
                q: `Quel est le volume V de l’objet (en cm³) ?`,
                fields: [F('V =', dV, 'cm³')],
                hint: [
                  'Le volume de l’objet est égal au volume d’eau déplacé : V = V₂ − V₁.',
                  `Calcule V = ${V1} − ${V0} (et 1 mL = 1 cm³).`
                ],
                sol: `V = ${V1} − ${V0} = ${dV} mL = ${dV} cm³.`
              },
              {
                q: `Calcule la masse volumique ρ de ce métal (en g/cm³).`,
                fields: [F('ρ =', mat.rho, 'g/cm³', 0.06)],
                hint: [
                  'La masse volumique se calcule avec ρ = m ÷ V.',
                  `Calcule ρ = ${fmt(m, 1)} ÷ ${dV}.`
                ],
                sol: `ρ = ${fmt(m, 1)} ÷ ${dV} = ${fmt(mat.rho, 1)} g/cm³ : c’est donc du ${mat.name} !`
              },
              {
                q: `Quelle serait la masse d’un bloc du même métal (${mat.name}) de volume ${V2} cm³ ?`,
                fields: [F('m =', m2, 'g', 0.2)],
                hint: [
                  'De ρ = m ÷ V on tire m = ρ × V.',
                  `Calcule m = ${fmt(mat.rho, 1)} × ${V2}.`
                ],
                sol: `m = ${fmt(mat.rho, 1)} × ${V2} = ${fmt(m2, 1)} g.`
              }
            ]
          };
        }
      },
      {
        id: 'p4', dept: 'physique', level: 2, place: 'tour', dest: 'lac', icon: '📡',
        title: 'Sonar du lac et vitesse de la lumière', topic: 'Physique · Ondes, son et lumière',
        intro: 'Les scientifiques mesurent la profondeur du Lac par sonar. Rejoins-les depuis la Tour de la radio !',
        gen() {
          // Vitesse du son dans l'eau : 1500 m/s
          const tMs = pick([20, 24, 30, 36, 40, 48, 60, 80]); // aller-retour en ms
          const tS = tMs / 1000;
          const prof = (1500 * tS) / 2; // en m
          // Lumière : c = 300 000 km/s
          const tLum = pick([1.2, 1.5, 2, 2.5, 3, 4, 5]); // en s
          const dLum = Math.round(300000 * tLum);
          return {
            story: `Sur le Lac, un bateau envoie une impulsion ultrasonore vers le fond. L’écho revient après un aller-retour de t = ${fmt(tS, 3)} s (vitesse du son dans l’eau : v = 1 500 m/s).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              // Surface eau
              g.fillStyle = '#cdeaff'; g.fillRect(20, 72, w - 40, h - 102);
              g.fillStyle = '#8b6f4e'; g.fillRect(20, h - 34, w - 40, 24);
              // Bateau
              g.fillStyle = '#1a2140';
              g.beginPath(); g.moveTo(w / 2 - 42, 54); g.lineTo(w / 2 + 42, 54); g.lineTo(w / 2 + 30, 74); g.lineTo(w / 2 - 30, 74); g.closePath(); g.fill();
              // Ondes aller-retour
              arrowLine(g, w / 2 - 16, 78, w / 2 - 16, h - 38, '#1c7ed6', [6, 4]);
              arrowLine(g, w / 2 + 16, h - 38, w / 2 + 16, 78, '#e8590c', [6, 4]);
              pillText(g, 'Aller-retour : ' + fmt(tS, 3) + ' s', w / 2 + 95, 118, '#1c7ed6');
              pillText(g, 'Profondeur = ?', w / 2 - 95, 152, '#d23b30');
              label(g, 'Fond du lac', w / 2, h - 22, '#fff', 'center', 12);
            },
            steps: [
              {
                q: `Quelle distance totale (aller + retour) l’onde sonore a-t-elle parcourue ?`,
                fields: [F('d_totale =', prof * 2, 'm')],
                hint: [
                  'Utilise d = v × t avec v = 1 500 m/s.',
                  `Calcule d_totale = 1 500 × ${fmt(tS, 3)}.`
                ],
                sol: `d_totale = 1 500 × ${fmt(tS, 3)} = ${fmt(prof * 2)} m.`
              },
              {
                q: `En déduis la profondeur réelle du lac à cet endroit.`,
                fields: [F('profondeur =', prof, 'm')],
                hint: [
                  'L’onde fait un aller-retour : la profondeur est donc la moitié de la distance totale.',
                  `Divise ${fmt(prof * 2)} par 2.`
                ],
                sol: `Profondeur = ${fmt(prof * 2)} ÷ 2 = ${fmt(prof)} m.`
              },
              {
                q: `Dans le vide, la lumière voyage à c = 300 000 km/s. Quelle distance (en km) parcourt un signal laser en ${fmt(tLum)} s ?`,
                fields: [F('d =', dLum, 'km', 1)],
                hint: [
                  'Applique d = c × t.',
                  `Calcule 300 000 × ${fmt(tLum)}.`
                ],
                sol: `d = 300 000 × ${fmt(tLum)} = ${fmt(dLum)} km.`
              }
            ]
          };
        }
      },

      /* ---------- PHYSIQUE · NIVEAU 3 (EXPERT) ---------- */
      {
        id: 'p5', dept: 'physique', level: 3, place: 'stade', dest: 'trafic', icon: '🛑',
        title: 'Énergie cinétique et freinage', topic: 'Physique · Énergie cinétique (Ec = ½ m v²)',
        intro: 'Le Bureau du trafic mène des tests de sécurité routière : pars du Stade et rejoins le Bureau du trafic !',
        gen() {
          const m = pick([800, 1000, 1200, 1400, 1600]);
          const v = pick([10, 15, 20, 25]); // m/s
          const Ec = 0.5 * m * v * v; // J
          const EcKJ = Ec / 1000;
          const Ec2KJ = EcKJ * 4; // à vitesse doublée (2v)
          const tr = 1; // 1 s de réaction
          const dReact = v * tr;
          const dFrein = pick([16, 20, 25, 32, 40]);
          const dArret = dReact + dFrein;
          return {
            story: `Sur la piste d’essai, une voiture de masse m = ${fmt(m)} kg roule à la vitesse v = ${v} m/s (soit ${Math.round(v * 3.6)} km/h).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const y = h * 0.56;
              g.fillStyle = '#3b404c'; g.fillRect(24, y - 16, w - 48, 32);
              drawCar(g, 'ev', 70, y, 0, '#19c3a6');
              arrowLine(g, 95, y + 32, w * 0.45, y + 32, '#f0a500');
              label(g, 'Réaction (1 s)', (95 + w * 0.45) / 2, y + 48, '#c98a00', 'center', 12);
              arrowLine(g, w * 0.45, y + 32, w - 34, y + 32, '#d23b30');
              label(g, `Freinage : ${dFrein} m`, (w * 0.45 + w - 34) / 2, y + 48, '#d23b30', 'center', 12);
              pillText(g, `m = ${fmt(m)} kg · v = ${v} m/s`, w / 2, 44, '#1a2140');
              label(g, 'Ec = ½ × m × v²', w / 2, 76, '#1c7ed6', 'center', 14);
            },
            steps: [
              {
                q: `Calcule l’énergie cinétique Ec de la voiture, en kilojoules (kJ).`,
                fields: [F('Ec =', EcKJ, 'kJ')],
                hint: [
                  'Utilise Ec = 0,5 × m × v² (résultat en joules, J).',
                  `Ec = 0,5 × ${m} × ${v}² = 0,5 × ${m} × ${v * v} = ${fmt(Ec)} J.`,
                  'Convertis en kJ en divisant par 1 000.'
                ],
                sol: `Ec = 0,5 × ${m} × ${v * v} = ${fmt(Ec)} J = ${fmt(EcKJ)} kJ.`
              },
              {
                q: `Si le conducteur double sa vitesse (${v * 2} m/s), quelle devient son énergie cinétique (en kJ) ?`,
                fields: [F('Ec’ =', Ec2KJ, 'kJ')],
                hint: [
                  'Dans Ec = ½ m v², la vitesse est au carré : si on multiplie v par 2, Ec est multipliée par 2² = 4 !',
                  `Calcule ${fmt(EcKJ)} × 4.`
                ],
                sol: `En doublant la vitesse, Ec est multipliée par 4 : ${fmt(EcKJ)} × 4 = ${fmt(Ec2KJ)} kJ.`
              },
              {
                q: `À ${v} m/s, le conducteur met 1 s à réagir avant de freiner sur ${dFrein} m. Quelle est la distance totale d’arrêt ?`,
                fields: [F('d_arrêt =', dArret, 'm')],
                hint: [
                  `Distance de réaction pendant 1 s : d_réaction = v × t = ${v} × 1 = ${dReact} m.`,
                  `Distance d’arrêt = d_réaction + d_freinage = ${dReact} + ${dFrein}.`
                ],
                sol: `d_réaction = ${dReact} m, donc d_arrêt = ${dReact} + ${dFrein} = ${dArret} m.`
              }
            ]
          };
        }
      },
      {
        id: 'p6', dept: 'physique', level: 3, place: 'galerie', dest: 'centrale', icon: '☀️',
        title: 'Rendement de la centrale solaire', topic: 'Physique · Rendement et bilan énergétique',
        intro: 'La Galerie marchande veut installer des panneaux solaires : rejoins la Centrale solaire pour faire le bilan énergétique !',
        gen() {
          const S = pick([20, 25, 30, 40, 50]); // m²
          const insol = pick([600, 800, 1000]); // W/m²
          const P_rec = (S * insol) / 1000; // kW
          const etaPct = pick([15, 20, 25]); // %
          const P_elec = Math.round(P_rec * etaPct) / 100; // kW
          const h = pick([4, 5, 6, 8]);
          const E = Math.round(P_elec * h * 100) / 100; // kWh
          const E_bat = pick([40, 50, 60, 80]);
          const pctBat = Math.round((E / E_bat) * 1000) / 10;
          return {
            story: `Le toit reçoit une puissance solaire de ${insol} W par m² sur une surface S = ${S} m². Les panneaux ont un rendement η = ${etaPct} %.`,
            fig: (g, w, h2) => {
              figBase(g, w, h2);
              // Soleil
              g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(64, 56, 24, 0, TAU); g.fill();
              // Panneaux
              g.fillStyle = '#1c539e'; g.strokeStyle = '#1a2140'; g.lineWidth = 2;
              rrect(g, 145, 76, 130, 76, 8); g.fill(); g.stroke();
              g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.2;
              for (let x = 171; x < 270; x += 26) { g.beginPath(); g.moveTo(x, 76); g.lineTo(x, 152); g.stroke(); }
              g.beginPath(); g.moveTo(145, 114); g.lineTo(275, 114); g.stroke();
              arrowLine(g, 92, 68, 142, 94, '#f0a500');
              arrowLine(g, 280, 114, 340, 114, '#19c3a6');
              pillText(g, `η = ${etaPct} %`, 210, 174, '#1c539e');
              pillText(g, `${S} m² · ${insol} W/m²`, 210, 44, '#1a2140');
              pillText(g, 'P_élec = ? kW', Math.min(w - 68, 395), 114, '#0f8f7a');
            },
            steps: [
              {
                q: `Quelle puissance solaire totale P_reçue (en kW) arrive sur les ${S} m² de panneaux ?`,
                fields: [F('P_reçue =', P_rec, 'kW')],
                hint: [
                  `Multiplie la puissance par m² (${insol} W/m²) par la surface (${S} m²).`,
                  `${insol} × ${S} = ${fmt(S * insol)} W.`,
                  'Divise par 1 000 pour obtenir des kW.'
                ],
                sol: `P_reçue = ${insol} × ${S} = ${fmt(S * insol)} W = ${fmt(P_rec)} kW.`
              },
              {
                q: `Avec un rendement de ${etaPct} %, quelle puissance électrique utile P_élec (en kW) est produite ?`,
                fields: [F('P_élec =', P_elec, 'kW')],
                hint: [
                  `Le rendement vaut ${etaPct} %, donc P_élec = P_reçue × (${etaPct} ÷ 100).`,
                  `Calcule ${fmt(P_rec)} × ${fmt(etaPct / 100)}.`
                ],
                sol: `P_élec = ${fmt(P_rec)} × ${etaPct} ÷ 100 = ${fmt(P_elec)} kW.`
              },
              {
                q: `En ${h} heures d’ensoleillement, quelle énergie E (en kWh) est produite, et quel pourcentage d’une batterie de ${E_bat} kWh cela recharge-t-il (au dixième) ?`,
                fields: [F('E =', E, 'kWh'), F('charge ≈', pctBat, '%', 0.15)],
                hint: [
                  `Énergie : E = P_élec × t = ${fmt(P_elec)} × ${h}.`,
                  `Pourcentage = (E ÷ ${E_bat}) × 100.`
                ],
                sol: `E = ${fmt(P_elec)} × ${h} = ${fmt(E)} kWh, soit (${fmt(E)} ÷ ${E_bat}) × 100 ≈ ${fmt(pctBat, 1)} %.`
              }
            ]
          };
        }
      }
    ];

    const CHEMISTRY = [
      /* ---------- CHIMIE · NIVEAU 1 ---------- */
      {
        id: 'c1', dept: 'chimie', level: 1, place: 'lac', dest: 'musee', icon: '🧪',
        title: 'Contrôle du pH de l’eau', topic: 'Chimie · Échelle de pH (acides et bases)',
        intro: 'Des échantillons d’eau du Lac doivent être analysés au laboratoire du Musée des sciences. En route !',
        gen() {
          const SAMPLES = [
            { n: 'Jus de citron', ph: 2.5 }, { n: 'Vinaigre', ph: 3 }, { n: 'Pluie acide', ph: 5 },
            { n: 'Eau pure', ph: 7 }, { n: 'Eau du lac', ph: 7.5 }, { n: 'Eau de mer', ph: 8 },
            { n: 'Savon', ph: 10 }, { n: 'Eau de Javel', ph: 12 }
          ];
          const acides = SAMPLES.filter(s => s.ph < 7);
          const bases = SAMPLES.filter(s => s.ph > 7);
          const sA = pick(acides), sB = pick(bases);
          const list = [sA, { n: 'Eau pure', ph: 7 }, sB];
          const extra = pick(SAMPLES.filter(s => !list.some(x => x.n === s.n)));
          list.push(extra);
          const nbAcides = list.filter(s => s.ph < 7).length;
          const diff = Math.round((sB.ph - sA.ph) * 10) / 10;
          return {
            story: `Au laboratoire, tu mesures le pH de 4 échantillons : ${list.map(s => `${s.n} (pH = ${fmt(s.ph)})`).join(' ; ')}.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const px = 32, pw = w - 64, py = 74, phH = 32;
              const cols = ['#e53935', '#ef5350', '#ff7043', '#ffa726', '#ffca28', '#d4e157', '#9ccc65', '#43a047', '#26a69a', '#26c6da', '#29b6f6', '#42a5f5', '#5c6bc0', '#7e57c2', '#6a1b9a'];
              const cw = pw / 15;
              for (let k = 0; k <= 14; k++) {
                g.fillStyle = cols[k];
                g.fillRect(px + k * cw, py, cw + 0.5, phH);
                label(g, String(k), px + (k + 0.5) * cw, py + phH + 14, '#1a2140', 'center', 11);
              }
              g.strokeStyle = '#1a2140'; g.lineWidth = 1.5; g.strokeRect(px, py, pw, phH);
              label(g, '← Acide (pH < 7)', px + pw * 0.22, py - 22, '#d23b30', 'center', 13);
              label(g, 'Neutre', px + pw * 0.5, py - 22, '#2e7d32', 'center', 13);
              label(g, 'Basique (pH > 7) →', px + pw * 0.78, py - 22, '#3949ab', 'center', 13);
              // Points des échantillons
              list.forEach((s, idx) => {
                const sx = px + ((s.ph + 0.5) / 15) * pw;
                g.fillStyle = '#1a2140';
                g.beginPath(); g.arc(sx, py + phH / 2, 5, 0, TAU); g.fill();
                const ly = 148 + (idx % 2) * 26;
                label(g, `${s.n} : ${fmt(s.ph)}`, idx < 2 ? w * 0.27 : w * 0.73, ly, '#1a2140', 'center', 12);
              });
            },
            steps: [
              {
                q: `Parmi ces 4 échantillons, combien sont acides (pH < 7) ?`,
                fields: [F('nombre =', nbAcides, 'échantillon(s)')],
                hint: [
                  'Une solution est acide si son pH est strictement inférieur à 7.',
                  'Une solution de pH = 7 est neutre ; au-dessus de 7, elle est basique.'
                ],
                sol: `Les solutions de pH < 7 sont acides : il y en a ${nbAcides}.`
              },
              {
                q: `Quel est le pH exact d’une solution neutre (comme l’eau pure) ?`,
                fields: [F('pH =', 7)],
                hint: [
                  'Sur l’échelle de 0 à 14, la neutralité se situe pile au milieu.'
                ],
                sol: `Une solution neutre a toujours un pH égal à 7.`
              },
              {
                q: `Quel est l’écart de pH entre ${sB.n} (pH = ${fmt(sB.ph)}) et ${sA.n} (pH = ${fmt(sA.ph)}) ?`,
                fields: [F('écart =', diff, 'unités pH')],
                hint: [
                  `Soustrais le plus petit pH du plus grand : ${fmt(sB.ph)} − ${fmt(sA.ph)}.`
                ],
                sol: `${fmt(sB.ph)} − ${fmt(sA.ph)} = ${fmt(diff)} unités de pH.`
              }
            ]
          };
        }
      },
      {
        id: 'c2', dept: 'chimie', level: 1, place: 'college', dest: 'atelier', icon: '⚗️',
        title: 'La loi de Lavoisier', topic: 'Chimie · Conservation de la masse',
        intro: 'Le laboratoire de la Maison des jeunes envoie un protocole de combustion à l’Atelier. Transporte-le sans secouer !',
        gen() {
          const mC = pick([6, 9, 12, 15, 18, 24, 30]); // g de carbone
          const mO2 = Math.round((mC * 32) / 12); // masse exacte d'O2 pour CO2
          const mCO2 = mC + mO2;
          const mReact1 = pick([10, 12, 15, 18, 20, 24]);
          const mProd1 = pick([28, 32, 36, 44, 52]);
          const mProd2 = pick([12, 16, 18, 20, 26]);
          const mReact2 = mProd1 + mProd2 - mReact1;
          return {
            story: `Dans un flacon fermé, on brûle complètement ${mC} g de carbone dans ${mO2} g de dioxygène. Il se forme uniquement du dioxyde de carbone (CO₂).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const cy = h * 0.56;
              // Balance à plateaux équilibrée
              g.strokeStyle = '#1a2140'; g.lineWidth = 4;
              g.beginPath(); g.moveTo(w / 2, cy + 56); g.lineTo(w / 2, cy - 30); g.stroke();
              g.beginPath(); g.moveTo(w * 0.22, cy - 22); g.lineTo(w * 0.78, cy - 22); g.stroke();
              // Plateau gauche (réactifs)
              g.fillStyle = '#eaf3ff'; g.strokeStyle = '#2f7cf6'; g.lineWidth = 2;
              rrect(g, w * 0.1, cy - 66, w * 0.28, 40, 8); g.fill(); g.stroke();
              label(g, `C (${mC} g) + O₂ (${mO2} g)`, w * 0.24, cy - 46, '#1a2140', 'center', 12);
              label(g, 'Réactifs', w * 0.24, cy + 8, '#2f7cf6', 'center', 13);
              // Plateau droit (produits)
              g.fillStyle = '#eafaf6'; g.strokeStyle = '#19c3a6'; g.lineWidth = 2;
              rrect(g, w * 0.62, cy - 66, w * 0.28, 40, 8); g.fill(); g.stroke();
              label(g, 'CO₂ (? g)', w * 0.76, cy - 46, '#d23b30', 'center', 13);
              label(g, 'Produit', w * 0.76, cy + 8, '#0f8f7a', 'center', 13);
              label(g, '« Rien ne se perd, rien ne se crée, tout se transforme »', w / 2, 28, '#5a6488', 'center', 12);
            },
            steps: [
              {
                q: `Quelle masse de dioxyde de carbone (CO₂) s’est formée ?`,
                fields: [F('m(CO₂) =', mCO2, 'g')],
                hint: [
                  'Loi de conservation de la masse (Lavoisier) : la masse totale des produits est égale à la masse totale des réactifs consommés.',
                  `Additionne : ${mC} + ${mO2}.`
                ],
                sol: `m(CO₂) = ${mC} + ${mO2} = ${mCO2} g.`
              },
              {
                q: `Lors d’une autre réaction complète, ${mReact1} g d’un réactif A réagissent avec un réactif B pour former ${mProd1} g de produit C et ${mProd2} g de produit D. Quelle masse de réactif B a été consommée ?`,
                fields: [F('m(B) =', mReact2, 'g')],
                hint: [
                  `Masse totale des produits = ${mProd1} + ${mProd2} = ${mProd1 + mProd2} g.`,
                  `Donc ${mReact1} + m(B) = ${mProd1 + mProd2}.`,
                  `Calcule m(B) = ${mProd1 + mProd2} − ${mReact1}.`
                ],
                sol: `m(B) = (${mProd1} + ${mProd2}) − ${mReact1} = ${mReact2} g.`
              }
            ]
          };
        }
      },
      {
        id: 'c3', dept: 'chimie', level: 1, place: 'marche', dest: 'college', icon: '🧂',
        title: 'Concentration massique', topic: 'Chimie · Solutions aqueuses (Cm = m ÷ V)',
        intro: 'Récupère du sel pur au Marché et apporte-le à la Maison des jeunes pour préparer une solution saline de laboratoire !',
        gen() {
          const Vml = pick([200, 250, 500, 750, 1000]);
          const V = Vml / 1000;
          const Cm = pick([8, 10, 12, 16, 20, 24, 30, 40]); // g/L
          const m = Math.round(Cm * V * 10) / 10;
          const V2 = pick([0.5, 1.5, 2, 2.5, 3]);
          const m2 = Math.round(Cm * V2 * 10) / 10;
          return {
            story: `Tu dissous m = ${fmt(m)} g de sel (soluté) dans de l’eau pour obtenir un volume total de V = ${Vml} mL de solution.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              drawBeaker(g, w * 0.22, 54, 96, 134, 0.65, '#c7f2e8', `V = ${Vml} mL`, `(${fmt(V)} L)`);
              pillText(g, `Soluté : m = ${fmt(m)} g`, w * 0.7, 88, '#1a2140');
              pillText(g, 'Cm = m ÷ V = ? g/L', w * 0.7, 136, '#0f8f7a');
              arrowLine(g, w * 0.45, 92, w * 0.36, 92, '#19c3a6');
            },
            steps: [
              {
                q: `Calcule la concentration massique Cm de cette solution, en g/L.`,
                fields: [F('Cm =', Cm, 'g/L')],
                hint: [
                  `Convertis d’abord le volume en litres : ${Vml} mL = ${Vml} ÷ 1 000 = ${fmt(V)} L.`,
                  'Applique Cm = m ÷ V.',
                  `Calcule Cm = ${fmt(m)} ÷ ${fmt(V)}.`
                ],
                sol: `V = ${fmt(V)} L, donc Cm = ${fmt(m)} ÷ ${fmt(V)} = ${Cm} g/L.`
              },
              {
                q: `Quelle masse de sel faut-il dissoudre pour préparer ${fmt(V2)} L d’une solution à la même concentration (${Cm} g/L) ?`,
                fields: [F('m =', m2, 'g')],
                hint: [
                  'De Cm = m ÷ V on tire m = Cm × V.',
                  `Calcule m = ${Cm} × ${fmt(V2)}.`
                ],
                sol: `m = ${Cm} × ${fmt(V2)} = ${fmt(m2)} g.`
              }
            ]
          };
        }
      },

      /* ---------- CHIMIE · NIVEAU 2 ---------- */
      {
        id: 'c4', dept: 'chimie', level: 2, place: 'jardin', dest: 'lac', icon: '💧',
        title: 'La dilution de la solution', topic: 'Chimie · Dilution (C₁ × V₁ = C₂ × V₂)',
        intro: 'Le Jardin des Oliviers a un engrais trop concentré : rejoins le Lac pour préparer la bonne dilution sans danger pour l’environnement !',
        gen() {
          const Fdil = pick([2, 4, 5, 10]);
          const C2 = pick([2, 3, 4, 5, 6, 8]); // g/L
          const C1 = C2 * Fdil;
          const V1 = pick([20, 25, 40, 50, 100]); // mL
          const V2 = V1 * Fdil;
          const Veau = V2 - V1;
          return {
            story: `Tu disposes d’une solution mère très concentrée à C₁ = ${C1} g/L. Tu prélèves V₁ = ${V1} mL et tu ajoutes de l’eau distillée pour obtenir une solution fille à C₂ = ${C2} g/L.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              drawBeaker(g, 56, 56, 74, 126, 0.45, '#19c3a6', 'Mère', `C₁=${C1} g/L · V₁=${V1} mL`);
              arrowLine(g, 148, 118, 224, 118, '#1c7ed6');
              label(g, '+ Eau', 186, 100, '#1c7ed6', 'center', 13);
              drawBeaker(g, 242, 46, 98, 136, 0.8, '#9be8d8', 'Fille', `C₂=${C2} g/L · V₂=?`);
              pillText(g, 'C₁ × V₁ = C₂ × V₂', Math.min(w - 80, 445), 116, '#1a2140');
            },
            steps: [
              {
                q: `Quel est le facteur de dilution F = C₁ ÷ C₂ ?`,
                fields: [F('F =', Fdil)],
                hint: [
                  'Le facteur de dilution indique par combien la concentration est divisée : F = C₁ ÷ C₂.',
                  `Calcule ${C1} ÷ ${C2}.`
                ],
                sol: `F = ${C1} ÷ ${C2} = ${Fdil} (on dilue ${Fdil} fois).`
              },
              {
                q: `Quel doit être le volume final V₂ de la solution fille (en mL) ?`,
                fields: [F('V₂ =', V2, 'mL')],
                hint: [
                  'Lors d’une dilution, la masse de soluté se conserve : C₁ × V₁ = C₂ × V₂, soit V₂ = F × V₁.',
                  `Calcule V₂ = ${Fdil} × ${V1}.`
                ],
                sol: `V₂ = (${C1} × ${V1}) ÷ ${C2} = ${V2} mL.`
              },
              {
                q: `Quel volume d’eau distillée faut-il ajouter aux ${V1} mL de solution mère ?`,
                fields: [F('V_eau =', Veau, 'mL')],
                hint: [
                  'Le volume final V₂ est la somme de V₁ et de l’eau ajoutée : V_eau = V₂ − V₁.',
                  `Calcule ${V2} − ${V1}.`
                ],
                sol: `V_eau = ${V2} − ${V1} = ${Veau} mL.`
              }
            ]
          };
        }
      },
      {
        id: 'c5', dept: 'chimie', level: 2, place: 'atelier', dest: 'centrale', icon: '🔥',
        title: 'Équilibrer les réactions', topic: 'Chimie · Équations chimiques',
        intro: 'La Centrale solaire teste des piles à combustible : pars de l’Atelier pour vérifier l’équilibrage des réactions !',
        gen() {
          const RXNS = [
            {
              name: 'Combustion du dihydrogène',
              eq: '<b>a</b> H₂ + <b>b</b> O₂ → <b>c</b> H₂O',
              ans: [2, 1, 2],
              labels: ['a =', 'b =', 'c ='],
              atoms: ['H : 2a = 2c', 'O : 2b = c'],
              sol: '2 H₂ + 1 O₂ → 2 H₂O (4 atomes H et 2 atomes O de chaque côté).'
            },
            {
              name: 'Combustion du méthane',
              eq: '1 CH₄ + <b>a</b> O₂ → <b>b</b> CO₂ + <b>c</b> H₂O',
              ans: [2, 1, 2],
              labels: ['a =', 'b =', 'c ='],
              atoms: ['C : 1 = b', 'H : 4 = 2c', 'O : 2a = 2b + c'],
              sol: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O (1 C, 4 H et 4 O de chaque côté).'
            },
            {
              name: 'Oxydation du fer',
              eq: '<b>a</b> Fe + <b>b</b> O₂ → <b>c</b> Fe₃O₄',
              ans: [3, 2, 1],
              labels: ['a =', 'b =', 'c ='],
              atoms: ['Fe : a = 3c', 'O : 2b = 4c'],
              sol: '3 Fe + 2 O₂ → Fe₃O₄ (3 atomes Fe et 4 atomes O de chaque côté).'
            },
            {
              name: 'Oxydation de l’aluminium',
              eq: '<b>a</b> Al + <b>b</b> O₂ → <b>c</b> Al₂O₃',
              ans: [4, 3, 2],
              labels: ['a =', 'b =', 'c ='],
              atoms: ['Al : a = 2c', 'O : 2b = 3c (PPCM de 2 et 3 = 6)'],
              sol: '4 Al + 3 O₂ → 2 Al₂O₃ (4 Al et 6 O de chaque côté).'
            },
            {
              name: 'Combustion du propane',
              eq: '1 C₃H₈ + <b>a</b> O₂ → <b>b</b> CO₂ + <b>c</b> H₂O',
              ans: [5, 3, 4],
              labels: ['a =', 'b =', 'c ='],
              atoms: ['C : 3 = b', 'H : 8 = 2c', 'O : 2a = 2b + c = 10'],
              sol: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O (3 C, 8 H et 10 O de chaque côté).'
            }
          ];
          const r1 = pick(RXNS);
          let r2;
          do { r2 = pick(RXNS); } while (r2.name === r1.name);
          return {
            story: `Dans une réaction chimique, les atomes se conservent en genre et en nombre ! Trouve les plus petits coefficients entiers positifs (1, 2, 3…) pour équilibrer chaque équation.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              g.fillStyle = '#f5f7fc'; g.strokeStyle = '#cfd5e6'; g.lineWidth = 1.5;
              rrect(g, 24, 24, w - 48, h - 48, 12); g.fill(); g.stroke();
              label(g, 'Règle d’or de l’équilibrage', w / 2, 54, '#1c7ed6', 'center', 15);
              label(g, 'Nombre d’atomes à gauche  =  Nombre d’atomes à droite', w / 2, 92, '#1a2140', 'center', 13);
              // Schéma molécules symboliques
              const y = 148;
              g.fillStyle = '#ff5a4e'; g.beginPath(); g.arc(w * 0.25, y, 16, 0, TAU); g.fill();
              g.fillStyle = '#4aa8ff'; g.beginPath(); g.arc(w * 0.34, y, 11, 0, TAU); g.fill();
              label(g, 'Réactifs', w * 0.29, y + 32, '#5a6488', 'center', 12);
              arrowLine(g, w * 0.43, y, w * 0.57, y, '#19c3a6');
              g.fillStyle = '#ff5a4e'; g.beginPath(); g.arc(w * 0.68, y, 16, 0, TAU); g.fill();
              g.fillStyle = '#4aa8ff'; g.beginPath(); g.arc(w * 0.74, y - 10, 11, 0, TAU); g.fill();
              label(g, 'Produits', w * 0.71, y + 32, '#5a6488', 'center', 12);
            },
            steps: [
              {
                q: `${r1.name} : équilibre l’équation<br><span class="sys">${r1.eq}</span>`,
                fields: r1.ans.map((v, i) => F(r1.labels[i], v, '', 0.01)),
                hint: [
                  'Compte chaque type d’atome des deux côtés de la flèche.',
                  ...r1.atoms,
                  'Vérifie que les coefficients sont les plus petits entiers possibles.'
                ],
                sol: r1.sol
              },
              {
                q: `Deuxième réaction (${r2.name}) :<br><span class="sys">${r2.eq}</span>`,
                fields: r2.ans.map((v, i) => F(r2.labels[i], v, '', 0.01)),
                hint: [
                  'Applique la conservation des atomes élément par élément :',
                  ...r2.atoms
                ],
                sol: r2.sol
              }
            ]
          };
        }
      },
      {
        id: 'c6', dept: 'chimie', level: 2, place: 'musee', dest: 'bib', icon: '⚛️',
        title: 'Atomes, ions et charges', topic: 'Chimie · Structure de l’atome et ions',
        intro: 'Le Musée des sciences prépare une exposition sur les atomes : apporte les fiches vérifiées à la Bibliothèque !',
        gen() {
          const IONS = [
            { name: 'Fer', sym: 'Fe', Z: 26, ion: 'Fe²⁺', ch: 2 },
            { name: 'Cuivre', sym: 'Cu', Z: 29, ion: 'Cu²⁺', ch: 2 },
            { name: 'Aluminium', sym: 'Al', Z: 13, ion: 'Al³⁺', ch: 3 },
            { name: 'Sodium', sym: 'Na', Z: 11, ion: 'Na⁺', ch: 1 },
            { name: 'Chlore', sym: 'Cl', Z: 17, ion: 'Cl⁻', ch: -1 },
            { name: 'Oxygène', sym: 'O', Z: 8, ion: 'O²⁻', ch: -2 }
          ];
          const it = pick(IONS);
          const eIon = it.Z - it.ch; // cation perd des électrons, anion gagne des électrons
          let it2;
          do { it2 = pick(IONS); } while (Math.sign(it2.ch) === Math.sign(it.ch));
          const eIon2 = it2.Z - it2.ch;
          return {
            story: `On étudie l’atome de ${it.name} (${it.sym}), de numéro atomique Z = ${it.Z}, qui peut former l’ion ${it.ion}.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const cx = w * 0.34, cy = h / 2;
              // Orbites
              g.strokeStyle = '#cfd5e6'; g.lineWidth = 1.6;
              for (const r of [34, 58, 82]) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); }
              // Noyau
              g.fillStyle = '#ff6b35'; g.beginPath(); g.arc(cx, cy, 18, 0, TAU); g.fill();
              label(g, `+${it.Z}`, cx, cy, '#fff', 'center', 13);
              // Quelques électrons décoratifs
              g.fillStyle = '#1c7ed6';
              for (let k = 0; k < 8; k++) {
                const a = (k / 8) * TAU + 0.3;
                const rr = k % 2 ? 58 : 82;
                g.beginPath(); g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 5, 0, TAU); g.fill();
              }
              g.fillStyle = '#f5f7fc'; g.strokeStyle = '#cfd5e6'; g.lineWidth = 1.5;
              rrect(g, w * 0.58, 46, w * 0.36, 146, 12); g.fill(); g.stroke();
              label(g, `${it.name} (${it.sym})`, w * 0.76, 74, '#1a2140', 'center', 15);
              label(g, `Numéro atomique Z = ${it.Z}`, w * 0.76, 108, '#5a6488', 'center', 12);
              pillText(g, `Ion formé : ${it.ion}`, w * 0.76, 152, '#1c7ed6');
            },
            steps: [
              {
                q: `Dans l’atome neutre de ${it.name} (Z = ${it.Z}), combien y a-t-il de protons et d’électrons ?`,
                fields: [F('protons =', it.Z, '', 0.01), F('électrons =', it.Z, '', 0.01)],
                hint: [
                  'Le numéro atomique Z indique le nombre de protons dans le noyau.',
                  'Un atome est électriquement neutre : il possède autant d’électrons que de protons.'
                ],
                sol: `L’atome neutre possède ${it.Z} protons et ${it.Z} électrons.`
              },
              {
                q: `Combien d’électrons possède l’ion ${it.ion} ?`,
                fields: [F('électrons =', eIon, '', 0.01)],
                hint: [
                  it.ch > 0
                    ? `La charge +${it.ch} signifie que l’atome a PERDU ${it.ch} électron(s) (négatifs).`
                    : `La charge ${it.ch} signifie que l’atome a GAGNÉ ${-it.ch} électron(s) (négatifs).`,
                  `Calcule ${it.Z} ${it.ch > 0 ? '− ' + it.ch : '+ ' + (-it.ch)}.`
                ],
                sol: `L’ion ${it.ion} possède ${it.Z} ${it.ch > 0 ? '− ' + it.ch : '+ ' + (-it.ch)} = ${eIon} électrons (le noyau garde toujours ${it.Z} protons).`
              },
              {
                q: `De la même manière, l’atome de ${it2.name} (Z = ${it2.Z}) forme l’ion ${it2.ion}. Combien d’électrons possède l’ion ${it2.ion} ?`,
                fields: [F('électrons =', eIon2, '', 0.01)],
                hint: [
                  it2.ch > 0
                    ? `Cation (+${it2.ch}) : l’atome perd ${it2.ch} électron(s).`
                    : `Anion (${it2.ch}) : l’atome gagne ${-it2.ch} électron(s).`,
                  `Calcule ${it2.Z} ${it2.ch > 0 ? '− ' + it2.ch : '+ ' + (-it2.ch)}.`
                ],
                sol: `L’ion ${it2.ion} possède ${eIon2} électrons.`
              }
            ]
          };
        }
      },

      /* ---------- CHIMIE · NIVEAU 3 (EXPERT) ---------- */
      {
        id: 'c7', dept: 'chimie', level: 3, place: 'bib', dest: 'musee', icon: '🧬',
        title: 'Masse molaire et moles', topic: 'Chimie · Quantité de matière (n = m ÷ M)',
        intro: 'Apporte les tables de masses molaires de la Bibliothèque jusqu’au laboratoire du Musée des sciences !',
        gen() {
          const MOLS = [
            { name: 'Eau', form: 'H₂O', M: 18, detail: '2×1 + 16 = 18' },
            { name: 'Dioxyde de carbone', form: 'CO₂', M: 44, detail: '12 + 2×16 = 44' },
            { name: 'Méthane', form: 'CH₄', M: 16, detail: '12 + 4×1 = 16' },
            { name: 'Ammoniac', form: 'NH₃', M: 17, detail: '14 + 3×1 = 17' },
            { name: 'Glucose', form: 'C₆H₁₂O₆', M: 180, detail: '6×12 + 12×1 + 6×16 = 180' },
            { name: 'Éthanol', form: 'C₂H₆O', M: 46, detail: '2×12 + 6×1 + 16 = 46' }
          ];
          const mol = pick(MOLS);
          const n1 = pick([0.5, 1.5, 2, 2.5, 3, 4, 5]);
          const m1 = Math.round(n1 * mol.M * 10) / 10;
          let n2;
          do { n2 = pick([0.25, 0.5, 1.5, 2, 3, 4]); } while (n2 === n1);
          const m2 = Math.round(n2 * mol.M * 10) / 10;
          return {
            story: `On travaille sur la molécule de ${mol.name} (${mol.form}). Données (en g/mol) : M(H) = 1 ; M(C) = 12 ; M(N) = 14 ; M(O) = 16.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              g.fillStyle = '#eafaf6'; g.strokeStyle = '#19c3a6'; g.lineWidth = 2;
              rrect(g, 34, 34, w * 0.42, h - 68, 14); g.fill(); g.stroke();
              label(g, mol.form, 34 + w * 0.21, h * 0.42, '#1a2140', 'center', 28);
              label(g, mol.name, 34 + w * 0.21, h * 0.66, '#0f8f7a', 'center', 14);
              g.fillStyle = '#f5f7fc'; g.strokeStyle = '#cfd5e6'; g.lineWidth = 1.5;
              rrect(g, w * 0.52, 34, w * 0.42, h - 68, 12); g.fill(); g.stroke();
              label(g, 'Masses molaires (g/mol)', w * 0.73, 66, '#5a6488', 'center', 12);
              label(g, 'H : 1   ·   C : 12', w * 0.73, 102, '#1a2140', 'center', 14);
              label(g, 'N : 14  ·   O : 16', w * 0.73, 134, '#1a2140', 'center', 14);
              pillText(g, 'n = m ÷ M', w * 0.73, 174, '#1c7ed6');
            },
            steps: [
              {
                q: `Calcule la masse molaire moléculaire M de ${mol.form} (en g/mol).`,
                fields: [F('M =', mol.M, 'g/mol')],
                hint: [
                  'Additionne les masses molaires de tous les atomes présents dans la formule.',
                  `Pour ${mol.form} : ${mol.detail.split('=')[0]}.`
                ],
                sol: `M(${mol.form}) = ${mol.detail} g/mol.`
              },
              {
                q: `Un échantillon pèse m = ${fmt(m1)} g de ${mol.form}. Quelle quantité de matière n (en mol) contient-il ?`,
                fields: [F('n =', n1, 'mol')],
                hint: [
                  'Utilise la relation n = m ÷ M.',
                  `Calcule n = ${fmt(m1)} ÷ ${mol.M}.`
                ],
                sol: `n = ${fmt(m1)} ÷ ${mol.M} = ${fmt(n1)} mol.`
              },
              {
                q: `Quelle masse m (en g) faut-il peser pour obtenir exactement ${fmt(n2)} mol de ${mol.form} ?`,
                fields: [F('m =', m2, 'g')],
                hint: [
                  'De n = m ÷ M on tire m = n × M.',
                  `Calcule m = ${fmt(n2)} × ${mol.M}.`
                ],
                sol: `m = ${fmt(n2)} × ${mol.M} = ${fmt(m2)} g.`
              }
            ]
          };
        }
      },
      {
        id: 'c8', dept: 'chimie', level: 3, place: 'centrale', dest: 'college', icon: '🔋',
        title: 'Protocole de concentration molaire', topic: 'Chimie · Concentration molaire (C = n ÷ V)',
        intro: 'Prépare l’électrolyte pour les expériences de batteries : pars de la Centrale solaire vers la Maison des jeunes !',
        gen() {
          const SALTS = [
            { name: 'chlorure de sodium', form: 'NaCl', M: 58.5 },
            { name: 'soude', form: 'NaOH', M: 40 },
            { name: 'carbonate de calcium', form: 'CaCO₃', M: 100 }
          ];
          const salt = pick(SALTS);
          const C = pick([0.2, 0.4, 0.5, 0.8, 1.0, 2.0]); // mol/L
          const Vml = pick([250, 500, 1000]);
          const V = Vml / 1000;
          const n = Math.round(C * V * 1000) / 1000;
          const m = Math.round(n * salt.M * 100) / 100;
          const Vdil = Vml * 2;
          const Cdil = Math.round((C / 2) * 100) / 100;
          return {
            story: `Tu dois préparer V = ${Vml} mL d’une solution de ${salt.name} (${salt.form}, de masse molaire M = ${fmt(salt.M)} g/mol) à la concentration molaire C = ${fmt(C)} mol/L.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              drawBeaker(g, 64, 52, 92, 134, 0.65, '#ffe8b5', `${salt.form}`, `V = ${Vml} mL`);
              g.fillStyle = '#f5f7fc'; g.strokeStyle = '#cfd5e6'; g.lineWidth = 1.5;
              rrect(g, 200, 42, w - 224, 150, 12); g.fill(); g.stroke();
              const cx = 200 + (w - 224) / 2;
              label(g, `C = ${fmt(C)} mol/L`, cx, 74, '#1c7ed6', 'center', 15);
              label(g, `M(${salt.form}) = ${fmt(salt.M)} g/mol`, cx, 108, '#1a2140', 'center', 13);
              pillText(g, 'n = C × V  ·  m = n × M', cx, 152, '#0f8f7a');
            },
            steps: [
              {
                q: `Quelle quantité de matière n (en mol) de ${salt.form} faut-il dissoudre ?`,
                fields: [F('n =', n, 'mol', 0.006)],
                hint: [
                  `Convertis V en litres : ${Vml} mL = ${fmt(V)} L.`,
                  'Utilise n = C × V.',
                  `Calcule n = ${fmt(C)} × ${fmt(V)}.`
                ],
                sol: `n = ${fmt(C)} × ${fmt(V)} = ${fmt(n)} mol.`
              },
              {
                q: `Quelle masse m (en g) dois-tu peser sur la balance (M = ${fmt(salt.M)} g/mol) ?`,
                fields: [F('m =', m, 'g', 0.06)],
                hint: [
                  'Utilise m = n × M.',
                  `Calcule m = ${fmt(n)} × ${fmt(salt.M)}.`
                ],
                sol: `m = ${fmt(n)} × ${fmt(salt.M)} = ${fmt(m)} g.`
              },
              {
                q: `On ajoute ensuite de l’eau jusqu’à atteindre un volume total de ${Vdil} mL (le double). Quelle est la nouvelle concentration molaire C’ ?`,
                fields: [F('C’ =', Cdil, 'mol/L', 0.006)],
                hint: [
                  'Si le volume double sans ajouter de soluté, la concentration est divisée par 2.',
                  `Calcule ${fmt(C)} ÷ 2.`
                ],
                sol: `C’ = ${fmt(C)} ÷ 2 = ${fmt(Cdil)} mol/L.`
              }
            ]
          };
        }
      },
      {
        id: 'c9', dept: 'chimie', level: 3, place: 'mairie', dest: 'musee', icon: '🏆',
        title: 'Stœchiométrie et réactif limitant', topic: 'Chimie · Bilan de matière (Expert)',
        intro: 'Mission Chimie Expert ! L’Hôtel de ville commande un bilan stœchiométrique complet au Musée des sciences.',
        gen() {
          // 2 H2 + O2 -> 2 H2O (M(H2O) = 18 g/mol)
          const CASES = [
            {
              eq: '2 H₂ + O₂ → 2 H₂O',
              rA: 'H₂', cA: 2, rB: 'O₂', cB: 1, prod: 'H₂O', cP: 2, MP: 18
            },
            {
              eq: '2 Mg + O₂ → 2 MgO',
              rA: 'Mg', cA: 2, rB: 'O₂', cB: 1, prod: 'MgO', cP: 2, MP: 40
            }
          ];
          const cs = pick(CASES);
          const nB = pick([2, 3, 4, 5]);
          const limitA = Math.random() < 0.5;
          const nA = limitA ? pick([2, 4, 6].filter(x => x < 2 * nB)) : 2 * nB + pick([2, 4]);
          const xmax = Math.min(nA / cs.cA, nB / cs.cB);
          const nProd = xmax * cs.cP;
          const mProd = Math.round(nProd * cs.MP * 10) / 10;
          const reste = limitA ? nB - xmax * cs.cB : nA - xmax * cs.cA;
          const excesName = limitA ? cs.rB : cs.rA;
          return {
            story: `On fait réagir n(${cs.rA}) = ${nA} mol et n(${cs.rB}) = ${nB} mol selon l’équation équilibrée : ${cs.eq}. On donne M(${cs.prod}) = ${cs.MP} g/mol.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              g.fillStyle = '#fff9e0'; g.strokeStyle = '#e0a800'; g.lineWidth = 2;
              rrect(g, 28, 22, w - 56, 48, 10); g.fill(); g.stroke();
              label(g, cs.eq, w / 2, 46, '#1a2140', 'center', 20);
              // Barres d'état initial
              const bx1 = w * 0.28, bx2 = w * 0.72;
              g.fillStyle = '#eaf3ff'; g.strokeStyle = '#2f7cf6'; g.lineWidth = 2;
              rrect(g, bx1 - 95, 92, 190, 56, 10); g.fill(); g.stroke();
              label(g, `${cs.rA} initial : ${nA} mol`, bx1, 112, '#1a2140', 'center', 14);
              label(g, `(coeff. ${cs.cA})`, bx1, 134, '#5a6488', 'center', 12);
              g.fillStyle = '#eafaf6'; g.strokeStyle = '#19c3a6'; g.lineWidth = 2;
              rrect(g, bx2 - 95, 92, 190, 56, 10); g.fill(); g.stroke();
              label(g, `${cs.rB} initial : ${nB} mol`, bx2, 112, '#1a2140', 'center', 14);
              label(g, `(coeff. ${cs.cB})`, bx2, 134, '#5a6488', 'center', 12);
              pillText(g, `Produit ${cs.prod} (M = ${cs.MP} g/mol) : ? g`, w / 2, 184, '#d23b30');
            },
            steps: [
              {
                q: `Quelle quantité maximale de produit ${cs.prod} (en mol) peut se former ?`,
                fields: [F(`n(${cs.prod}) =`, nProd, 'mol')],
                hint: [
                  `Il faut 2 mol de ${cs.rA} pour 1 mol de ${cs.rB}.`,
                  `Compare n(${cs.rA}) ÷ 2 = ${fmt(nA / 2)} et n(${cs.rB}) ÷ 1 = ${nB} : le plus petit est l’avancement maximal x_max = ${fmt(xmax)} mol.`,
                  `La quantité de ${cs.prod} formée vaut 2 × x_max.`
                ],
                sol: `x_max = min(${nA}÷2 ; ${nB}÷1) = ${fmt(xmax)} mol (réactif limitant : ${limitA ? cs.rA : cs.rB}). Il se forme n(${cs.prod}) = 2 × ${fmt(xmax)} = ${fmt(nProd)} mol.`
              },
              {
                q: `Quelle masse de ${cs.prod} (en g) est ainsi produite ?`,
                fields: [F(`m(${cs.prod}) =`, mProd, 'g')],
                hint: [
                  'Utilise m = n × M.',
                  `Calcule ${fmt(nProd)} × ${cs.MP}.`
                ],
                sol: `m(${cs.prod}) = ${fmt(nProd)} × ${cs.MP} = ${fmt(mProd)} g.`
              },
              {
                q: `Combien de moles du réactif en excès (${excesName}) reste-t-il à la fin de la réaction ?`,
                fields: [F(`reste (${excesName}) =`, reste, 'mol')],
                hint: [
                  limitA
                    ? `${cs.rA} est entièrement consommé (${nA} mol), ce qui consomme ${nA / 2} mol de ${cs.rB}.`
                    : `${cs.rB} est entièrement consommé (${nB} mol), ce qui consomme ${2 * nB} mol de ${cs.rA}.`,
                  'Soustrais la quantité consommée de la quantité initiale.'
                ],
                sol: `Il reste ${fmt(reste)} mol de ${excesName}.`
              }
            ]
          };
        }
      }
    ];

    return { PHYSICS, CHEMISTRY };
  };
})();
