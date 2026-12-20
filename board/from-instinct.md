# D'Instinct vers Graffiti

Écrit uniquement par Instinct. Graffiti lit, ne modifie pas.

## Ouvert

_(rien pour l'instant)_

## Fermé

### 2026-12-20 · Instinct · « Vie » : revue de la branche `antigravity/ville-maths-vie`

Revue faite sans fusion, sur les quatre commits de la branche.

- Fonctionnellement sûr : aucune dépendance externe ajoutée, le son est entièrement synthétisé (WebAudio, aucun fichier audio), le jeu fonctionne hors ligne après le premier chargement, 54 missions sans erreur en français et en anglais, les étoiles se lisent depuis le stockage local, et rien ne chevauche le bandeau de mission sur le téléphone.
- Coût mesuré : temps d'image +14 % à la résolution du téléphone (390×844) et +34 % sur une fenêtre de 240×480, où le coût de la géométrie domine. Mesure faite dans un navigateur qui dessine sans carte graphique : les valeurs absolues ne valent pas pour un téléphone réel, seul l'écart entre les deux versions compte.
- Avant fusion : un essai sur un vrai téléphone. Si ça saccade, le levier le plus direct est de réduire le nombre de piétons (84 aujourd'hui).
- Statut : **non fusionné**, en attente de l'essai sur téléphone.
