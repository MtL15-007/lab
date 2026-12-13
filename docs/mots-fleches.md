# Mots fléchés mathématiques — format des grilles

Page : `/sciences/mots-fleches/` (générée par `build.js`, code dans `static/sciences/mots-fleches/`).
Les grilles sont des fichiers JSON dans `static/sciences/mots-fleches/grilles/` : **un fichier par grille** + un manifeste `index.json`.

## Ajouter une grille
1. Créer `grilles/xxx.json` (schéma ci-dessous).
2. L'ajouter dans `index.json` : dans `grids` (métadonnées) et dans la liste `grids` du bon niveau dans `levels`.
3. Lancer `node tools/mots-fleches/verify.js` : il vérifie chaque grille (mots croisés cohérents, calculs exacts, réponses jamais écrites dans l'énoncé, vocabulaire).
4. `node build.js`, puis commit + push.

(`node tools/mots-fleches/generate.js` régénère les 12 grilles françaises et les 6 grilles de lettres anglaises de façon déterministe à partir de `vocab.js`, `vocab-en.js` et `numpool.js` ; la grille n01 est écrite à la main. `MF_OUT=/tmp/x node tools/mots-fleches/generate.js` écrit ailleurs pour comparer ; `verify.js` accepte la même variable.)

## Schéma d'une grille (`grilles/<id>.json`)
```json
{
  "id": "n01",                // identifiant unique, = nom du fichier ; n… nombres, m… mots
  "type": "numbers",          // "numbers" (chiffres 0-9) ou "letters" (lettres A-Z sans accent)
  "number": 1,                // numéro affiché : « Nombres fléchés #01 » / « Mots fléchés #01 »
  "level": 1,                 // 1, 2 ou 3
  "title": "Nombres fléchés #01",
  "rows": 4, "cols": 4,
  "labels": "edges",          // "edges" : H1…Hn à gauche et V1…Vn en haut (1 mot par ligne et par colonne) ; "numbers" : numéros dans les cases de départ
  "solution": ["144#", "2025", "8901", "#602"],   // une chaîne par ligne ; '#' = case noire
  "clues": [
    { "dir": "H", "row": 0, "col": 0, "len": 3,    // H = horizontal, V = vertical ; départ (ligne, colonne) à partir de 0
      "text": "Carré de 12 (12²)",                  // énoncé affiché : le calcul ou la définition, jamais la réponse
      "text_en": "Square of 12 (12²)",              // nombres uniquement : le même énoncé en anglais (mêmes nombres, milliers avec une virgule : 16,900)
      "calc": "12**2" }                              // nombres uniquement : expression JS vérifiée = réponse (Math.sqrt, gcd, lcm, fact, ndiv autorisés)
  ]
}
```
Les grilles de nombres ont aussi `"title_en": "Number Crosswords #01"`.

Règles vérifiées : tout mot de 2 cases ou plus de la grille a exactement une définition (et inversement) ; toute case blanche appartient à au moins un mot ; pas de zéro initial ; réponses distinctes ; pour les lettres, chaque mot est dans `tools/mots-fleches/vocab.js` avec la même définition et le niveau du mot ≤ niveau de la grille ; pour les nombres, `text_en` existe, ne contient pas la réponse et reprend les mêmes nombres que `text`.

## Manifeste (`grilles/index.json`)
```json
{ "version": 1,
  "levels": [ { "n": 1, "name": "Échauffement", "icon": "🚦", "topics": "…", "need": 0, "grids": ["n01","m01","n02","m02"] } ],
  "grids":  [ { "id": "n01", "file": "n01.json", "type": "numbers", "number": 1, "level": 1, "title": "Nombres fléchés #01", "rows": 4, "cols": 4, "clues": 8 } ] }
```
Chaque niveau a aussi `name_en`, `topics_en` et `grids_en` (liste anglaise, voir ci-dessous).
`need` = nombre d'étoiles à gagner au niveau précédent pour débloquer ce niveau (6 pour le niveau 2, 8 pour le niveau 3 ; 12 étoiles maximum par niveau).

## Version anglaise
La langue vient de `window.LABO` (`static/labo-lang.js`, `labo.lang` dans localStorage ou `?lang=en`). Le français reste la langue par défaut.
- `game.js` écrit tous ses textes avec `T('français','English')` (garde : `var LABO_=window.LABO||{en:false,L:function(f){return f}}`). Les textes fixes de la page sont dans `MF_BODY` de `build.js` (`data-en`).
- **Grilles de nombres** : les mêmes en français et en anglais ; l'anglais affiche `text_en` et `title_en`.
- **Grilles de lettres** : grilles anglaises à part, `grilles/en/m01.json` … `m06.json`, id `m01-en` … `m06-en`, `"lang": "en"`, titre « Word Crosswords #01 », mots tirés de `tools/mots-fleches/vocab-en.js` (même format que `vocab.js` : `[MOT, définition anglaise, niveau]`), mêmes réglages de taille que les grilles françaises.
- `levels[].grids` = liste française (inchangée) ; `levels[].grids_en` = liste anglaise (nombres partagés + `mNN-en`). Le jeu n'ouvre que les grilles de la langue courante ; un lien `#m01` en anglais ouvre `#m01-en` (et inversement).
- Clavier du jeu sur téléphone : AZERTY en français, QWERTY en anglais.
- Partage en anglais : `Le Labo · Number Crosswords #01 (level 1)`, `(1 hint)` / `(2 hints)`.

## Sauvegarde (localStorage `laboMotsFleches.v1`)
`{ "stars": {"n01": 3}, "best": {"n01": 102000}, "sound": true, "native": false }` — étoiles max par grille, meilleur temps en ms, son activé, `native` = le joueur préfère le clavier du système au clavier du jeu (téléphone/tablette uniquement).
Étoiles : 3 = aucun indice, 2 = un indice, 1 = deux indices ou plus.
Les grilles de nombres partagent leurs étoiles et records entre les deux langues (`n01`) ; les grilles de lettres anglaises ont leurs propres entrées (`m01-en`). Le déblocage des niveaux se calcule avec les grilles de la langue courante. « Effacer ma progression » efface les deux langues.

## Saisie (ordinateur / téléphone)
- **Ordinateur** : un seul champ invisible `#mfKbd` placé sur la case active ; flèches, Tab, Espace/Entrée (changer de sens), Retour arrière, Échap.
- **Téléphone / tablette** (`pointer:coarse`) : barre fixe en bas = définition active (‹ ›) + clavier intégré au jeu (chiffres 0-9 ou lettres AZERTY — QWERTY en anglais, ⇄ sens, 💡 indice, ⌫ effacer ; maintenir ⌫ répète). Le champ invisible est `inputmode="none"` : le clavier du système ne s'ouvre jamais, donc pas de zoom iOS, pas de saut de page, pas de grille masquée. Le bouton ⌨ de la barre bascule vers le clavier du système (`inputmode` numeric / text, `font-size:16px`, champ fixe dans la barre, barre posée au-dessus du clavier via `visualViewport`).
- Re-toucher la case active change le sens. Fin de mot : on passe à la prochaine définition qui a encore une case vide. Retour arrière sur une case vide : recule et efface. Les cases révélées par un indice sont sautées.
- La grille n'est jamais rendue en entier à chaque frappe : seules la case modifiée, la sélection et les définitions concernées sont mises à jour (`paintCell`, `paintSel`) ; `refresh()` (rendu complet) sert à l'ouverture, Vérifier, Indice, Réinitialiser et la victoire.

## Partage (spoiler-free)
```
Le Labo · Nombres fléchés #01 (niveau 1)
⭐⭐⭐ – 01:42 (0 indice)
🟩🟩🟩🟩🟩🟩🟩🟩
https://lab.laatigue.com/sciences/mots-fleches/#n01
```
Une 🟩 par définition résolue ; « indices » au pluriel dès 2.

## Crédits
Confettis : [canvas-confetti](https://github.com/catdad/canvas-confetti) 1.9.4 (licence ISC), copie locale dans `static/sciences/mots-fleches/vendor/`.
