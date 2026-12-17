/* Ville des Maths : la série de shorts « Le Labo ».
 * Un seul endroit à modifier quand un short sort : ajouter une ligne à VILLE_SERIE.
 * 100 % local, aucune donnée envoyée.
 *
 * n   : numéro annoncé dans la vidéo (« Mission n ») et accepté par ?m=n
 * id  : identifiant de la mission dans le jeu (voir MISSIONS dans index.html)
 * yt  : identifiant YouTube du short (la partie après youtu.be/)
 * t   : titre affiché sur la page serie.html
 */
(function () {
  'use strict';

  window.VILLE_SERIE = [
    { n: 1, id: 'mtc1', yt: 'vpYikCOnEJQ', t: 'Équation du 2nd degré (Δ)' },
    { n: 2, id: 'mtc2', yt: 'l96ZPp0rH18', t: 'Vecteurs et colinéarité' },
    { n: 3, id: 'mtc3', yt: 'tQ9gG0HcA7A', t: 'Étude d’une fonction parabole' },
    { n: 4, id: 'm1b1', yt: 'ljxVN5ZaZQc', t: 'Suites arithmétiques et géométriques' }
  ];

  /* Codes des shorts, lus par la case « J’ai un code » de l’écran d’accueil.
   * c : le code montré à la fin du short (S- puis 6 caractères, jamais de 0 ni de 1)
   * k : 'veh' (véhicule) ou 'mission' (ouvre une mission)
   * v : clé du véhicule, ou identifiant de la mission
   * Un code n’ajoute pas d’étoiles : les étoiles restent le résultat du travail.
   */
  window.VILLE_CODES = [
    { c: 'S-7QK4ZM', k: 'veh', v: 'labo' },
    { c: 'S-9XH2PT', k: 'mission', v: 'mtc1' }
  ];
})();
