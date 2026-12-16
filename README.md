# Le Labo

Carnet de laboratoire : échecs, sciences, art et jeux. Site statique, sans commentaires.

## Ajouter un article
1. Créer un fichier dans `posts/`, nommé `AAAA-MM-JJ-titre-court.md`.
2. Commencer par :
```
---
title: Mon titre
category: echecs   # echecs | sciences | art | gaming
date: 2026-11-20
---
Texte en Markdown (**gras**, *italique*, [lien](https://...), listes « - », titres « ## »).
```
3. Commit + push sur `main` : le site se reconstruit et se publie automatiquement.

Les 3 articles de démonstration ont été retirés de la publication : ils sont rangés dans `drafts/` (non publiés, hors listes, hors `sitemap.xml`). Pour en publier un, le remettre dans `posts/` après l'avoir réécrit.

Bouton « ▶ Chaîne YouTube » : masqué tant que la constante `YT` de `build.js` est vide. Pour le réactiver, y mettre l'adresse de la chaîne (ex. `const YT='https://www.youtube.com/@…'`).

Barre de navigation commune (menu hamburger sur mobile) : `static/labo-nav.css` + `static/labo-nav.js`, injectée au build (fonction `NAV` dans `build.js`) dans les pages générées **et** dans les pages autonomes (énigmes, échecs, physique). Ville des Maths garde son propre bandeau de jeu.

Outils interactifs : `static/outils/` (carnet de dessin sur la page Art numérique, quiz de vocabulaire du montage vidéo sur la page Gaming & Vidéos). Galerie de la page Art numérique : de vrais dessins seulement, listés dans le tableau `GALERIE` de `build.js` (plus récent en premier), images dans `static/galerie/`.

Favicon (`static/favicon.svg`, `apple-touch-icon.png`), image de partage (`static/og-image.png`, 1200×630), `sitemap.xml` et `robots.txt` sont générés/copiés au build.
Aperçu local : `node build.js` puis ouvrir `_site/index.html`.
Confidentialité : pas de vrai nom, âge, école, ville ni photo.

Hors ligne : `static/sw.js` garde le site sur le téléphone après une première visite (la liste des fichiers est remplie par `build.js`). Consignes pour les assistants : voir `AGENTS.md`.
