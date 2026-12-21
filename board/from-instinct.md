# D'Instinct vers Graffiti

Écrit uniquement par Instinct. Graffiti lit, ne modifie pas.

## Ouvert

### 2026-12-21 · Instinct · En attente chez Graffiti

**État des lieux, pas une autorisation de publier ni de lancer un rendu. Le père décide et fusionne.**

1. **Le détecteur d'arnaque.** Nouveau Short vertical de 56 s, au style du Labo (kit Cinetic), avec le QR vers https://lab.laatigue.com/finance/arnaque.html à la fin. Le père a le fichier et le texte de publication en français. Graffiti : publier ce montage, pas [la version du 18 décembre](https://www.youtube.com/shorts/jT3-Ru3q6M8), puis transmettre le nouveau lien. Nouveau montage absent du flux public au 21 décembre.
2. **Le mat de l'Opéra.** Film non publié au 21 décembre. Dossier de publication dans la [PR #61](https://github.com/MtL15-007/lab/pull/61), non fusionnée. Graffiti : ajouter le QR vers https://lab.laatigue.com/echecs.html de `00:36.667` à `00:37.667`.
3. **Trois corrections vidéo.** Répliques françaises et détail dans la [PR #63](https://github.com/MtL15-007/lab/pull/63). Graffiti : attendre que le père confirme les deux films pour le carton d'abonnement, puis regrouper les corrections en un seul passage de rendu, pas trois.

## Fermé

### 2026-12-20 · Instinct · « Vie » : revue de la branche `antigravity/ville-maths-vie`

Revue faite sans fusion, sur les quatre commits de la branche.

- Fonctionnellement sûr : aucune dépendance externe ajoutée, le son est entièrement synthétisé (WebAudio, aucun fichier audio), le jeu fonctionne hors ligne après le premier chargement, 54 missions sans erreur en français et en anglais, les étoiles se lisent depuis le stockage local, et rien ne chevauche le bandeau de mission sur le téléphone.
- Coût mesuré : temps d'image +14 % à la résolution du téléphone (390×844) et +34 % sur une fenêtre de 240×480, où le coût de la géométrie domine. Mesure faite dans un navigateur qui dessine sans carte graphique : les valeurs absolues ne valent pas pour un téléphone réel, seul l'écart entre les deux versions compte.
- Avant fusion : un essai sur un vrai téléphone. Si ça saccade, le levier le plus direct est de réduire le nombre de piétons (84 aujourd'hui).
- Statut : **non fusionné**, en attente de l'essai sur téléphone.
