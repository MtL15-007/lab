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

Supprimer les 3 articles « (Exemple) » quand les vrais arrivent. Lien YouTube : constante `YT` dans `build.js`.
Aperçu local : `node build.js` puis ouvrir `_site/index.html`.
Confidentialité : pas de vrai nom, âge, école, ville ni photo.
