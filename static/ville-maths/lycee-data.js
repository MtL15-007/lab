/* Missions du parcours complet 2e AC -> 3e AC -> Tronc Commun -> 1re Bac -> 2e Bac (Biof)
 * Chargé après sciences-data.js dans static/ville-maths/index.html.
 * Aucune donnée envoyée : 100 % local et généré aléatoirement.
 */
(function () {
  'use strict';

  window.createLyceeMissions = function (H) {
    const { ri, pick, fmt, par, isNice, F, figBase, label, arrowLine, pillText, rrect, graph, withInv, TAU } = H;

    function curvePlot(g, w, h, o, fn, col, shadeRange) {
      const T = withInv(graph(g, w, h, o), o, w, h);
      if (shadeRange) {
        const [a, b] = shadeRange;
        g.fillStyle = 'rgba(25,195,166,.22)';
        g.beginPath();
        g.moveTo(T.X(a), T.Y(0));
        for (let k = 0; k <= 60; k++) {
          const x = a + ((b - a) * k) / 60;
          const y = fn(x);
          g.lineTo(T.X(x), T.Y(Math.max(o.ymin, Math.min(o.ymax, y))));
        }
        g.lineTo(T.X(b), T.Y(0));
        g.closePath();
        g.fill();
      }
      g.strokeStyle = col;
      g.lineWidth = 3;
      g.beginPath();
      let started = false;
      for (let k = 0; k <= 120; k++) {
        const x = o.xmin + ((o.xmax - o.xmin) * k) / 120;
        const y = fn(x);
        if (!Number.isFinite(y) || y < o.ymin - (o.ymax - o.ymin) * 0.2 || y > o.ymax + (o.ymax - o.ymin) * 0.2) {
          started = false;
          continue;
        }
        const px = T.X(x), py = T.Y(y);
        if (!started) { g.moveTo(px, py); started = true; } else g.lineTo(px, py);
      }
      g.stroke();
      return T;
    }

    const EXTRA_MISSIONS = [
      /* ==================== MATHS · NIVEAU 1 (2e AC) ==================== */
      {
        id: 'm2a1', dept: 'maths', level: 1, place: 'galerie', dest: 'marche', icon: '🏷️',
        title: 'Soldes et proportionnalité', topic: 'Maths 2e AC · Pourcentages & échelles',
        intro: 'La Galerie marchande prépare les soldes : rejoins le Marché pour vérifier les étiquettes et les plans !',
        gen() {
          const P0 = pick([120, 150, 180, 200, 240, 300, 360, 400]);
          const pct = pick([10, 15, 20, 25, 30]);
          const rem = Math.round((P0 * pct) / 100);
          const P1 = P0 - rem;
          const ech = pick([200, 500, 1000, 2000]);
          const dCm = pick([4, 5, 6, 8, 10, 12]);
          const dM = (dCm * ech) / 100;
          return {
            story: `Au Marché, un sac à dos coûte ${P0} DH avant les soldes. Le commerçant applique une réduction de ${pct} %.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              g.fillStyle = '#fff3c4'; g.strokeStyle = '#e0a800'; g.lineWidth = 2;
              rrect(g, 36, 36, w * 0.42, h - 72, 14); g.fill(); g.stroke();
              label(g, `Prix initial : ${P0} DH`, 36 + w * 0.21, 76, '#1a2140', 'center', 15);
              pillText(g, `− ${pct} %`, 36 + w * 0.21, 118, '#d23b30');
              label(g, 'Prix soldé = ? DH', 36 + w * 0.21, 162, '#0f8f7a', 'center', 15);
              g.fillStyle = '#eef6ff'; g.strokeStyle = '#2f7cf6'; g.lineWidth = 2;
              rrect(g, w * 0.54, 36, w * 0.4, h - 72, 14); g.fill(); g.stroke();
              label(g, `Plan à l’échelle 1 / ${fmt(ech)}`, w * 0.74, 82, '#1c7ed6', 'center', 13);
              arrowLine(g, w * 0.6, 124, w * 0.88, 124, '#1a2140');
              label(g, `${dCm} cm sur le plan`, w * 0.74, 154, '#1a2140', 'center', 13);
            },
            steps: [
              {
                q: `Quel est le montant de la réduction (en DH) ?`,
                fields: [F('réduction =', rem, 'DH')],
                hint: [
                  `Prendre ${pct} % d’un prix, c’est le multiplier par ${pct} ÷ 100.`,
                  `Calcule ${P0} × ${pct} ÷ 100.`
                ],
                sol: `Réduction = ${P0} × ${pct} ÷ 100 = ${rem} DH.`
              },
              {
                q: `Quel est le nouveau prix à payer après réduction ?`,
                fields: [F('prix soldé =', P1, 'DH')],
                hint: [`Soustrais la réduction au prix initial : ${P0} − ${rem}.`],
                sol: `Prix soldé = ${P0} − ${rem} = ${P1} DH.`
              },
              {
                q: `Sur un plan à l’échelle 1 / ${fmt(ech)}, une allée mesure ${dCm} cm. Quelle est sa longueur réelle en mètres ?`,
                fields: [F('longueur =', dM, 'm')],
                hint: [
                  `Multiplie par ${fmt(ech)} pour obtenir la longueur réelle en cm : ${dCm} × ${fmt(ech)} = ${fmt(dCm * ech)} cm.`,
                  'Convertis en mètres en divisant par 100.'
                ],
                sol: `${dCm} × ${fmt(ech)} = ${fmt(dCm * ech)} cm = ${fmt(dM)} m.`
              }
            ]
          };
        }
      },
      {
        id: 'm2a2', dept: 'maths', level: 1, place: 'atelier', dest: 'bib', icon: '🔢',
        title: 'Puissances et grands nombres', topic: 'Maths 2e AC · Puissances et notation scientifique',
        intro: 'L’Atelier mécanique envoie des données de précision à la Bibliothèque : vérifie les puissances !',
        gen() {
          const base = pick([2, 3, 5]);
          const e1 = pick([2, 3, 4]);
          const e2 = pick([1, 2, 3]);
          const expSum = e1 + e2;
          const valBase = Math.pow(base, pick([3, 4]));
          const bPow = valBase === Math.pow(base, 3) ? 3 : 4;
          const k1 = pick([2, 3, 4, 5, 6]);
          const n1 = pick([2, 3, 4, 5]);
          const n2 = pick([2, 3, 4]);
          const exp10 = n1 + n2;
          const coeff = pick([1.5, 2.4, 3.2, 4.5, 6.4]);
          const e10 = pick([3, 4, 5]);
          const N = Math.round(coeff * Math.pow(10, e10));
          return {
            story: `Les capteurs du laboratoire utilisent les règles des puissances : aⁿ × aᵐ = aⁿ⁺ᵐ et la notation scientifique a × 10ⁿ (avec 1 ≤ a < 10).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              g.fillStyle = '#f5f7fc'; g.strokeStyle = '#cfd5e6'; g.lineWidth = 1.5;
              rrect(g, 32, 28, w - 64, h - 56, 14); g.fill(); g.stroke();
              label(g, 'Règles des puissances (2e AC)', w / 2, 60, '#1c7ed6', 'center', 15);
              label(g, 'aⁿ × aᵐ = aⁿ⁺ᵐ     ·     (aⁿ)ᵐ = aⁿˣᵐ', w / 2, 102, '#1a2140', 'center', 15);
              pillText(g, `Exemple : ${fmt(N)} = a × 10ⁿ`, w / 2, 152, '#0f8f7a');
            },
            steps: [
              {
                q: `Écris ${base}<sup>${e1}</sup> × ${base}<sup>${e2}</sup> sous la forme ${base}<sup>n</sup>. Quel est l’exposant n ?`,
                fields: [F('n =', expSum, '', 0.01)],
                hint: [
                  'Quand on multiplie deux puissances de même base, on additionne les exposants.',
                  `Calcule ${e1} + ${e2}.`
                ],
                sol: `${base}<sup>${e1}</sup> × ${base}<sup>${e2}</sup> = ${base}<sup>${e1}+${e2}</sup> = ${base}<sup>${expSum}</sup>, donc n = ${expSum}.`
              },
              {
                q: `Calcule la valeur exacte de ${base}<sup>${bPow}</sup>.`,
                fields: [F(`${base}^${bPow} =`, valBase)],
                hint: [`Multiplie ${base} par lui-même ${bPow} fois.`],
                sol: `${base}<sup>${bPow}</sup> = ${valBase}.`
              },
              {
                q: `Écris ${fmt(N)} en notation scientifique : a × 10<sup>n</sup> (avec 1 ≤ a < 10). Donne a et n.`,
                fields: [F('a =', coeff), F('n =', e10, '', 0.01)],
                hint: [
                  'Déplace la virgule vers la gauche pour obtenir un nombre compris entre 1 et 10.',
                  `${fmt(N)} = ${fmt(coeff)} × ${fmt(Math.pow(10, e10))}, et ${fmt(Math.pow(10, e10))} = 10^${e10}.`
                ],
                sol: `${fmt(N)} = ${fmt(coeff)} × 10^${e10}, donc a = ${fmt(coeff)} et n = ${e10} (et pour ${k1}×10^${n1} × 10^${n2}, l’exposant serait ${exp10}).`
              }
            ]
          };
        }
      },
      {
        id: 'm2a3', dept: 'maths', level: 1, place: 'mairie', dest: 'parc', icon: '⚖️',
        title: 'Équations du 1er degré', topic: 'Maths 2e AC · Résolution d’équations',
        intro: 'La mairie aménage un jardin rectangulaire au Parc central : apporte les calculs de clôture !',
        gen() {
          const x = ri(3, 14);
          const a = pick([2, 3, 4, 5, 6]);
          const b = pick([4, 6, 8, 10, 12]);
          const rhs = a * x + b;
          const x2 = ri(4, 12);
          const c1 = pick([5, 6, 7]), c2 = pick([2, 3]);
          const d1 = pick([3, 5, 7, 9]);
          const d2 = (c1 - c2) * x2 + d1;
          const larg = ri(6, 15), diff = pick([4, 6, 8, 10]);
          const perim = 2 * (larg + (larg + diff));
          return {
            story: `Pour commander la bonne longueur de grillage, résous ces équations du premier degré à une inconnue x.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const rx = w * 0.2, ry = 54, rw = w * 0.6, rh = 116;
              g.fillStyle = '#d9f2dd'; g.strokeStyle = '#2f8a4a'; g.lineWidth = 3;
              g.fillRect(rx, ry, rw, rh); g.strokeRect(rx, ry, rw, rh);
              label(g, `Longueur : x + ${diff} m`, w / 2, ry - 18, '#1a2140', 'center', 14);
              label(g, 'Largeur : x', rx - 10, ry + rh / 2, '#1a2140', 'right', 13);
              pillText(g, `Périmètre total = ${perim} m`, w / 2, ry + rh / 2, '#0f8f7a');
            },
            steps: [
              {
                q: `Résous l’équation : ${a}x + ${b} = ${rhs}.`,
                fields: [F('x =', x)],
                hint: [
                  `Soustrais ${b} des deux côtés : ${a}x = ${rhs} − ${b} = ${rhs - b}.`,
                  `Divise par ${a}.`
                ],
                sol: `${a}x = ${rhs - b}, donc x = ${rhs - b} ÷ ${a} = ${x}.`
              },
              {
                q: `Résous l’équation : ${c1}x + ${d1} = ${c2}x + ${d2}.`,
                fields: [F('x =', x2)],
                hint: [
                  `Regroupe les x à gauche et les nombres à droite : (${c1} − ${c2})x = ${d2} − ${d1}.`,
                  `Donc ${c1 - c2}x = ${d2 - d1}.`
                ],
                sol: `${c1 - c2}x = ${d2 - d1}, donc x = ${x2}.`
              },
              {
                q: `Le jardin rectangulaire a une largeur x, une longueur x + ${diff} et un périmètre de ${perim} m. Quelle est sa largeur x ?`,
                fields: [F('x =', larg, 'm')],
                hint: [
                  `Périmètre = 2 × (largeur + longueur) = 2(x + x + ${diff}) = 4x + ${2 * diff}.`,
                  `Résous 4x + ${2 * diff} = ${perim}.`
                ],
                sol: `4x = ${perim} − ${2 * diff} = ${perim - 2 * diff}, donc x = ${larg} m.`
              }
            ]
          };
        }
      },

      /* ==================== MATHS · NIVEAU 3 (TRONC COMMUN) ==================== */
      {
        id: 'mtc1', dept: 'maths', level: 3, place: 'parking', dest: 'stade', icon: '📈',
        title: 'Équation du 2nd degré (Δ)', topic: 'Maths Tronc Commun · Trinôme & discriminant Δ',
        intro: 'L’arche lumineuse du Stade suit une parabole : pars du Parking avec les calculs du discriminant Δ !',
        gen() {
          const r1 = pick([1, 2, 3]);
          const r2 = r1 + pick([2, 4, 6]); // même parité -> sommet entier
          const a = 1;
          const b = -(r1 + r2);
          const c = r1 * r2;
          const delta = b * b - 4 * a * c;
          const xs = (r1 + r2) / 2;
          const ys = xs * xs + b * xs + c;
          const fn = x => x * x + b * x + c;
          const o = { xmin: -1, xmax: r2 + 2, ymin: Math.min(-2, Math.floor(ys - 2)), ymax: Math.max(6, c + 2), xs: 1, ys: Math.max(2, Math.ceil((c - ys) / 6)), xl: 'x', yl: 'f(x)' };
          return {
            figFirstOnly: true,
            story: `On considère le trinôme f(x) = x² ${b < 0 ? '− ' + (-b) : '+ ' + b}x + ${c}. Sa courbe est une parabole qui coupe l’axe des abscisses en deux points.`,
            fig: (g, w, h) => {
              const T = curvePlot(g, w, h, o, fn, '#2f7cf6');
              for (const rx of [r1, r2]) {
                g.fillStyle = '#ff5a4e'; g.beginPath(); g.arc(T.X(rx), T.Y(0), 5.5, 0, TAU); g.fill();
              }
              g.fillStyle = '#ffd23f'; g.strokeStyle = '#1a2140'; g.lineWidth = 1.5;
              g.beginPath(); g.arc(T.X(xs), T.Y(ys), 5.5, 0, TAU); g.fill(); g.stroke();
              pillText(g, 'S(x_S ; y_S)', T.X(xs), T.Y(ys) + 18, '#1a2140');
            },
            steps: [
              {
                q: `Calcule le discriminant Δ = b² − 4ac du trinôme x² − ${-b}x + ${c}.`,
                fields: [F('Δ =', delta)],
                hint: [
                  `Identifie a = 1, b = ${b} et c = ${c}.`,
                  `Δ = (${b})² − 4 × 1 × ${c} = ${b * b} − ${4 * c}.`
                ],
                sol: `Δ = ${b * b} − ${4 * c} = ${delta} > 0, donc l’équation admet deux racines distinctes.`
              },
              {
                q: `Résous f(x) = 0 : donne la plus petite racine x₁ et la plus grande racine x₂.`,
                fields: [F('x₁ =', r1), F('x₂ =', r2)],
                hint: [
                  `√Δ = √${delta} = ${Math.round(Math.sqrt(delta))}.`,
                  `x₁ = (−b − √Δ) ÷ (2a) et x₂ = (−b + √Δ) ÷ (2a).`
                ],
                sol: `x₁ = (${-b} − ${Math.round(Math.sqrt(delta))}) ÷ 2 = ${r1} et x₂ = (${-b} + ${Math.round(Math.sqrt(delta))}) ÷ 2 = ${r2}.`
              },
              {
                q: `Quelle est l’abscisse x_S = −b ÷ (2a) du sommet de la parabole (son minimum) ?`,
                fields: [F('x_S =', xs)],
                hint: [
                  `x_S = −(${b}) ÷ 2, qui est aussi le milieu de x₁ et x₂ : (${r1} + ${r2}) ÷ 2.`
                ],
                sol: `x_S = ${-b} ÷ 2 = ${xs} (et f(${xs}) = ${fmt(ys)}).`
              }
            ]
          };
        }
      },
      {
        id: 'mtc2', dept: 'maths', level: 3, place: 'bib', dest: 'tour', icon: '🧭',
        title: 'Vecteurs et colinéarité', topic: 'Maths Tronc Commun · Vecteurs du plan',
        intro: 'La Tour de la radio calibre ses antennes directionnelles : apporte les vecteurs depuis la Bibliothèque !',
        gen() {
          const [ux, uy, norm] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]]);
          const xA = ri(1, 3), yA = ri(1, 3);
          const xB = xA + ux, yB = yA + uy;
          const k = pick([2, 3]);
          const vx = k * ux, vy = k * uy;
          const o = { xmin: 0, xmax: Math.max(12, xB + 2), ymin: 0, ymax: Math.max(12, yB + 2), xs: 2, ys: 2, xl: 'x', yl: 'y', showZeroX: true };
          return {
            story: `Dans un repère orthonormé, deux relais sont placés en A(${xA} ; ${yA}) et B(${xB} ; ${yB}).`,
            fig: (g, w, h) => {
              const T = withInv(graph(g, w, h, o), o, w, h);
              arrowLine(g, T.X(xA), T.Y(yA), T.X(xB), T.Y(yB), '#e8590c');
              pillText(g, `A(${xA};${yA})`, T.X(xA) + 28, T.Y(yA) + 16, '#1a2140');
              pillText(g, `B(${xB};${yB})`, T.X(xB) - 24, T.Y(yB) - 16, '#1a2140');
            },
            steps: [
              {
                q: `Calcule les coordonnées (x ; y) du vecteur AB→.`,
                fields: [F('x =', ux), F('y =', uy)],
                hint: [
                  'AB→ a pour coordonnées (x_B − x_A ; y_B − y_A).',
                  `Calcule ${xB} − ${xA} et ${yB} − ${yA}.`
                ],
                sol: `AB→ (${xB} − ${xA} ; ${yB} − ${yA}) = (${ux} ; ${uy}).`
              },
              {
                q: `Calcule la norme ‖AB→‖ du vecteur AB→.`,
                fields: [F('‖AB→‖ =', norm)],
                hint: [
                  `‖AB→‖ = √(x² + y²) = √(${ux}² + ${uy}²) = √${ux * ux + uy * uy}.`
                ],
                sol: `‖AB→‖ = √(${ux * ux} + ${uy * uy}) = √${norm * norm} = ${norm}.`
              },
              {
                q: `Un vecteur v→(${vx} ; m) est colinéaire à AB→(${ux} ; ${uy}). Trouve la valeur de m.`,
                fields: [F('m =', vy)],
                hint: [
                  'Deux vecteurs u→(x ; y) et v→(x’ ; y’) sont colinéaires si det(u→, v→) = xy’ − yx’ = 0.',
                  `Ici ${ux} × m − ${uy} × ${vx} = 0 (ou remarque que ${vx} = ${k} × ${ux}).`
                ],
                sol: `${ux}m = ${uy} × ${vx} = ${uy * vx}, donc m = ${vy}.`
              }
            ]
          };
        }
      },
      {
        id: 'mtc3', dept: 'maths', level: 3, place: 'galerie', dest: 'mairie', icon: '📊',
        title: 'Étude d’une fonction parabole', topic: 'Maths Tronc Commun · Variations & extremum',
        intro: 'La Galerie marchande modélise son affluence par une fonction du 2nd degré : apporte l’étude à la Mairie !',
        gen() {
          const a = pick([1, 2]);
          const hS = pick([4, 5, 6, 7]);
          const kS = pick([20, 25, 30, 40]);
          // f(x) = -a(x - hS)^2 + kS  (maximum kS atteint en x = hS)
          const fn = x => -a * (x - hS) * (x - hS) + kS;
          const xEval = hS + pick([2, 3]);
          const yEval = fn(xEval);
          const xSym = hS - (xEval - hS);
          const o = { xmin: 0, xmax: hS * 2 + 1, ymin: 0, ymax: kS + 10, xs: 1, ys: 10, xl: 't (h)', yl: 'f(t)' };
          return {
            story: `Le nombre de visiteurs est modélisé par la forme canonique f(t) = −${a === 1 ? '' : a}(t − ${hS})² + ${kS}.`,
            fig: (g, w, h) => {
              const T = curvePlot(g, w, h, o, fn, '#19c3a6');
              g.fillStyle = '#ff5a4e'; g.beginPath(); g.arc(T.X(hS), T.Y(kS), 6, 0, TAU); g.fill();
              pillText(g, `Max en t = ${hS}`, T.X(hS), T.Y(kS) - 16, '#d23b30');
            },
            steps: [
              {
                q: `Quelle est la valeur maximale de f(t), et pour quelle valeur de t est-elle atteinte ?`,
                fields: [F('max =', kS), F('t =', hS)],
                hint: [
                  `Comme (t − ${hS})² ≥ 0, le terme −${a}(t − ${hS})² est toujours ≤ 0.`,
                  `Il atteint son maximum 0 quand t − ${hS} = 0, soit t = ${hS}.`
                ],
                sol: `Le maximum vaut ${kS} et il est atteint pour t = ${hS}.`
              },
              {
                q: `Calcule f(${xEval}).`,
                fields: [F(`f(${xEval}) =`, yEval)],
                hint: [`Remplace t par ${xEval} : −${a}(${xEval} − ${hS})² + ${kS} = −${a} × ${(xEval - hS) ** 2} + ${kS}.`],
                sol: `f(${xEval}) = −${a * (xEval - hS) ** 2} + ${kS} = ${yEval}.`
              },
              {
                q: `Par symétrie de la parabole autour de t = ${hS}, quelle autre valeur de t donne exactement le même résultat f(t) = ${yEval} ?`,
                fields: [F('t’ =', xSym)],
                hint: [
                  `La courbe est symétrique par rapport à la droite verticale t = ${hS}.`,
                  `${xEval} est à +${xEval - hS} de ${hS}, donc son symétrique est à ${hS} − ${xEval - hS}.`
                ],
                sol: `t’ = ${hS} − ${xEval - hS} = ${xSym} (en effet f(${xSym}) = ${yEval}).`
              }
            ]
          };
        }
      },

      /* ==================== MATHS · NIVEAU 4 (1re BAC) ==================== */
      {
        id: 'm1b1', dept: 'maths', level: 4, place: 'trafic', dest: 'centrale', icon: '🔁',
        title: 'Suites arithmétiques et géométriques', topic: 'Maths 1re Bac · Suites numériques',
        intro: 'Le Bureau du trafic suit l’évolution du parc électrique de la ville : rejoins la Centrale solaire !',
        gen() {
          const u0 = pick([10, 15, 20, 25, 30]);
          const r = pick([4, 5, 6, 8, 10]);
          const n = pick([6, 8, 10, 12]);
          const un = u0 + n * r;
          const S = ((n + 1) * (u0 + un)) / 2;
          const v0 = pick([2, 3, 5]);
          const q = pick([2, 3]);
          const k = q === 2 ? pick([4, 5]) : pick([3, 4]);
          const vk = v0 * Math.pow(q, k);
          return {
            story: `Le nombre de bornes de recharge suit une suite arithmétique (uₙ) de premier terme u₀ = ${u0} et de raison r = ${r} (chaque année on ajoute ${r} bornes).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const pl = 42, pb = 32, pt = 22, N = 6, bw = (w - pl - 24) / N;
              const mx = u0 + (N - 1) * r + 10;
              for (let i = 0; i < N; i++) {
                const val = u0 + i * r;
                const bh = (val / mx) * (h - pb - pt);
                const x = pl + i * bw + bw * 0.18;
                g.fillStyle = '#2f7cf6'; rrect(g, x, h - pb - bh, bw * 0.64, bh, 5); g.fill();
                label(g, String(val), x + bw * 0.32, h - pb - bh - 10, '#1a2140', 'center', 12);
                label(g, `u${i}`, x + bw * 0.32, h - pb + 14, '#5a6488', 'center', 12);
              }
              label(g, `uₙ = u₀ + n × r   (r = +${r})`, w / 2 + 10, 14, '#1c7ed6', 'center', 13);
            },
            steps: [
              {
                q: `Calcule le terme u_${n} de cette suite arithmétique.`,
                fields: [F(`u_${n} =`, un)],
                hint: [
                  'Pour une suite arithmétique : uₙ = u₀ + n × r.',
                  `Calcule ${u0} + ${n} × ${r}.`
                ],
                sol: `u_${n} = ${u0} + ${n} × ${r} = ${un}.`
              },
              {
                q: `Calcule la somme S = u₀ + u₁ + … + u_${n} (attention : il y a ${n + 1} termes).`,
                fields: [F('S =', S)],
                hint: [
                  'Formule : S = (nombre de termes) × (premier terme + dernier terme) ÷ 2.',
                  `S = ${n + 1} × (${u0} + ${un}) ÷ 2.`
                ],
                sol: `S = ${n + 1} × ${u0 + un} ÷ 2 = ${S}.`
              },
              {
                q: `Une suite géométrique (vₙ) a pour premier terme v₀ = ${v0} et pour raison q = ${q}. Calcule v_${k}.`,
                fields: [F(`v_${k} =`, vk)],
                hint: [
                  'Pour une suite géométrique : vₙ = v₀ × qⁿ.',
                  `Calcule ${v0} × ${q}^${k}.`
                ],
                sol: `v_${k} = ${v0} × ${Math.pow(q, k)} = ${vk}.`
              }
            ]
          };
        }
      },
      {
        id: 'm1b2', dept: 'maths', level: 4, place: 'college', dest: 'musee', icon: '📐',
        title: 'Dérivation et tangente', topic: 'Maths 1re Bac · Nombre dérivé & extremum',
        intro: 'Les élèves de 1re Bac du Collège envoient leurs courbes et tangentes au Musée des sciences !',
        gen() {
          const a = pick([1, 2, 3]);
          const xMin = pick([2, 3, 4]);
          const b = -2 * a * xMin;
          const c = a * xMin * xMin + pick([1, 2, 3, 4]);
          // f(x) = a x^2 + b x + c, f'(x) = 2ax + b, f'(xMin) = 0
          const x0 = xMin + pick([1, 2]);
          const fx0 = a * x0 * x0 + b * x0 + c;
          const dfx0 = 2 * a * x0 + b;
          const tangB = fx0 - dfx0 * x0;
          const fn = x => a * x * x + b * x + c;
          const ymin = 0;
          const ymax = Math.max(12, Math.ceil(fx0 + 6));
          const o = { xmin: 0, xmax: x0 + 2, ymin, ymax, xs: 1, ys: Math.max(2, Math.ceil((ymax - ymin) / 6)), xl: 'x', yl: 'y' };
          return {
            story: `On étudie la fonction dérivable f(x) = ${a === 1 ? '' : a}x² − ${-b}x + ${c}.`,
            fig: (g, w, h) => {
              const T = curvePlot(g, w, h, o, fn, '#1c7ed6');
              // Tangente en x0
              g.strokeStyle = '#e8590c'; g.lineWidth = 2.2; g.setLineDash([7, 4]);
              g.beginPath();
              g.moveTo(T.X(x0 - 1.5), T.Y(dfx0 * (x0 - 1.5) + tangB));
              g.lineTo(T.X(x0 + 1.5), T.Y(dfx0 * (x0 + 1.5) + tangB));
              g.stroke(); g.setLineDash([]);
              g.fillStyle = '#e8590c'; g.beginPath(); g.arc(T.X(x0), T.Y(fx0), 5.5, 0, TAU); g.fill();
              pillText(g, `Tangente en x₀ = ${x0}`, T.X(x0) - 48, T.Y(fx0) - 16, '#e8590c');
            },
            steps: [
              {
                q: `Calcule le nombre dérivé f’(${x0}) (pente de la tangente au point d’abscisse ${x0}).`,
                fields: [F(`f’(${x0}) =`, dfx0)],
                hint: [
                  `La dérivée de ax² + bx + c est f’(x) = 2ax + b, ici f’(x) = ${2 * a}x − ${-b}.`,
                  `Remplace x par ${x0} : ${2 * a} × ${x0} − ${-b}.`
                ],
                sol: `f’(x) = ${2 * a}x − ${-b}, donc f’(${x0}) = ${2 * a * x0} − ${-b} = ${dfx0}.`
              },
              {
                q: `Pour quelle valeur de x la dérivée s’annule-t-elle (f’(x) = 0, tangente horizontale) ?`,
                fields: [F('x =', xMin)],
                hint: [
                  `Résous f’(x) = 0, soit ${2 * a}x − ${-b} = 0.`,
                  `Divise ${-b} par ${2 * a}.`
                ],
                sol: `${2 * a}x = ${-b}, donc x = ${xMin} (minimum de la courbe).`
              },
              {
                q: `L’équation de la tangente en x₀ = ${x0} s’écrit y = ${dfx0}x + p. Calcule f(${x0}), puis trouve la valeur de y pour x = ${x0 + 1} sur cette tangente.`,
                fields: [F(`f(${x0}) =`, fx0), F('y =', fx0 + dfx0)],
                hint: [
                  `Calcule f(${x0}) = ${a} × ${x0}² − ${-b} × ${x0} + ${c}.`,
                  `Sur la tangente, quand x augmente de 1, y augmente de f’(${x0}) = ${dfx0} : donc y = f(${x0}) + ${dfx0}.`
                ],
                sol: `f(${x0}) = ${fx0}, et y(${x0 + 1}) = ${fx0} + ${dfx0} × 1 = ${fx0 + dfx0}.`
              }
            ]
          };
        }
      },
      {
        id: 'm1b3', dept: 'maths', level: 4, place: 'stade', dest: 'parc', icon: '✴️',
        title: 'Produit scalaire dans le plan', topic: 'Maths 1re Bac · Produit scalaire & orthogonalité',
        intro: 'Les architectes du Stade tracent de nouvelles allées vers le Parc central : calcule les produits scalaires !',
        gen() {
          const [ux, uy, nu] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10]]);
          const vx = pick([2, 4, 6]);
          const vy = pick([1, 3, 5]);
          const dot = ux * vx + uy * vy;
          // Vecteur orthogonal à u(ux, uy) : w(-uy * k, ux * k) -> pour réponse positive, w(uy * k, -ux * k) ou u(ux, -uy)
          const k = pick([1, 2]);
          const wx = uy * k;
          const wy = ux * k; // si u2 = (ux, -uy), u2 . w = ux*uy*k - uy*ux*k = 0 -> wy > 0!
          const prodNorm = nu * pick([4, 6, 8]); // u.v = ||u|| ||v|| cos(60°) avec cos 60° = 0.5
          const nv = prodNorm / nu;
          const dot60 = prodNorm * 0.5;
          return {
            story: `Dans un repère orthonormé, on donne les vecteurs u→(${ux} ; ${uy}) et v→(${vx} ; ${vy}).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const ox = w * 0.28, oy = h * 0.74;
              arrowLine(g, ox, oy, ox + ux * 22, oy - uy * 22, '#2f7cf6');
              arrowLine(g, ox, oy, ox + vx * 22, oy - vy * 22, '#e8590c');
              pillText(g, `u→(${ux};${uy})`, ox + ux * 22 + 34, oy - uy * 22, '#2f7cf6');
              pillText(g, `v→(${vx};${vy})`, ox + vx * 22 + 38, oy - vy * 22 + 12, '#e8590c');
              label(g, 'u→ · v→ = xx’ + yy’ = ‖u→‖·‖v→‖·cos θ', w * 0.68, 42, '#1a2140', 'center', 13);
            },
            steps: [
              {
                q: `Calcule le produit scalaire u→ · v→.`,
                fields: [F('u→ · v→ =', dot)],
                hint: [
                  'Dans un repère orthonormé : u→ · v→ = x_u × x_v + y_u × y_v.',
                  `Calcule ${ux} × ${vx} + ${uy} × ${vy}.`
                ],
                sol: `u→ · v→ = ${ux} × ${vx} + ${uy} × ${vy} = ${ux * vx} + ${uy * vy} = ${dot}.`
              },
              {
                q: `Soient a→(${ux} ; −${uy}) et w→(${wx} ; m). Pour quelle valeur de m les vecteurs a→ et w→ sont-ils orthogonaux ?`,
                fields: [F('m =', wy)],
                hint: [
                  'Deux vecteurs sont orthogonaux si et seulement si leur produit scalaire est nul : a→ · w→ = 0.',
                  `Ici ${ux} × ${wx} − ${uy} × m = 0, donc ${uy}m = ${ux * wx}.`
                ],
                sol: `${uy}m = ${ux * wx}, donc m = ${wy}.`
              },
              {
                q: `Deux vecteurs ont pour normes ‖u→‖ = ${nu} et ‖v→‖ = ${nv} et forment un angle de 60° (cos 60° = 0,5). Calcule leur produit scalaire.`,
                fields: [F('u→ · v→ =', dot60)],
                hint: [
                  'Utilise la formule géométrique : u→ · v→ = ‖u→‖ × ‖v→‖ × cos(θ).',
                  `Calcule ${nu} × ${nv} × 0,5.`
                ],
                sol: `${nu} × ${nv} × 0,5 = ${dot60}.`
              }
            ]
          };
        }
      },

      /* ==================== MATHS · NIVEAU 5 (2e BAC) ==================== */
      {
        id: 'm2b1', dept: 'maths', level: 5, place: 'centrale', dest: 'tour', icon: '🚀',
        title: 'Logarithme et exponentielle', topic: 'Maths 2e Bac · Fonctions ln et exp',
        intro: 'La Tour de la radio analyse l’amplification d’un signal exponentiel : pars de la Centrale solaire !',
        gen() {
          const a = pick([2, 3, 4, 5]);
          const x1 = pick([2, 3, 4, 5, 6]);
          const b = 1 - a * x1; // ln(a*x + b) = 0 <=> a*x + b = 1 <=> x = x1
          const k = pick([0.05, 0.1, 0.15, 0.2]);
          const tDouble = Math.round((0.693 / k) * 10) / 10; // ln(2) / k
          const A = pick([2, 3, 4, 5]);
          const m = pick([2, 3, 4]);
          const df0 = A * m; // dérivée de A e^(m x) en 0
          const o = { xmin: -1, xmax: 3, ymin: 0, ymax: 10, xs: 1, ys: 2, xl: 'x', yl: 'eˣ' };
          return {
            story: `On rappelle : ln(1) = 0, e⁰ = 1, ln(eˣ) = x, ln(2) ≈ 0,693 et (eᵐˣ)’ = m·eᵐˣ.`,
            fig: (g, w, h) => {
              const T = curvePlot(g, w, h, o, x => Math.exp(x), '#7e57c2');
              g.fillStyle = '#ff5a4e'; g.beginPath(); g.arc(T.X(0), T.Y(1), 5.5, 0, TAU); g.fill();
              pillText(g, '(0 ; 1)', T.X(0) + 34, T.Y(1) - 10, '#7e57c2');
              pillText(g, 'y = eˣ', T.X(1.7), T.Y(Math.exp(1.7)), '#7e57c2');
            },
            steps: [
              {
                q: `Résous dans ℝ l’équation : ln(${a}x ${b >= 0 ? '+ ' + b : '− ' + (-b)}) = 0.`,
                fields: [F('x =', x1)],
                hint: [
                  'ln(X) = 0 équivaut à X = 1 (car ln(1) = 0).',
                  `Résous ${a}x ${b >= 0 ? '+ ' + b : '− ' + (-b)} = 1, donc ${a}x = ${1 - b}.`
                ],
                sol: `${a}x = ${1 - b}, donc x = ${x1}.`
              },
              {
                q: `Une grandeur croît selon N(t) = N₀ · e<sup>${fmt(k)}t</sup>. Au bout de quel temps t (au dixième) a-t-elle doublé (N(t) = 2 N₀) ? On prend ln(2) ≈ 0,693.`,
                fields: [F('t ≈', tDouble, '', 0.15)],
                hint: [
                  `e^(${fmt(k)}t) = 2 équivaut à ${fmt(k)}t = ln(2) ≈ 0,693.`,
                  `Calcule t = 0,693 ÷ ${fmt(k)}.`
                ],
                sol: `t = ln(2) ÷ ${fmt(k)} ≈ 0,693 ÷ ${fmt(k)} ≈ ${fmt(tDouble, 1)}.`
              },
              {
                q: `Soit g(x) = ${A} e<sup>${m}x</sup>. Calcule le nombre dérivé g’(0).`,
                fields: [F('g’(0) =', df0)],
                hint: [
                  `La dérivée de ${A}e^(${m}x) est g’(x) = ${A} × ${m} e^(${m}x) = ${df0} e^(${m}x).`,
                  'Remplace x par 0 sachant que e⁰ = 1.'
                ],
                sol: `g’(0) = ${df0} × e⁰ = ${df0}.`
              }
            ]
          };
        }
      },
      {
        id: 'm2b2', dept: 'maths', level: 5, place: 'musee', dest: 'bib', icon: '∫',
        title: 'Calcul intégral et aire', topic: 'Maths 2e Bac · Primitives et intégrales',
        intro: 'Le Musée des sciences mesure la surface d’une voûte parabolique : apporte l’intégrale à la Bibliothèque !',
        gen() {
          const p = pick([1, 2]); // terme 3p x^2 -> primitive p x^3
          const q = pick([1, 2, 3]); // terme 2q x -> primitive q x^2
          const r = pick([1, 2, 3, 4]); // terme r -> primitive r x
          const a = 0, b = pick([2, 3]);
          const Fv = x => p * x * x * x + q * x * x + r * x;
          const I1 = Fv(b) - Fv(a);
          const c2 = pick([1, 2]), d2 = pick([3, 4]);
          const k2 = pick([2, 4, 6]); // ∫_{c2}^{d2} k2 x dx = (k2/2)(d2^2 - c2^2)
          const I2 = (k2 / 2) * (d2 * d2 - c2 * c2);
          const fn = x => 3 * p * x * x + 2 * q * x + r;
          const ymax = Math.ceil(fn(b) * 1.15);
          const o = { xmin: 0, xmax: b + 1, ymin: 0, ymax, xs: 1, ys: Math.max(5, Math.ceil(ymax / 5)), xl: 'x', yl: 'f(x)' };
          return {
            story: `On considère la fonction positive f(x) = ${3 * p}x² + ${2 * q}x + ${r}. L’intégrale ∫ f(x) dx entre ${a} et ${b} donne l’aire sous la courbe (en unités d’aire).`,
            fig: (g, w, h) => {
              const T = curvePlot(g, w, h, o, fn, '#0f8f7a', [a, b]);
              pillText(g, `Aire = ∫₀^${b} f(x) dx`, T.X(b * 0.55), T.Y(fn(b) * 0.25), '#0f8f7a');
            },
            steps: [
              {
                q: `Une primitive de f(x) = ${3 * p}x² + ${2 * q}x + ${r} s’écrit F(x) = Ax³ + Bx² + Cx. Donne A, B et C.`,
                fields: [F('A =', p), F('B =', q), F('C =', r)],
                hint: [
                  `Primitive de 3x² : x³ ; primitive de 2x : x² ; primitive de ${r} : ${r}x.`,
                  'Vérifie en dérivant F(x) : tu dois retrouver f(x).'
                ],
                sol: `F(x) = ${p === 1 ? '' : p}x³ + ${q === 1 ? '' : q}x² + ${r}x, donc A = ${p}, B = ${q}, C = ${r}.`
              },
              {
                q: `Calcule l’intégrale I = ∫<sub>0</sub><sup>${b}</sup> (${3 * p}x² + ${2 * q}x + ${r}) dx.`,
                fields: [F('I =', I1, 'u.a.')],
                hint: [
                  `I = F(${b}) − F(0), avec F(0) = 0.`,
                  `Calcule ${p}×${b}³ + ${q}×${b}² + ${r}×${b}.`
                ],
                sol: `I = F(${b}) − F(0) = ${p * b ** 3} + ${q * b ** 2} + ${r * b} = ${I1} u.a.`
              },
              {
                q: `Calcule l’intégrale J = ∫<sub>${c2}</sub><sup>${d2}</sup> ${k2}x dx.`,
                fields: [F('J =', I2)],
                hint: [
                  `Une primitive de ${k2}x est ${k2 / 2}x².`,
                  `Calcule ${k2 / 2} × (${d2}² − ${c2}²) = ${k2 / 2} × (${d2 * d2} − ${c2 * c2}).`
                ],
                sol: `J = [${k2 / 2}x²]_${c2}^${d2} = ${k2 / 2} × (${d2 * d2} − ${c2 * c2}) = ${I2}.`
              }
            ]
          };
        }
      },
      {
        id: 'm2b3', dept: 'maths', level: 5, place: 'cinema', dest: 'mairie', icon: '🌀',
        title: 'Complexes et probabilités', topic: 'Maths 2e Bac · Nombres complexes & probabilités',
        intro: 'Défi final Maths 2e Bac ! Pars du Cinéma et rejoins l’Hôtel de ville avec le dossier complet.',
        gen() {
          const [a, b, mod1] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10]]);
          const [c, d, mod2] = pick([[3, 4, 5], [8, 6, 10]]);
          const modProd = mod1 * mod2;
          const R = pick([3, 4, 5]), B = pick([5, 6, 7]);
          const N = R + B;
          const pR = Math.round((R / N) * 100) / 100;
          return {
            story: `Dans le plan complexe, on considère le nombre complexe z₁ = ${a} + ${b}i (avec i² = −1) et z₂ = ${c} + ${d}i.`,
            fig: (g, w, h) => {
              const o = { xmin: 0, xmax: Math.max(10, a + 2), ymin: 0, ymax: Math.max(10, b + 2), xs: 2, ys: 2, xl: 'Re(z)', yl: 'Im(z)', showZeroX: true };
              const T = withInv(graph(g, w, h, o), o, w, h);
              arrowLine(g, T.X(0), T.Y(0), T.X(a), T.Y(b), '#7e57c2');
              g.setLineDash([5, 4]); g.strokeStyle = '#aab3d1'; g.lineWidth = 1.5;
              g.beginPath(); g.moveTo(T.X(a), T.Y(0)); g.lineTo(T.X(a), T.Y(b)); g.lineTo(T.X(0), T.Y(b)); g.stroke(); g.setLineDash([]);
              pillText(g, `z₁ = ${a} + ${b}i`, T.X(a), T.Y(b) - 16, '#7e57c2');
            },
            steps: [
              {
                q: `Calcule le module |z₁| de z₁ = ${a} + ${b}i.`,
                fields: [F('|z₁| =', mod1)],
                hint: [
                  'Pour z = a + bi, le module vaut |z| = √(a² + b²).',
                  `Calcule √(${a}² + ${b}²) = √${a * a + b * b}.`
                ],
                sol: `|z₁| = √(${a * a} + ${b * b}) = √${mod1 * mod1} = ${mod1}.`
              },
              {
                q: `Sachant que |z₂| = ${mod2}, quel est le module du produit |z₁ × z₂| ?`,
                fields: [F('|z₁ × z₂| =', modProd)],
                hint: [
                  'Le module d’un produit est égal au produit des modules : |z₁ × z₂| = |z₁| × |z₂|.',
                  `Calcule ${mod1} × ${mod2}.`
                ],
                sol: `|z₁ × z₂| = ${mod1} × ${mod2} = ${modProd}.`
              },
              {
                q: `Probabilités : une urne contient ${R} boules rouges et ${B} boules bleues (${N} au total). On tire une boule au hasard : quelle est la probabilité P(R) (en écriture décimale au centième) ?`,
                fields: [F('P(R) ≈', pR, '', 0.012)],
                hint: [
                  'P(R) = (nombre de cas favorables) ÷ (nombre total de cas).',
                  `Calcule ${R} ÷ ${N} et arrondis au centième.`
                ],
                sol: `P(R) = ${R} ÷ ${N} ≈ ${fmt(pR)}.`
              }
            ]
          };
        }
      },

      /* ==================== PHYSIQUE · NIVEAU 1 (2e AC) ==================== */
      {
        id: 'p2a1', dept: 'physique', level: 1, place: 'musee', dest: 'bib', icon: '🔍',
        title: 'Lentilles minces et vergence', topic: 'Physique 2e AC · Optique géométrique',
        intro: 'Le Musée des sciences prête ses lentilles optiques à la Bibliothèque : vérifie leur vergence !',
        gen() {
          const fCm = pick([10, 20, 25, 40, 50]);
          const fM = fCm / 100;
          const C = Math.round((1 / fM) * 10) / 10; // en dioptries δ
          const C2 = pick([2, 4, 5, 10, 20]);
          const f2Cm = Math.round(100 / C2);
          const AB = pick([2, 3, 4, 5]);
          const gVal = pick([2, 3, 4]);
          const ApBp = AB * gVal;
          return {
            story: `Une lentille mince convergente a une distance focale f = ${fCm} cm (rappel : 1 m = 100 cm).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const cx = w / 2, cy = h / 2;
              // Axe optique
              g.strokeStyle = '#5a6488'; g.lineWidth = 1.5; g.setLineDash([6, 4]);
              g.beginPath(); g.moveTo(24, cy); g.lineTo(w - 24, cy); g.stroke(); g.setLineDash([]);
              // Lentille convergente
              arrowLine(g, cx, 34, cx, h - 34, '#2f7cf6');
              // Foyer F et F'
              const fd = 96;
              for (const [fx, nm] of [[cx - fd, 'F'], [cx + fd, 'F’']]) {
                g.fillStyle = '#d23b30'; g.beginPath(); g.arc(fx, cy, 4.5, 0, TAU); g.fill();
                label(g, nm, fx, cy + 18, '#d23b30', 'center', 13);
              }
              // Rayons parallèles convergeant vers F'
              g.strokeStyle = '#f0a500'; g.lineWidth = 2;
              for (const dy of [-40, 40]) {
                g.beginPath(); g.moveTo(40, cy + dy); g.lineTo(cx, cy + dy); g.lineTo(cx + fd + 60, cy - dy * 0.62); g.stroke();
              }
              pillText(g, `f = ${fCm} cm · C = 1 / f`, cx, 24, '#1c7ed6');
            },
            steps: [
              {
                q: `Calcule la vergence C de cette lentille en dioptries (δ).`,
                fields: [F('C =', C, 'δ')],
                hint: [
                  `Convertis d’abord f en mètres : ${fCm} cm = ${fmt(fM)} m.`,
                  'Applique la formule C = 1 ÷ f.',
                  `Calcule 1 ÷ ${fmt(fM)}.`
                ],
                sol: `f = ${fmt(fM)} m, donc C = 1 ÷ ${fmt(fM)} = ${fmt(C)} δ.`
              },
              {
                q: `Une seconde lentille a une vergence C = ${C2} δ. Quelle est sa distance focale f en centimètres ?`,
                fields: [F('f =', f2Cm, 'cm')],
                hint: [
                  `f (en mètres) = 1 ÷ C = 1 ÷ ${C2} = ${fmt(1 / C2)} m.`,
                  'Multiplie par 100 pour convertir en cm.'
                ],
                sol: `f = 1 ÷ ${C2} m = ${f2Cm} cm.`
              },
              {
                q: `Un objet de hauteur AB = ${AB} cm donne une image agrandie ${gVal} fois. Quelle est la hauteur A’B’ de l’image ?`,
                fields: [F('A’B’ =', ApBp, 'cm')],
                hint: [`Multiplie AB par le grandissement : ${AB} × ${gVal}.`],
                sol: `A’B’ = ${AB} × ${gVal} = ${ApBp} cm.`
              }
            ]
          };
        }
      },
      {
        id: 'p2a2', dept: 'physique', level: 1, place: 'gare', dest: 'atelier', icon: '💡',
        title: 'Circuits série et dérivation', topic: 'Physique 2e AC · Lois des tensions et intensités',
        intro: 'Les lampes de la Gare routière clignotent : passe à l’Atelier mécanique avec les mesures du circuit !',
        gen() {
          const U1 = pick([3, 4.5, 5, 6]);
          const U2 = pick([3, 4.5, 6, 7.5]);
          const Utot = Math.round((U1 + U2) * 10) / 10;
          const I1 = pick([0.15, 0.2, 0.25, 0.3, 0.4]);
          const I2 = pick([0.1, 0.2, 0.3, 0.35, 0.5]);
          const Itot = Math.round((I1 + I2) * 100) / 100;
          return {
            story: `Dans un premier circuit en série, deux lampes L₁ et L₂ ont à leurs bornes U₁ = ${fmt(U1)} V et U₂ = ${fmt(U2)} V. Dans un second circuit en dérivation, deux branches reçoivent I₁ = ${fmt(I1)} A et I₂ = ${fmt(I2)} A.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              // Série à gauche
              g.strokeStyle = '#1a2140'; g.lineWidth = 2;
              g.strokeRect(36, 56, w * 0.38, 118);
              label(g, 'Circuit en série', 36 + w * 0.19, 36, '#1c7ed6', 'center', 13);
              pillText(g, `U₁=${fmt(U1)}V`, 36 + w * 0.1, 56, '#e8590c');
              pillText(g, `U₂=${fmt(U2)}V`, 36 + w * 0.29, 56, '#e8590c');
              label(g, 'U = U₁ + U₂', 36 + w * 0.19, 116, '#1a2140', 'center', 13);
              // Dérivation à droite
              const rx = w * 0.54;
              g.strokeRect(rx, 56, w * 0.38, 118);
              g.beginPath(); g.moveTo(rx, 115); g.lineTo(rx + w * 0.38, 115); g.stroke();
              label(g, 'Circuit en dérivation', rx + w * 0.19, 36, '#0f8f7a', 'center', 13);
              pillText(g, `I₁=${fmt(I1)}A`, rx + w * 0.19, 56, '#0f8f7a');
              pillText(g, `I₂=${fmt(I2)}A`, rx + w * 0.19, 115, '#0f8f7a');
              label(g, 'I = I₁ + I₂', rx + w * 0.19, 192, '#1a2140', 'center', 13);
            },
            steps: [
              {
                q: `Dans le circuit en série, quelle est la tension U délivrée par le générateur ?`,
                fields: [F('U =', Utot, 'V')],
                hint: [
                  'Loi d’additivité des tensions en série : U = U₁ + U₂.',
                  `Additionne ${fmt(U1)} + ${fmt(U2)}.`
                ],
                sol: `U = ${fmt(U1)} + ${fmt(U2)} = ${fmt(Utot)} V.`
              },
              {
                q: `Dans le circuit en dérivation, quelle est l’intensité I dans la branche principale ?`,
                fields: [F('I =', Itot, 'A')],
                hint: [
                  'Loi des nœuds : l’intensité principale est la somme des intensités dérivées : I = I₁ + I₂.',
                  `Additionne ${fmt(I1)} + ${fmt(I2)}.`
                ],
                sol: `I = ${fmt(I1)} + ${fmt(I2)} = ${fmt(Itot)} A.`
              }
            ]
          };
        }
      },

      /* ==================== PHYSIQUE · NIVEAU 3 (TRONC COMMUN) ==================== */
      {
        id: 'ptc1', dept: 'physique', level: 3, place: 'parc', dest: 'stade', icon: '🌀',
        title: 'Équilibre et loi de Hooke', topic: 'Physique Tronc Commun · Forces & ressort (T = k·Δl)',
        intro: 'Des amortisseurs à ressort sont testés au Stade : apporte les mesures depuis le Parc central !',
        gen() {
          const gVal = 10;
          const m = pick([0.4, 0.5, 0.6, 0.8, 1.0, 1.2, 1.5]); // kg
          const P = Math.round(m * gVal * 10) / 10; // N
          const k = pick([20, 25, 40, 50, 80, 100]); // N/m
          const dlM = Math.round((P / k) * 1000) / 1000;
          const dlCm = Math.round(dlM * 1000) / 10;
          const l0 = pick([15, 20, 25]);
          const lFin = Math.round((l0 + dlCm) * 10) / 10;
          return {
            story: `On suspend un solide de masse m = ${fmt(m)} kg à un ressort vertical de raideur k = ${k} N/m et de longueur à vide l₀ = ${l0} cm. À l’équilibre, T = P (on prend g = 10 N/kg).`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              const cx = w * 0.36;
              g.fillStyle = '#5a6488'; g.fillRect(cx - 46, 20, 92, 10);
              // Zigzag ressort
              g.strokeStyle = '#1a2140'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, 30);
              for (let i = 0; i < 7; i++) g.lineTo(cx + (i % 2 ? -14 : 14), 42 + i * 12);
              g.lineTo(cx, 126); g.stroke();
              // Masse
              g.fillStyle = '#ff8a3d'; g.strokeStyle = '#1a2140'; g.lineWidth = 2;
              rrect(g, cx - 26, 126, 52, 42, 6); g.fill(); g.stroke();
              label(g, `${fmt(m)} kg`, cx, 147, '#fff', 'center', 13);
              // Vecteurs T et P
              arrowLine(g, cx + 44, 126, cx + 44, 80, '#0f8f7a'); label(g, 'T→', cx + 62, 102, '#0f8f7a');
              arrowLine(g, cx + 44, 168, cx + 44, 214, '#d23b30'); label(g, 'P→', cx + 62, 192, '#d23b30');
              pillText(g, `k = ${k} N/m · l₀ = ${l0} cm`, w * 0.74, 86, '#1a2140');
              pillText(g, 'T = k × Δl = P', w * 0.74, 132, '#1c7ed6');
            },
            steps: [
              {
                q: `Quelle est l’intensité de la tension T du ressort à l’équilibre (en N) ?`,
                fields: [F('T =', P, 'N')],
                hint: [
                  'Le solide est en équilibre sous deux forces (P→ et T→) : donc T = P = m × g.',
                  `Calcule ${fmt(m)} × 10.`
                ],
                sol: `T = P = ${fmt(m)} × 10 = ${fmt(P)} N.`
              },
              {
                q: `Calcule l’allongement Δl du ressort, en centimètres (cm).`,
                fields: [F('Δl =', dlCm, 'cm', 0.12)],
                hint: [
                  'Loi de Hooke : T = k × Δl, donc Δl (en m) = T ÷ k.',
                  `Δl = ${fmt(P)} ÷ ${k} = ${fmt(dlM, 3)} m.`,
                  'Multiplie par 100 pour convertir en cm.'
                ],
                sol: `Δl = ${fmt(P)} ÷ ${k} = ${fmt(dlM, 3)} m = ${fmt(dlCm, 1)} cm.`
              },
              {
                q: `Quelle est la longueur finale l du ressort (l₀ = ${l0} cm) ?`,
                fields: [F('l =', lFin, 'cm', 0.12)],
                hint: [`l = l₀ + Δl = ${l0} + ${fmt(dlCm, 1)}.`],
                sol: `l = ${l0} + ${fmt(dlCm, 1)} = ${fmt(lFin, 1)} cm.`
              }
            ]
          };
        }
      },
      {
        id: 'ptc2', dept: 'physique', level: 3, place: 'jardin', dest: 'lac', icon: '💨',
        title: 'Pression et loi de Boyle-Mariotte', topic: 'Physique Tronc Commun · Gaz & pression (P₁V₁ = P₂V₂)',
        intro: 'Les plongeurs du Lac vérifient leurs bouteilles d’air comprimé : pars du Jardin des Oliviers !',
        gen() {
          const P1 = pick([1000, 1200, 1500, 2000]); // hPa
          const V1 = pick([40, 50, 60, 80, 100]); // mL
          const mult = pick([2, 4, 5]);
          const V2 = V1 / mult;
          const P2 = P1 * mult;
          const Fforce = pick([400, 500, 600, 800, 1000]); // N
          const S = pick([0.02, 0.04, 0.05, 0.1]); // m²
          const Ppa = Math.round(Fforce / S);
          return {
            story: `Une seringue fermée contient un gaz de volume V₁ = ${V1} mL à la pression P₁ = ${fmt(P1)} hPa. À température constante, on pousse le piston jusqu’au volume V₂ = ${fmt(V2)} mL.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              g.fillStyle = '#e8f4ff'; g.strokeStyle = '#1a2140'; g.lineWidth = 2.5;
              rrect(g, 54, 72, 180, 64, 8); g.fill(); g.stroke();
              g.fillStyle = '#5a6488'; g.fillRect(190, 74, 18, 60);
              g.fillRect(208, 98, 52, 12);
              arrowLine(g, 290, 104, 262, 104, '#d23b30');
              label(g, `V₁ = ${V1} mL`, 120, 96, '#1a2140', 'center', 13);
              label(g, `P₁ = ${fmt(P1)} hPa`, 120, 118, '#1c7ed6', 'center', 12);
              pillText(g, 'P₁ × V₁ = P₂ × V₂', w * 0.72, 74, '#0f8f7a');
              pillText(g, 'P = F ÷ S  (en Pa)', w * 0.72, 136, '#1a2140');
            },
            steps: [
              {
                q: `Quelle est la nouvelle pression P₂ du gaz (en hPa) lorsque le volume passe à ${fmt(V2)} mL ?`,
                fields: [F('P₂ =', P2, 'hPa')],
                hint: [
                  'Loi de Boyle-Mariotte (à T constante) : P₁ × V₁ = P₂ × V₂.',
                  `Donc P₂ = (P₁ × V₁) ÷ V₂ = (${P1} × ${V1}) ÷ ${fmt(V2)}.`
                ],
                sol: `P₂ = (${P1} × ${V1}) ÷ ${fmt(V2)} = ${fmt(P2)} hPa (le volume est divisé par ${mult}, donc la pression est multipliée par ${mult}).`
              },
              {
                q: `Une force pressante F = ${Fforce} N s’exerce perpendiculairement sur une surface S = ${fmt(S)} m². Calcule la pression P en pascals (Pa).`,
                fields: [F('P =', Ppa, 'Pa')],
                hint: [
                  'Utilise P = F ÷ S (F en N, S en m², P en Pa).',
                  `Calcule ${Fforce} ÷ ${fmt(S)}.`
                ],
                sol: `P = ${Fforce} ÷ ${fmt(S)} = ${fmt(Ppa)} Pa.`
              }
            ]
          };
        }
      },

      /* ==================== PHYSIQUE · NIVEAU 4 (1re BAC) ==================== */
      {
        id: 'p1b1', dept: 'physique', level: 4, place: 'parking', dest: 'tour', icon: '🎢',
        title: 'Travail du poids et énergie mécanique', topic: 'Physique 1re Bac · Conservation de Em',
        intro: 'Test de glisse sans frottement au Parking : apporte les calculs d’énergie mécanique à la Tour !',
        gen() {
          const gVal = 10;
          const m = pick([2, 3, 4, 5, 8, 10]);
          const h = pick([5, 20, 45]); // 2*10*h = 100, 400, 900 -> v = 10, 20, 30 m/s exacts!
          const Epp = m * gVal * h;
          const v = Math.round(Math.sqrt(2 * gVal * h));
          const Fp = pick([20, 30, 40, 50]), d = pick([6, 8, 10, 12]);
          const WF = Fp * d;
          return {
            story: `Un chariot de masse m = ${m} kg est lâché sans vitesse initiale depuis une hauteur h = ${h} m sur une piste sans frottement (g = 10 N/kg).`,
            fig: (g, w, h2) => {
              figBase(g, w, h2);
              g.strokeStyle = '#1a2140'; g.lineWidth = 3;
              g.beginPath(); g.moveTo(64, 48); g.quadraticCurveTo(130, 178, w - 56, 178); g.stroke();
              g.fillStyle = '#ff6b35'; g.beginPath(); g.arc(64, 42, 9, 0, TAU); g.fill();
              g.fillStyle = '#19c3a6'; g.beginPath(); g.arc(w - 80, 172, 9, 0, TAU); g.fill();
              arrowLine(g, 42, 48, 42, 178, '#2f7cf6');
              label(g, `h = ${h} m`, 42, 30, '#2f7cf6', 'center', 13);
              pillText(g, `Départ : v = 0 · Em = Epp`, w * 0.56, 56, '#d23b30');
              pillText(g, `Arrivée : z = 0 · Em = Ec`, w * 0.62, 134, '#0f8f7a');
            },
            steps: [
              {
                q: `Calcule l’énergie potentielle de pesanteur Epp (et le travail du poids W(P→)) lors de la descente de h = ${h} m (en J).`,
                fields: [F('Epp =', Epp, 'J')],
                hint: [
                  'Epp = m × g × h (en joules).',
                  `Calcule ${m} × 10 × ${h}.`
                ],
                sol: `Epp = W(P→) = ${m} × 10 × ${h} = ${fmt(Epp)} J.`
              },
              {
                q: `Sans frottement, l’énergie mécanique se conserve (Ec = Epp en bas). Quelle est la vitesse v du chariot au bas de la piste ?`,
                fields: [F('v =', v, 'm/s')],
                hint: [
                  '½ m v² = m g h, donc v² = 2 × g × h.',
                  `v² = 2 × 10 × ${h} = ${2 * gVal * h}. Prends la racine carrée.`
                ],
                sol: `v = √(2 × 10 × ${h}) = √${2 * gVal * h} = ${v} m/s.`
              },
              {
                q: `Sur la portion horizontale, une force constante motrice F = ${Fp} N agit dans le sens du mouvement sur d = ${d} m. Calcule son travail W(F→).`,
                fields: [F('W =', WF, 'J')],
                hint: [`W(F→) = F × d × cos(0°) = ${Fp} × ${d}.`],
                sol: `W(F→) = ${Fp} × ${d} = ${WF} J.`
              }
            ]
          };
        }
      },

      /* ==================== PHYSIQUE · NIVEAU 5 (2e BAC) ==================== */
      {
        id: 'p2b1', dept: 'physique', level: 5, place: 'centrale', dest: 'trafic', icon: '⚡',
        title: 'Dipôle RC et constante de temps τ', topic: 'Physique 2e Bac · Charge d’un condensateur',
        intro: 'Les feux intelligents du Bureau du trafic utilisent des condensateurs : pars de la Centrale solaire !',
        gen() {
          const Rk = pick([1, 2, 4, 5, 10]); // kΩ
          const Cuf = pick([100, 200, 250, 500, 1000]); // µF
          const tau = Math.round(Rk * 1e3 * Cuf * 1e-6 * 1000) / 1000; // s
          const t5 = Math.round(5 * tau * 100) / 100;
          const E = pick([6, 10, 12, 20]); // V
          const EeMj = Math.round(0.5 * Cuf * 1e-6 * E * E * 1000 * 100) / 100; // mJ
          const o = { xmin: 0, xmax: 6 * tau, ymin: 0, ymax: E * 1.15, xs: tau, ys: Math.max(2, Math.round(E / 4)), xl: 't (s)', yl: 'uC (V)' };
          return {
            story: `On charge un condensateur de capacité C = ${Cuf} µF à travers un conducteur ohmique R = ${Rk} kΩ sous un générateur idéal E = ${E} V.`,
            fig: (g, w, h) => {
              const T = curvePlot(g, w, h, o, t => E * (1 - Math.exp(-t / tau)), '#2f7cf6');
              // Asymptote E
              g.strokeStyle = '#aab3d1'; g.lineWidth = 1.5; g.setLineDash([6, 4]);
              g.beginPath(); g.moveTo(T.X(0), T.Y(E)); g.lineTo(T.X(o.xmax), T.Y(E)); g.stroke();
              // Tangente à l'origine coupant E en t = tau
              g.strokeStyle = '#e8590c'; g.beginPath(); g.moveTo(T.X(0), T.Y(0)); g.lineTo(T.X(tau), T.Y(E)); g.stroke(); g.setLineDash([]);
              pillText(g, `E = ${E} V`, T.X(o.xmax * 0.8), T.Y(E) - 12, '#5a6488');
              pillText(g, 'τ = R·C', T.X(tau) + 28, T.Y(E * 0.5), '#e8590c');
            },
            steps: [
              {
                q: `Calcule la constante de temps τ = R × C du dipôle RC (en secondes).`,
                fields: [F('τ =', tau, 's', 0.015)],
                hint: [
                  `Convertis : R = ${Rk} × 10³ Ω et C = ${Cuf} × 10⁻⁶ F.`,
                  `τ = ${Rk} × ${Cuf} × 10⁻³ s.`
                ],
                sol: `τ = (${Rk} × 10³) × (${Cuf} × 10⁻⁶) = ${fmt(tau)} s.`
              },
              {
                q: `On estime que le condensateur est totalement chargé au bout de Δt ≈ 5 τ. Quelle est cette durée ?`,
                fields: [F('5τ =', t5, 's', 0.05)],
                hint: [`Multiplie τ par 5 : 5 × ${fmt(tau)}.`],
                sol: `5τ = 5 × ${fmt(tau)} = ${fmt(t5)} s.`
              },
              {
                q: `En régime permanent (u_C = ${E} V), quelle énergie électrique E_e = ½ C E² est stockée (en millijoules, mJ) ?`,
                fields: [F('E_e =', EeMj, 'mJ', 0.1)],
                hint: [
                  `E_e (en J) = 0,5 × (${Cuf} × 10⁻⁶) × ${E}².`,
                  'Multiplie par 1 000 pour obtenir des millijoules (mJ) : 0,5 × C(µF) × E² ÷ 1 000.'
                ],
                sol: `E_e = 0,5 × ${Cuf} × 10⁻⁶ × ${E * E} J = ${fmt(EeMj)} mJ.`
              }
            ]
          };
        }
      },
      {
        id: 'p2b2', dept: 'physique', level: 5, place: 'musee', dest: 'college', icon: '☢️',
        title: 'Décroissance radioactive', topic: 'Physique 2e Bac · Demi-vie t₁/₂ & datation',
        intro: 'Le Musée des sciences date un fossile par radioactivité : apporte les résultats au Collège !',
        gen() {
          const tHalf = pick([4, 6, 8, 10, 12]); // h ou jours
          const N0 = pick([160, 240, 320, 400, 640]); // × 10⁶ noyaux
          const k = pick([2, 3, 4]);
          const t = k * tHalf;
          const Nt = N0 / Math.pow(2, k);
          const lambda = Math.round((0.693 / tHalf) * 1000) / 1000;
          const o = { xmin: 0, xmax: 4 * tHalf, ymin: 0, ymax: N0 * 1.1, xs: tHalf, ys: Math.round(N0 / 4), xl: 't (h)', yl: 'N(t)' };
          return {
            story: `Un échantillon radioactif contient initialement N₀ = ${N0} millions de noyaux. Sa demi-vie vaut t₁/₂ = ${tHalf} h (on rappelle ln(2) ≈ 0,693).`,
            fig: (g, w, h) => {
              const T = curvePlot(g, w, h, o, x => N0 * Math.pow(0.5, x / tHalf), '#ff6b35');
              g.setLineDash([5, 4]); g.strokeStyle = '#5a6488'; g.lineWidth = 1.4;
              g.beginPath(); g.moveTo(T.X(0), T.Y(N0 / 2)); g.lineTo(T.X(tHalf), T.Y(N0 / 2)); g.lineTo(T.X(tHalf), T.Y(0)); g.stroke(); g.setLineDash([]);
              pillText(g, `t₁/₂ = ${tHalf} h`, T.X(tHalf) + 42, T.Y(N0 / 2) - 10, '#d23b30');
            },
            steps: [
              {
                q: `Combien reste-t-il de noyaux (en millions) après t = ${t} h (soit ${k} demi-vies) ?`,
                fields: [F('N(t) =', Nt, 'millions')],
                hint: [
                  `À chaque demi-vie t₁/₂ = ${tHalf} h, le nombre de noyaux est divisé par 2.`,
                  `Après ${k} demi-vies : N = N₀ ÷ 2^${k} = ${N0} ÷ ${Math.pow(2, k)}.`
                ],
                sol: `N(${t} h) = ${N0} ÷ ${Math.pow(2, k)} = ${fmt(Nt)} millions de noyaux.`
              },
              {
                q: `Quelle quantité de noyaux (en millions) s’est désintégrée pendant ces ${t} h ?`,
                fields: [F('N_dés =', N0 - Nt, 'millions')],
                hint: [`Noyaux désintégrés = N₀ − N(t) = ${N0} − ${fmt(Nt)}.`],
                sol: `${N0} − ${fmt(Nt)} = ${fmt(N0 - Nt)} millions de noyaux désintégrés.`
              },
              {
                q: `Calcule la constante radioactive λ = ln(2) ÷ t₁/₂ (en h⁻¹, arrondie au millième).`,
                fields: [F('λ ≈', lambda, 'h⁻¹', 0.004)],
                hint: [`Calcule 0,693 ÷ ${tHalf} et arrondis à 3 décimales.`],
                sol: `λ = 0,693 ÷ ${tHalf} ≈ ${fmt(lambda, 3)} h⁻¹.`
              }
            ]
          };
        }
      },
      {
        id: 'p2b3', dept: 'physique', level: 5, place: 'tour', dest: 'stade', icon: '🌊',
        title: 'Lois de Newton et ondes', topic: 'Physique 2e Bac · Dynamique (ΣF = ma) & ondes',
        intro: 'Défi Physique 2e Bac ! Pars de la Tour de la radio et rejoins le Stade pour les mesures dynamiques.',
        gen() {
          const m = pick([400, 500, 800, 1000]); // kg
          const a = pick([2, 3, 4, 5]); // m/s²
          const Fnet = m * a;
          const t = pick([4, 6, 8, 10]); // s
          const v = a * t;
          const d = 0.5 * a * t * t;
          const vOnde = pick([340, 1500, 600]); // m/s
          const freq = pick([100, 200, 500]); // Hz
          const lam = Math.round((vOnde / freq) * 100) / 100;
          return {
            story: `Un véhicule d’essai de masse m = ${fmt(m)} kg démarre du repos (v₀ = 0) sous l’action d’une force résultante constante F = ${fmt(Fnet)} N.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              // Onde sinusoïdale en haut
              g.strokeStyle = '#1c7ed6'; g.lineWidth = 2.5; g.beginPath();
              for (let x = 36; x <= w - 36; x += 2) {
                const y = 66 + Math.sin(((x - 36) / 90) * TAU) * 24;
                x === 36 ? g.moveTo(x, y) : g.lineTo(x, y);
              }
              g.stroke();
              arrowLine(g, 36 + 22.5, 34, 36 + 112.5, 34, '#d23b30');
              label(g, 'λ = v / f', 36 + 67.5, 20, '#d23b30', 'center', 13);
              // Dynamique en bas
              g.fillStyle = '#f5f7fc'; g.strokeStyle = '#cfd5e6'; g.lineWidth = 1.5;
              rrect(g, 36, 114, w - 72, 92, 12); g.fill(); g.stroke();
              label(g, `2ᵉ loi de Newton : ΣF→ = m · a→`, w / 2, 142, '#1a2140', 'center', 14);
              pillText(g, `m = ${fmt(m)} kg · F = ${fmt(Fnet)} N`, w / 2, 178, '#0f8f7a');
            },
            steps: [
              {
                q: `D’après la 2ᵉ loi de Newton, quelle est l’accélération a du véhicule (en m/s²) ?`,
                fields: [F('a =', a, 'm/s²')],
                hint: [
                  'ΣF = m × a, donc a = F ÷ m.',
                  `Calcule ${Fnet} ÷ ${m}.`
                ],
                sol: `a = ${Fnet} ÷ ${m} = ${a} m/s².`
              },
              {
                q: `Après t = ${t} s de mouvement uniformément accéléré (v₀ = 0), calcule sa vitesse v et la distance parcourue d.`,
                fields: [F('v =', v, 'm/s'), F('d =', d, 'm')],
                hint: [
                  `v = a × t = ${a} × ${t}.`,
                  `d = ½ × a × t² = 0,5 × ${a} × ${t}².`
                ],
                sol: `v = ${v} m/s et d = 0,5 × ${a} × ${t * t} = ${d} m.`
              },
              {
                q: `Ondes : une onde périodique de fréquence f = ${freq} Hz se propage à v = ${vOnde} m/s. Quelle est sa longueur d’onde λ (en m) ?`,
                fields: [F('λ =', lam, 'm', 0.02)],
                hint: [
                  'Utilise la relation λ = v ÷ f.',
                  `Calcule ${vOnde} ÷ ${freq}.`
                ],
                sol: `λ = ${vOnde} ÷ ${freq} = ${fmt(lam)} m.`
              }
            ]
          };
        }
      },

      /* ==================== CHIMIE · NIVEAU 1 (2e AC) ==================== */
      {
        id: 'c2a1', dept: 'chimie', level: 1, place: 'parc', dest: 'musee', icon: '🌬️',
        title: 'L’air et ses constituants', topic: 'Chimie 2e AC · Composition et masse de l’air',
        intro: 'Le Parc central mesure la qualité de l’air : apporte les relevés au Musée des sciences !',
        gen() {
          const V = pick([20, 40, 50, 60, 80, 100]); // m³ ou L
          const VO2 = Math.round(V * 0.21 * 10) / 10;
          const VN2 = Math.round(V * 0.78 * 10) / 10;
          const Vlit = pick([5, 10, 15, 20, 25]); // L
          const mAir = Math.round(Vlit * 1.3 * 10) / 10; // 1 L d'air ≈ 1,3 g
          return {
            story: `L’air est un mélange gazeux composé environ de 78 % de diazote (N₂), 21 % de dioxygène (O₂) et 1 % d’autres gaz. Dans les conditions normales, 1 L d’air pèse environ 1,3 g.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              // Camembert composition de l'air
              const cx = w * 0.32, cy = h / 2, r = 68;
              const aN2 = 0.78 * TAU, aO2 = 0.21 * TAU;
              g.fillStyle = '#4aa8ff'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, 0, aN2); g.closePath(); g.fill();
              g.fillStyle = '#19c3a6'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, aN2, aN2 + aO2); g.closePath(); g.fill();
              g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, aN2 + aO2, TAU); g.closePath(); g.fill();
              g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
              label(g, '78 % N₂', w * 0.72, 68, '#1c7ed6', 'center', 15);
              label(g, '21 % O₂', w * 0.72, 106, '#0f8f7a', 'center', 15);
              label(g, '1 % autres gaz', w * 0.72, 140, '#c98a00', 'center', 13);
              pillText(g, '1 L d’air ≈ 1,3 g', w * 0.72, 182, '#1a2140');
            },
            steps: [
              {
                q: `Dans une salle contenant ${V} m³ d’air, quel volume de dioxygène (O₂) y a-t-il (21 %) ?`,
                fields: [F('V(O₂) =', VO2, 'm³', 0.1)],
                hint: [
                  'Prends 21 % du volume total : V(O₂) = V × 21 ÷ 100.',
                  `Calcule ${V} × 0,21.`
                ],
                sol: `V(O₂) = ${V} × 0,21 = ${fmt(VO2, 1)} m³ (et V(N₂) = ${fmt(VN2, 1)} m³).`
              },
              {
                q: `Quelle est la masse de ${Vlit} litres d’air (sachant que 1 L d’air pèse 1,3 g) ?`,
                fields: [F('m =', mAir, 'g', 0.1)],
                hint: [`Multiplie le volume par 1,3 g/L : ${Vlit} × 1,3.`],
                sol: `m = ${Vlit} × 1,3 = ${fmt(mAir, 1)} g.`
              }
            ]
          };
        }
      },

      /* ==================== CHIMIE · NIVEAU 4 (1re BAC) ==================== */
      {
        id: 'c1b1', dept: 'chimie', level: 4, place: 'lac', dest: 'centrale', icon: '⚡',
        title: 'Conductance et conductivité', topic: 'Chimie 1re Bac · Solutions électrolytiques (G, σ)',
        intro: 'On contrôle la salinité de l’eau du Lac par conductimétrie : rejoins la Centrale solaire !',
        gen() {
          const U = pick([2, 4, 5, 6, 8]); // V
          const ImA = pick([10, 20, 25, 40, 50]); // mA
          const GmS = Math.round((ImA / U) * 100) / 100; // mS
          // σ = (λ_Na + λ_Cl) * C ; λ_Na = 5.0 mS·m²/mol, λ_Cl = 7.6 mS·m²/mol -> somme = 12.6
          const CmolL = pick([0.01, 0.02, 0.05, 0.1]); // mol/L -> C_m3 = CmolL * 1000 mol/m³
          const Cm3 = Math.round(CmolL * 1000);
          const sigmaMs = Math.round(12.6 * Cm3 * 10) / 10; // mS/m
          const sigmaS = Math.round((sigmaMs / 1000) * 1000) / 1000; // S/m
          return {
            story: `Une cellule conductimétrique plongée dans une solution de NaCl (Na⁺ + Cl⁻) mesure I = ${ImA} mA sous U = ${U} V. On donne : λ(Na⁺) = 5,0 mS·m²/mol et λ(Cl⁻) = 7,6 mS·m²/mol.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              g.fillStyle = '#d7f7ee'; g.fillRect(46, 86, 136, 100);
              g.strokeStyle = '#1a2140'; g.lineWidth = 2.5; g.strokeRect(46, 56, 136, 130);
              // Deux plaques conductimétriques
              g.fillStyle = '#5a6488'; g.fillRect(86, 68, 8, 92); g.fillRect(134, 68, 8, 92);
              label(g, 'Cellule', 114, 42, '#1a2140', 'center', 13);
              pillText(g, 'G = I ÷ U  (en S)', w * 0.68, 72, '#1c7ed6');
              pillText(g, 'σ = (λ_Na⁺ + λ_Cl⁻) · C', w * 0.68, 122, '#0f8f7a');
              label(g, 'Attention : C en mol/m³ (1 mol/L = 1000 mol/m³)', w * 0.68, 168, '#d23b30', 'center', 11.5);
            },
            steps: [
              {
                q: `Calcule la conductance G de la portion de solution, en millisiemens (mS).`,
                fields: [F('G =', GmS, 'mS', 0.05)],
                hint: [
                  'G = I ÷ U. Avec I en mA et U en V, on obtient directement G en mS !',
                  `Calcule ${ImA} ÷ ${U}.`
                ],
                sol: `G = ${ImA} mA ÷ ${U} V = ${fmt(GmS)} mS.`
              },
              {
                q: `Une solution de NaCl a pour concentration C = ${fmt(CmolL)} mol/L. Exprime cette concentration en mol/m³.`,
                fields: [F('C =', Cm3, 'mol/m³')],
                hint: [
                  '1 m³ = 1 000 L, donc on multiplie la concentration en mol/L par 1 000.',
                  `Calcule ${fmt(CmolL)} × 1 000.`
                ],
                sol: `C = ${fmt(CmolL)} × 1 000 = ${Cm3} mol/m³.`
              },
              {
                q: `Calcule la conductivité σ de cette solution en S/m (arrondie au millième).`,
                fields: [F('σ =', sigmaS, 'S/m', 0.01)],
                hint: [
                  'λ(Na⁺) + λ(Cl⁻) = 5,0 + 7,6 = 12,6 mS·m²/mol.',
                  `σ = 12,6 × ${Cm3} = ${fmt(sigmaMs)} mS/m.`,
                  'Divise par 1 000 pour convertir en S/m.'
                ],
                sol: `σ = 12,6 × ${Cm3} = ${fmt(sigmaMs)} mS/m = ${fmt(sigmaS, 3)} S/m.`
              }
            ]
          };
        }
      },
      {
        id: 'c1b2', dept: 'chimie', level: 4, place: 'college', dest: 'bib', icon: '🧫',
        title: 'Titrage acido-basique direct', topic: 'Chimie 1re Bac · Équivalence (C_A V_A = C_B V_BE)',
        intro: 'Les chimistes du Collège dosent un vinaigre par titrage : apporte le protocole à la Bibliothèque !',
        gen() {
          const VA = pick([10, 20, 25]); // mL
          const CB = pick([0.1, 0.2, 0.25]); // mol/L
          const VBE = pick([12, 15, 16, 18, 20, 24]); // mL
          const CA = Math.round(((CB * VBE) / VA) * 1000) / 1000;
          const nEq = Math.round(CB * VBE * 10) / 10; // mmol (car mL * mol/L = mmol)
          return {
            story: `On titre un volume V_A = ${VA} mL d’acide chlorhydrique de concentration inconnue C_A par une solution de soude (Na⁺ + HO⁻) de concentration C_B = ${fmt(CB)} mol/L. L’équivalence est atteinte pour V_BE = ${VBE} mL.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              // Burette graduée
              g.fillStyle = '#cdeaff'; g.fillRect(102, 32, 16, 68);
              g.strokeStyle = '#1a2140'; g.lineWidth = 2; g.strokeRect(102, 24, 16, 86);
              g.beginPath(); g.moveTo(110, 110); g.lineTo(110, 126); g.stroke();
              // Bécher dessous
              g.fillStyle = '#ffe2e8'; g.fillRect(78, 150, 64, 42);
              g.strokeRect(76, 130, 68, 64);
              label(g, `Soude C_B=${fmt(CB)}`, 196, 56, '#1c7ed6', 'left', 13);
              label(g, `V_BE = ${VBE} mL`, 196, 82, '#0f8f7a', 'left', 13);
              label(g, `Acide V_A = ${VA} mL`, 196, 158, '#d23b30', 'left', 13);
              pillText(g, 'À l’équivalence : C_A·V_A = C_B·V_BE', w * 0.66, 198, '#1a2140');
            },
            steps: [
              {
                q: `Quelle quantité de matière d’ions HO⁻ (en millimoles, mmol) a été versée à l’équivalence ?`,
                fields: [F('n =', nEq, 'mmol', 0.06)],
                hint: [
                  'n(HO⁻) = C_B × V_BE. Avec C_B en mol/L et V_BE en mL, on obtient directement des mmol !',
                  `Calcule ${fmt(CB)} × ${VBE}.`
                ],
                sol: `n_E = ${fmt(CB)} × ${VBE} = ${fmt(nEq)} mmol.`
              },
              {
                q: `Calcule la concentration molaire C_A de l’acide (en mol/L, au millième).`,
                fields: [F('C_A =', CA, 'mol/L', 0.006)],
                hint: [
                  'À l’équivalence : C_A × V_A = C_B × V_BE, donc C_A = (C_B × V_BE) ÷ V_A.',
                  `Calcule (${fmt(CB)} × ${VBE}) ÷ ${VA}.`
                ],
                sol: `C_A = (${fmt(CB)} × ${VBE}) ÷ ${VA} = ${fmt(CA, 3)} mol/L.`
              }
            ]
          };
        }
      },

      /* ==================== CHIMIE · NIVEAU 5 (2e BAC) ==================== */
      {
        id: 'c2b1', dept: 'chimie', level: 5, place: 'atelier', dest: 'musee', icon: '⏱️',
        title: 'Cinétique et vitesse volumique', topic: 'Chimie 2e Bac · Suivi temporel & t₁/₂',
        intro: 'On suit l’évolution temporelle d’une réaction rapide : pars de l’Atelier vers le Musée des sciences !',
        gen() {
          const xmax = pick([4, 6, 8, 10, 12]); // mmol
          const xHalf = xmax / 2;
          const tHalf = pick([2, 3, 4, 5]); // min
          const Vml = pick([100, 200, 250, 500]); // mL
          const VL = Vml / 1000;
          const dx = pick([1.2, 1.5, 2.0, 2.4, 3.0]); // mmol sur dt
          const dt = pick([2, 3, 4]); // min
          const vVol = Math.round((dx / (VL * dt)) * 100) / 100; // mmol·L⁻¹·min⁻¹
          const o = { xmin: 0, xmax: tHalf * 5, ymin: 0, ymax: xmax * 1.15, xs: tHalf, ys: Math.max(1, xmax / 4), xl: 't (min)', yl: 'x (mmol)' };
          return {
            story: `Une réaction se déroule dans un volume V = ${Vml} mL. Son avancement maximal est x_max = ${xmax} mmol et sa courbe x(t) atteint la moitié de x_max à t = ${tHalf} min.`,
            fig: (g, w, h) => {
              const T = curvePlot(g, w, h, o, t => xmax * (1 - Math.exp((-Math.LN2 * t) / tHalf)), '#19c3a6');
              g.setLineDash([5, 4]); g.strokeStyle = '#5a6488'; g.lineWidth = 1.4;
              g.beginPath(); g.moveTo(T.X(0), T.Y(xmax)); g.lineTo(T.X(o.xmax), T.Y(xmax)); g.stroke();
              g.strokeStyle = '#e8590c';
              g.beginPath(); g.moveTo(T.X(0), T.Y(xHalf)); g.lineTo(T.X(tHalf), T.Y(xHalf)); g.lineTo(T.X(tHalf), T.Y(0)); g.stroke(); g.setLineDash([]);
              pillText(g, `x_max = ${xmax}`, T.X(o.xmax * 0.78), T.Y(xmax) - 12, '#5a6488');
              pillText(g, `t₁/₂ = ${tHalf} min`, T.X(tHalf) + 46, T.Y(xHalf) - 10, '#e8590c');
            },
            steps: [
              {
                q: `Quelle est la valeur de l’avancement x(t₁/₂) au temps de demi-réaction ?`,
                fields: [F('x(t₁/₂) =', xHalf, 'mmol')],
                hint: [
                  'Par définition, à t = t₁/₂, l’avancement vaut la moitié de l’avancement final : x_max ÷ 2.',
                  `Calcule ${xmax} ÷ 2.`
                ],
                sol: `x(t₁/₂) = ${xmax} ÷ 2 = ${fmt(xHalf)} mmol (atteint à t₁/₂ = ${tHalf} min).`
              },
              {
                q: `À un instant donné, la tangente à la courbe indique une pente Δx / Δt = ${fmt(dx)} mmol en ${dt} min (soit ${fmt(dx / dt)} mmol/min). Calcule la vitesse volumique v = (1/V)·(dx/dt) en mmol·L⁻¹·min⁻¹.`,
                fields: [F('v =', vVol, 'mmol·L⁻¹·min⁻¹', 0.08)],
                hint: [
                  `Convertis V en litres : ${Vml} mL = ${fmt(VL)} L.`,
                  `Calcule v = (${fmt(dx)} ÷ ${dt}) ÷ ${fmt(VL)}.`
                ],
                sol: `v = (${fmt(dx)} ÷ ${dt}) ÷ ${fmt(VL)} = ${fmt(vVol)} mmol·L⁻¹·min⁻¹.`
              }
            ]
          };
        }
      },
      {
        id: 'c2b2', dept: 'chimie', level: 5, place: 'bib', dest: 'lac', icon: '📉',
        title: 'Équilibre acide-base et pK_A', topic: 'Chimie 2e Bac · Taux τ, pH et pK_A',
        intro: 'Analyse fine des acides faibles dans le Lac : pars de la Bibliothèque avec les tables de pK_A !',
        gen() {
          const ph = pick([2, 3, 4]);
          // [H3O+] = 10^-ph mol/L -> en mmol/L : 10^(3-ph)
          const h3oMmol = Math.pow(10, 3 - ph);
          const Cmmol = h3oMmol * pick([2, 4, 5, 10]); // concentration initiale en mmol/L
          const tauPct = Math.round((h3oMmol / Cmmol) * 100);
          const pKa = pick([3.8, 4.2, 4.8, 6.4, 9.2]);
          const phHalf = pKa; // à la demi-équivalence pH = pKa
          return {
            story: `On mesure le pH d’une solution d’acide faible HA de concentration C = ${Cmmol} mmol/L : on trouve pH = ${ph}. Par ailleurs, on étudie le couple acide-base de constante pK_A = ${fmt(pKa, 1)}.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              // Diagramme de prédominance
              const y = 78;
              arrowLine(g, 38, y, w - 38, y, '#1a2140');
              const mx = w / 2;
              g.strokeStyle = '#d23b30'; g.lineWidth = 3;
              g.beginPath(); g.moveTo(mx, y - 16); g.lineTo(mx, y + 16); g.stroke();
              pillText(g, `pH = pK_A = ${fmt(pKa, 1)}`, mx, y - 34, '#d23b30');
              label(g, 'HA prédomine', w * 0.26, y + 26, '#e8590c', 'center', 13);
              label(g, 'A⁻ prédomine', w * 0.74, y + 26, '#1c7ed6', 'center', 13);
              pillText(g, `[H₃O⁺] = 10^(−pH)  ·  τ = [H₃O⁺] ÷ C`, w / 2, 166, '#0f8f7a');
            },
            steps: [
              {
                q: `Sachant que pH = ${ph}, calcule la concentration [H₃O⁺] en millimoles par litre (mmol/L).`,
                fields: [F('[H₃O⁺] =', h3oMmol, 'mmol/L')],
                hint: [
                  `[H₃O⁺] = 10⁻ᵖᴴ mol/L = 10⁻${ph} mol/L.`,
                  `Multiplie par 1 000 (= 10³) pour passer en mmol/L : 10^(3 − ${ph}).`
                ],
                sol: `[H₃O⁺] = 10⁻${ph} mol/L = ${h3oMmol} mmol/L.`
              },
              {
                q: `Calcule le taux d’avancement final τ = [H₃O⁺] ÷ C, exprimé en pourcentage (%).`,
                fields: [F('τ =', tauPct, '%')],
                hint: [
                  `τ = ${h3oMmol} ÷ ${Cmmol} = ${fmt(h3oMmol / Cmmol)}.`,
                  'Multiplie par 100 pour l’exprimer en %.'
                ],
                sol: `τ = (${h3oMmol} ÷ ${Cmmol}) × 100 = ${tauPct} % (< 100 % : la transformation est limitée).`
              },
              {
                q: `Lors du titrage de cet acide faible par la soude, quelle est la valeur du pH à la demi-équivalence (V_B = V_BE ÷ 2) ?`,
                fields: [F('pH =', phHalf)],
                hint: [
                  'À la demi-équivalence, [HA] = [A⁻] : d’après pH = pK_A + log([A⁻]/[HA]), on a pH = pK_A.'
                ],
                sol: `À la demi-équivalence, pH = pK_A = ${fmt(pKa, 1)}.`
              }
            ]
          };
        }
      },
      {
        id: 'c2b3', dept: 'chimie', level: 5, place: 'centrale', dest: 'stade', icon: '🔋',
        title: 'Piles électrochimiques (Q = I·Δt)', topic: 'Chimie 2e Bac · Piles & quantité d’électricité',
        intro: 'Défi Chimie 2e Bac ! Pars de la Centrale solaire jusqu’au Stade pour calculer la capacité d’une pile Daniell.',
        gen() {
          // Utilise F = 96 500 C/mol ; choisit I et dt pour des valeurs propres
          const nE = pick([0.02, 0.04, 0.05, 0.1, 0.2]); // mol d'électrons
          const Q = Math.round(nE * 96500); // C
          const I = pick([0.5, 1.0, 2.0]); // A -> dt = Q / I (en s)
          const dt = Math.round(Q / I);
          // Cu²⁺ + 2 e⁻ -> Cu (M(Cu) = 63,5 g/mol) -> n(Cu) = nE / 2
          const nCu = nE / 2;
          const mCu = Math.round(nCu * 63.5 * 100) / 100;
          return {
            story: `Une pile Daniell (Zn / Cu) débite un courant constant I = ${fmt(I)} A pendant Δt = ${fmt(dt)} s. On donne : F = 96 500 C/mol, M(Cu) = 63,5 g/mol et la demi-équation à la cathode : Cu²⁺ + 2 e⁻ → Cu.`,
            fig: (g, w, h) => {
              figBase(g, w, h);
              g.fillStyle = '#e8f4ff'; g.strokeStyle = '#1a2140'; g.lineWidth = 2;
              g.fillRect(44, 78, 96, 98); g.strokeRect(44, 78, 96, 98);
              g.fillStyle = '#b6e2ff'; g.fillRect(w - 140, 78, 96, 98); g.strokeRect(w - 140, 78, 96, 98);
              // Électrodes + pont salin
              g.fillStyle = '#8b95a5'; g.fillRect(82, 56, 16, 100);
              g.fillStyle = '#d47c4a'; g.fillRect(w - 102, 56, 16, 100);
              g.strokeStyle = '#ffd23f'; g.lineWidth = 8;
              g.beginPath(); g.moveTo(122, 118); g.lineTo(122, 62); g.lineTo(w - 122, 62); g.lineTo(w - 122, 118); g.stroke();
              label(g, 'Anode (−) Zn', 92, 192, '#1a2140', 'center', 12);
              label(g, 'Cathode (+) Cu', w - 92, 192, '#d47c4a', 'center', 12);
              pillText(g, 'Q = I·Δt = n(e⁻)·F', w / 2, 32, '#1c7ed6');
            },
            steps: [
              {
                q: `Calcule la quantité d’électricité Q débitée par la pile (en coulombs, C).`,
                fields: [F('Q =', Q, 'C', 2)],
                hint: [
                  'Q = I × Δt (I en ampères, Δt en secondes).',
                  `Calcule ${fmt(I)} × ${dt}.`
                ],
                sol: `Q = ${fmt(I)} × ${dt} = ${fmt(Q)} C.`
              },
              {
                q: `Quelle quantité de matière d’électrons n(e⁻) (en mol) a circulé ? (F = 96 500 C/mol)`,
                fields: [F('n(e⁻) =', nE, 'mol', 0.002)],
                hint: [
                  'Q = n(e⁻) × F, donc n(e⁻) = Q ÷ 96 500.',
                  `Calcule ${Q} ÷ 96 500.`
                ],
                sol: `n(e⁻) = ${Q} ÷ 96 500 = ${fmt(nE)} mol.`
              },
              {
                q: `Quelle masse m de cuivre (en g, au centième) s’est déposée sur la cathode ? (Cu²⁺ + 2 e⁻ → Cu, M(Cu) = 63,5 g/mol)`,
                fields: [F('m(Cu) =', mCu, 'g', 0.05)],
                hint: [
                  `D’après la demi-équation, il faut 2 mol d’électrons pour 1 mol de Cu : n(Cu) = n(e⁻) ÷ 2 = ${fmt(nCu)} mol.`,
                  `Calcule m(Cu) = ${fmt(nCu)} × 63,5.`
                ],
                sol: `n(Cu) = ${fmt(nCu)} mol, donc m(Cu) = ${fmt(nCu)} × 63,5 = ${fmt(mCu)} g.`
              }
            ]
          };
        }
      }
    ];

    return { EXTRA_MISSIONS };
  };
})();
