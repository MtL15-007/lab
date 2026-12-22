/* Ville des Maths : la série de shorts « Le Labo ».
 * Un seul endroit à modifier quand un short sort : ajouter une ligne à VILLE_SERIE.
 * 100 % local, aucune donnée envoyée.
 *
 * n   : numéro annoncé dans la vidéo (« Mission n ») et accepté par ?m=n
 * id  : identifiant de la mission dans le jeu (voir MISSIONS dans index.html)
 * yt  : identifiant YouTube du short (la partie après youtu.be/)
 * t   : titre affiché sur la page serie.html
 * serie : la série du short — 'labo', 'ville' ou 'ville-des-maths'. La page serie.html
 *        regroupe les cartes sous le nom de la série ; la carte ne porte plus d'étiquette
 *        de série ni de numéro (les titres YouTube ne les portent plus non plus).
 * sheet : (facultatif) false quand le short n'a pas encore de fiche de cours dans le catalogue
 *        (sciences/lecons.html). La carte de serie.html n'affiche alors que « Jouer la mission ».
 * code : code montré sur la carte de fin de la vidéo (S- puis 6 caractères, jamais 0 ni 1).
 *        Il est fixé AVANT le rendu : après publication, on ne peut plus l'ajouter sans re-rendre.
 *        Il ne voyage que par l'outil QR (outils/qr-shorts.html), jamais par le lien de serie.html.
 */
(function () {
  'use strict';

  window.VILLE_SERIE = [
    { n: 1, id: 'mtc1', yt: 'vpYikCOnEJQ', serie: 'labo', t: 'Équation du 2nd degré (Δ)',
      code: 'S-7QK4ZM', reward: { k: 'mission', v: 'mtc1' } },
    { n: 2, id: 'mtc2', yt: 'l96ZPp0rH18', serie: 'labo', t: 'Vecteurs et colinéarité',
      code: 'S-9XH2PT', reward: { k: 'mission', v: 'mtc2' } },
    { n: 3, id: 'mtc3', yt: 'tQ9gG0HcA7A', serie: 'labo', t: 'Étude d’une fonction parabole' },
    { n: 4, id: 'm1b1', yt: 'ljxVN5ZaZQc', serie: 'labo', t: 'Suites arithmétiques et géométriques' },
    { n: 5, id: 'p5', yt: '91KT-Ai-ckw', serie: 'ville', t: 'Feux rouges ou rond-point ? La géométrie d’un carrefour' },
    { n: 6, id: 'p6', yt: 'gZL3DYxxMg4', serie: 'ville', t: 'Électrique ou thermique en ville : où part l’énergie ?' },
    { n: 7, id: 'm5', yt: 'pc0ZX8cH4Xg', serie: 'ville-des-maths', sheet: false,
      t: 'Le raccourci du parc : le théorème de Pythagore' }
  ];

  /* Codes : un short peut porter un code (champ code + reward ci-dessus) ; la liste ci-dessous
   * ne sert qu'aux codes qui ne sont liés à aucun short (cadeau, jeu concours, etc.).
   * k : 'veh' (véhicule) ou 'mission' (ouvre une mission). v : clé du véhicule ou id de la mission.
   * Un code n'ajoute pas d'étoiles : les étoiles restent le résultat du travail.
   */
  var EXTRA_CODES = [
    { c: 'S-LABOVN', k: 'veh', v: 'labo' }
  ];

  window.VILLE_CODES = window.VILLE_SERIE
    .filter(function (e) { return e.code && e.reward; })
    .map(function (e) { return { c: e.code, k: e.reward.k, v: e.reward.v }; })
    .concat(EXTRA_CODES);
})();
