/* Cartes « Étape suivante » du Labo : le contenu et le rendu, en un seul endroit.
   Utilisé par build.js pour les pages générées, et par tools/next-steps-static.js
   pour les pages autonomes. Les adresses sont relatives à la racine du site. */
'use strict';

const CARDS = {
  'ville-maths/': { ico: 'city',
    fr: ['Ville des Maths 3D', 'Explore la ville en 3D et réussis les 54 missions, du palier 1 au grand défi.'],
    en: ['Maths City 3D', 'Explore the city in 3D and complete all 54 missions, from level 1 to the grand challenge.'] },
  'echecs/robot.html': { ico: 'pawn',
    fr: ['Jouer contre le robot', 'Cinq niveaux, du débutant à l’expert. Roque, prise en passant et promotion vérifiés.'],
    en: ['Play the robot', 'Five levels, from beginner to expert. Castling, en passant and promotion all work.'] },
  'echecs/marshall-1912.html': { ico: 'doc',
    fr: ['Levitsky – Marshall, 1912', 'La partie au sacrifice de dame 23…Dg3 !! expliqué coup par coup.'],
    en: ['Levitsky – Marshall, 1912', 'The game with the 23…Qg3!! queen sacrifice, explained move by move.'] },
  'echecs.html': { ico: 'pawn',
    fr: ['Atelier Échecs', 'Les parties analysées, les problèmes de mat et le répertoire d’ouvertures.'],
    en: ['Chess workshop', 'Annotated games, mate puzzles and the opening repertoire.'] },
  'sciences.html': { ico: 'atom',
    fr: ['Maths & Physique', 'Les fiches, les simulateurs et les expériences de l’atelier sciences.'],
    en: ['Maths & Physics', 'The sheets, simulators and experiments of the science workshop.'] },
  'sciences/lecons.html': { ico: 'doc',
    fr: ['Leçons interactives', 'Chaque fiche avec son résumé, son simulateur et son quiz corrigé.'],
    en: ['Interactive lessons', 'Every sheet with its summary, simulator and marked quiz.'] },
  'sciences/physique.html': { ico: 'atom',
    fr: ['Physique en s’amusant', 'Gravité, lumière et pendule : trois mini-expériences à manipuler.'],
    en: ['Physics for fun', 'Gravity, light and the pendulum: three mini-experiments to try.'] },
  'sciences/ville-intelligente.html': { ico: 'traffic',
    fr: ['Ville intelligente', 'Carrefour contre rond-point, freinage régénératif et voitures connectées.'],
    en: ['Smart city', 'Junction versus roundabout, regenerative braking and connected cars.'] },
  'sciences/embrayage.html': { ico: 'gear',
    fr: ['Comment marche un embrayage ?', 'La coupe isométrique interactive, pièce par pièce.'],
    en: ['How does a clutch work?', 'The interactive cutaway, part by part.'] },
  'sciences/etats-de-l-eau.html': { ico: 'droplet',
    fr: ['Les états de l’eau', 'Fusion, solidification, vaporisation : l’énigme de la boule de givre résolue.'],
    en: ['States of water', 'Melting, freezing, evaporation: the frost-ball riddle solved.'] },
  'sciences/mots-fleches/': { ico: 'grid',
    fr: ['Nombres fléchés', 'Trois niveaux de grilles à compléter, avec chrono, indices et étoiles.'],
    en: ['Number crosswords', 'Three levels of grids to fill, with timer, hints and stars.'] },
  'sciences/nouvelles-merveilles.html': { ico: 'atom',
    fr: ['Sept merveilles emboîtées', 'Sept boules à neige emboîtées, de ta main à la taille d’un proton, avec quatre défis.'],
    en: ['Seven nested wonders', 'Seven nested snow globes, from your hand to the size of a proton, with four challenges.'] },
  'enigmes.html': { ico: 'riddle',
    fr: ['Le coin des énigmes', 'Cinq classiques de la logique, trois indices chacun et une solution verrouillée.'],
    en: ['The riddle corner', 'Five logic classics, three hints each and a locked solution.'] },
  'art.html': { ico: 'pencil',
    fr: ['Art numérique', 'Le carnet de croquis et les dessins numériques, étape par étape.'],
    en: ['Digital art', 'The sketchbook and digital drawings, step by step.'] },
  'animations.html': { ico: 'play',
    fr: ['Animations', 'Des plans courts et verticaux, et les coulisses de leur fabrication.'],
    en: ['Animations', 'Short vertical shots and how they were made.'] },
  'gaming.html': { ico: 'gamepad',
    fr: ['Gaming & Vidéos', 'Les coulisses des tournages et les critiques de jeux.'],
    en: ['Gaming & videos', 'Behind the scenes and game reviews.'] },
  'rain-case/': { ico: 'film',
    fr: ['L’affaire de la pluie', 'La mini-série d’animation : épisodes, indices et personnages.'],
    en: ['The Rain Case', 'The animated mini-series: episodes, clues and characters.'] },
  'serie.html': { ico: 'film',
    fr: ['La série du Labo', 'Les épisodes dans l’ordre, avec leur mission et leur fiche de cours.'],
    en: ['The Le Labo series', 'The episodes in order, with their mission and lesson sheet.'] },
  'soft-skills/': { ico: 'bulb',
    fr: ['Compétences de vie', 'Six situations du quotidien : deux choix, la conséquence, une règle à garder.'],
    en: ['Life skills', 'Six everyday situations: two choices, the outcome, one rule to keep.'] },
  'finance/arnaque.html': { ico: 'shield',
    fr: ['Détecteur d’arnaque', 'Dix messages du quotidien : je fais confiance ou je refuse ?'],
    en: ['Scam detector', 'Ten everyday messages: do I trust it or refuse?'] },
  'finance/culture-financiere.html': { ico: 'coin',
    fr: ['Culture financière', 'Six épisodes courts : intérêts composés, inflation, budget.'],
    en: ['Financial culture', 'Six short episodes: compound interest, inflation, budgeting.'] }
};

/* Icônes dessinées, pas d'emoji : aucun carré vide selon la police du visiteur.
   Trait de 1,8, couleur du texte, 24×24. */
const ICONS = {
  city: '<path d="M3 20V11h5v9M8 20V6h5v14M13 20v-6h5v6"/><path d="M3 20h18"/>',
  pawn: '<circle cx="12" cy="7" r="3"/><path d="M9 11h6l-1.2 5H10.2z"/><path d="M8 20h8M10 16h4"/>',
  doc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  atom: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)"/>',
  traffic: '<rect x="8" y="2.5" width="8" height="19" rx="3"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="17" r="1.6"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/>',
  droplet: '<path d="M12 3c3.5 4.2 6 7.3 6 10a6 6 0 0 1-12 0c0-2.7 2.5-5.8 6-10z"/>',
  grid: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>',
  riddle: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.4a2.9 2.9 0 1 1 3.8 2.8c-.7.3-1.1 1-1.1 1.8v.5"/><circle cx="12" cy="17.4" r=".9" fill="currentColor" stroke="none"/>',
  pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
  gamepad: '<rect x="3" y="8" width="18" height="9" rx="4"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="18" cy="14" r=".9" fill="currentColor" stroke="none"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  bulb: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4.9 1 .9 1.7V18h5.2v-2.4c0-.7.3-1.3.9-1.7A6 6 0 0 0 12 3z"/>',
  shield: '<path d="M12 3l7 3v6c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M9 10.5h5M9 13.5h5M12 8v8"/>'
};

/* Quelles cartes au bas de quelle page. Une page absente de cette table n'en reçoit pas. */
const NEXT = {
  'echecs.html': ['echecs/robot.html', 'echecs/marshall-1912.html', 'enigmes.html'],
  'echecs/robot.html': ['echecs/marshall-1912.html', 'echecs.html', 'enigmes.html'],
  'echecs/marshall-1912.html': ['echecs/robot.html', 'echecs.html', 'ville-maths/'],
  'sciences.html': ['sciences/lecons.html', 'sciences/ville-intelligente.html', 'sciences/physique.html'],
  'sciences/lecons.html': ['sciences/physique.html', 'sciences/ville-intelligente.html', 'ville-maths/'],
  'sciences/physique.html': ['sciences/lecons.html', 'sciences/etats-de-l-eau.html', 'enigmes.html'],
  'sciences/ville-intelligente.html': ['sciences/lecons.html', 'sciences/physique.html', 'ville-maths/'],
  'sciences/embrayage.html': ['sciences/physique.html', 'sciences/lecons.html', 'ville-maths/'],
  'sciences/etats-de-l-eau.html': ['sciences/lecons.html', 'sciences/physique.html', 'enigmes.html'],
  'sciences/mots-fleches/index.html': ['enigmes.html', 'ville-maths/', 'sciences.html'],
  'enigmes.html': ['ville-maths/', 'sciences/lecons.html', 'echecs/robot.html'],
  'sciences/nouvelles-merveilles.html': ['sciences/lecons.html', 'sciences/ville-intelligente.html', 'ville-maths/'],
  'art.html': ['animations.html', 'gaming.html', 'serie.html'],
  'animations.html': ['serie.html', 'gaming.html', 'art.html'],
  'gaming.html': ['serie.html', 'animations.html', 'art.html'],
  'serie.html': ['gaming.html', 'animations.html', 'ville-maths/'],
  'rain-case/index.html': ['echecs/robot.html', 'serie.html', 'gaming.html'],
  'soft-skills/index.html': ['finance/arnaque.html', 'finance/culture-financiere.html', 'enigmes.html'],
  'finance/arnaque.html': ['finance/culture-financiere.html', 'soft-skills/', 'enigmes.html'],
  'finance/culture-financiere.html': ['finance/arnaque.html', 'soft-skills/', 'ville-maths/'],
  'articles/2026-12-01-minecraft-bien-plus-qu-un-jeu.html': ['gaming.html', 'animations.html', 'art.html'],
  'articles/2026-12-03-de-100-a-144-seulement-avec-des-additions.html': ['enigmes.html', 'sciences/lecons.html', 'ville-maths/'],
  'articles/2026-12-17-a-quoi-servent-les-mathematiques.html': ['sciences/lecons.html', 'ville-maths/', 'enigmes.html'],
  'articles/2026-12-18-douze-choses-vraies-sur-les-echecs.html': ['echecs/robot.html', 'echecs/marshall-1912.html', 'enigmes.html']
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* root : préfixe relatif vers la racine du site ('' , '../' ou '../../'). */
function renderNextSteps(pagePath, root) {
  const urls = NEXT[pagePath];
  if (!urls) return '';
  const cards = urls.map(u => {
    const c = CARDS[u];
    if (!c) throw new Error('carte inconnue : ' + u);
    return `<li><a class="next-card" href="${esc(root + u)}">` +
      `<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[c.ico]}</svg></span>` +
      `<h3 data-en="${esc(c.en[0])}">${esc(c.fr[0])}</h3>` +
      `<p data-en="${esc(c.en[1])}">${esc(c.fr[1])}</p>` +
      `<span class="go" data-en="Open →">Ouvrir →</span></a></li>`;
  }).join('');
  return `<section class="next-steps" aria-labelledby="nextTitle">` +
    `<p class="kicker" data-en="Keep exploring">Continue l’exploration</p>` +
    `<h2 id="nextTitle" data-en="Next step">Étape suivante</h2>` +
    `<ul class="next-grid">${cards}</ul></section>`;
}

module.exports = { CARDS, NEXT, renderNextSteps };
