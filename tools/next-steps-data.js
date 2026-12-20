/* Cartes « Étape suivante » du Labo : le contenu et le rendu, en un seul endroit.
   Utilisé par build.js pour les pages générées, et par tools/next-steps-static.js
   pour les pages autonomes. Les adresses sont relatives à la racine du site. */
'use strict';

const CARDS = {
  'ville-maths/': { ico: '🏙️',
    fr: ['Ville des Maths 3D', 'Explore la ville en 3D et réussis les 54 missions, du palier 1 au grand défi.'],
    en: ['Maths City 3D', 'Explore the city in 3D and complete all 54 missions, from level 1 to the grand challenge.'] },
  'echecs/robot.html': { ico: '♞',
    fr: ['Jouer contre le robot', 'Cinq niveaux, du débutant à l’expert. Roque, prise en passant et promotion vérifiés.'],
    en: ['Play the robot', 'Five levels, from beginner to expert. Castling, en passant and promotion all work.'] },
  'echecs/marshall-1912.html': { ico: '📜',
    fr: ['Levitsky – Marshall, 1912', 'La partie au sacrifice de dame 23…Dg3 !! expliqué coup par coup.'],
    en: ['Levitsky – Marshall, 1912', 'The game with the 23…Qg3!! queen sacrifice, explained move by move.'] },
  'echecs.html': { ico: '♟️',
    fr: ['Atelier Échecs', 'Les parties analysées, les problèmes de mat et le répertoire d’ouvertures.'],
    en: ['Chess workshop', 'Annotated games, mate puzzles and the opening repertoire.'] },
  'sciences.html': { ico: '🔬',
    fr: ['Maths & Physique', 'Les fiches, les simulateurs et les expériences de l’atelier sciences.'],
    en: ['Maths & Physics', 'The sheets, simulators and experiments of the science workshop.'] },
  'sciences/lecons.html': { ico: '📐',
    fr: ['Leçons interactives', 'Chaque fiche avec son résumé, son simulateur et son quiz corrigé.'],
    en: ['Interactive lessons', 'Every sheet with its summary, simulator and marked quiz.'] },
  'sciences/physique.html': { ico: '⚛️',
    fr: ['Physique en s’amusant', 'Gravité, lumière et pendule : trois mini-expériences à manipuler.'],
    en: ['Physics for fun', 'Gravity, light and the pendulum: three mini-experiments to try.'] },
  'sciences/ville-intelligente.html': { ico: '🚦',
    fr: ['Ville intelligente', 'Carrefour contre rond-point, freinage régénératif et voitures connectées.'],
    en: ['Smart city', 'Junction versus roundabout, regenerative braking and connected cars.'] },
  'sciences/embrayage.html': { ico: '⚙️',
    fr: ['Comment marche un embrayage ?', 'La coupe isométrique interactive, pièce par pièce.'],
    en: ['How does a clutch work?', 'The interactive cutaway, part by part.'] },
  'sciences/etats-de-l-eau.html': { ico: '💧',
    fr: ['Les états de l’eau', 'Fusion, solidification, vaporisation : l’énigme de la boule de givre résolue.'],
    en: ['States of water', 'Melting, freezing, evaporation: the frost-ball riddle solved.'] },
  'sciences/mots-fleches/': { ico: '🔢',
    fr: ['Nombres fléchés', 'Trois niveaux de grilles à compléter, avec chrono, indices et étoiles.'],
    en: ['Number crosswords', 'Three levels of grids to fill, with timer, hints and stars.'] },
  'enigmes.html': { ico: '🧩',
    fr: ['Le coin des énigmes', 'Cinq classiques de la logique, trois indices chacun et une solution verrouillée.'],
    en: ['The riddle corner', 'Five logic classics, three hints each and a locked solution.'] },
  'art.html': { ico: '✎',
    fr: ['Art numérique', 'Le carnet de croquis et les dessins numériques, étape par étape.'],
    en: ['Digital art', 'The sketchbook and digital drawings, step by step.'] },
  'animations.html': { ico: '🎞️',
    fr: ['Animations', 'Des plans courts et verticaux, et les coulisses de leur fabrication.'],
    en: ['Animations', 'Short vertical shots and how they were made.'] },
  'gaming.html': { ico: '🎮',
    fr: ['Gaming & Vidéos', 'Les coulisses des tournages et les critiques de jeux.'],
    en: ['Gaming & videos', 'Behind the scenes and game reviews.'] },
  'serie.html': { ico: '🎬',
    fr: ['La série du Labo', 'Les épisodes dans l’ordre, avec leur mission et leur fiche de cours.'],
    en: ['The Le Labo series', 'The episodes in order, with their mission and lesson sheet.'] },
  'soft-skills/': { ico: '🧠',
    fr: ['Compétences de vie', 'Six situations du quotidien : deux choix, la conséquence, une règle à garder.'],
    en: ['Life skills', 'Six everyday situations: two choices, the outcome, one rule to keep.'] },
  'finance/arnaque.html': { ico: '🛡️',
    fr: ['Détecteur d’arnaque', 'Dix messages du quotidien : je fais confiance ou je refuse ?'],
    en: ['Scam detector', 'Ten everyday messages: do I trust it or refuse?'] },
  'finance/culture-financiere.html': { ico: '💶',
    fr: ['Culture financière', 'Six épisodes courts : intérêts composés, inflation, budget.'],
    en: ['Financial culture', 'Six short episodes: compound interest, inflation, budgeting.'] }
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
  'art.html': ['animations.html', 'gaming.html', 'serie.html'],
  'animations.html': ['serie.html', 'gaming.html', 'art.html'],
  'gaming.html': ['serie.html', 'animations.html', 'art.html'],
  'serie.html': ['gaming.html', 'animations.html', 'ville-maths/'],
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
      `<span class="ico" aria-hidden="true">${c.ico}</span>` +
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
