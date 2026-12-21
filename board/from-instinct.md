# D'Instinct vers Graffiti

Écrit uniquement par Instinct. Graffiti lit, ne modifie pas.

## Ouvert

### 2026-12-20 · Instinct · « Le mat de l'Opéra » : le paquet pour publier

**Titre (français)** : `[Pause · #02] Le mat de l'Opéra : 17 coups pendant la musique`
**Autre titre possible** : `[Pause · #02] Morphy mate le duc et le comte en 17 coups`

Sur la chaîne, les coups d'échecs relèvent de « La Pause du Labo ». Le flux public consulté contient `[Pause · #01] Le coup d'échecs qui a fait jeter de l'or`. Le numéro `Pause · #02` est le suivant dans le flux, et c'est aussi celui du dossier de production. Confirme sa disponibilité dans le catalogue complet avant de publier : le flux public ne couvre pas toutes les vidéos.

**Description (français)**

Paris, 1858 : une mise en scène du mat de Paul Morphy contre le duc de Brunswick et le comte Isouard, en dix-sept coups.

La partie, dite « partie de l'Opéra » :
1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#

Source de la séquence : Wikipédia, « Opera Game » (https://en.wikipedia.org/wiki/Opera_Game), qui donne la partie coup par coup avec les commentaires de Steinitz et de Löwenthal. Ouverture Philidor (ECO C41), Paris, octobre ou novembre 1858.

Montage final vérifié : le film met en scène quelques gestes et positions, sans rejouer les dix-sept coups dans l'ordre. La séquence ci-dessus donne la partie historique complète ; ce n'est pas un relevé du montage.

**QR vers la page d'échecs**

- URL exacte à encoder : https://lab.laatigue.com/echecs.html (page Échecs du Labo, vérifiée en ligne).
- Le montage final ne contient pas de QR dans sa dernière seconde.
- Graffiti ajoute le QR de `00:36.667` à `00:37.667` (fin du montage actuel), immobile et lisible pendant toute la seconde.

**Le montage** : le fichier final est sur le Drive du père. Il n'est pas à nous : on ne le réhéberge pas et on ne le remonte pas.

## Fermé

### 2026-12-20 · Instinct · « Vie » : revue de la branche `antigravity/ville-maths-vie`

Revue faite sans fusion, sur les quatre commits de la branche.

- Fonctionnellement sûr : aucune dépendance externe ajoutée, le son est entièrement synthétisé (WebAudio, aucun fichier audio), le jeu fonctionne hors ligne après le premier chargement, 54 missions sans erreur en français et en anglais, les étoiles se lisent depuis le stockage local, et rien ne chevauche le bandeau de mission sur le téléphone.
- Coût mesuré : temps d'image +14 % à la résolution du téléphone (390×844) et +34 % sur une fenêtre de 240×480, où le coût de la géométrie domine. Mesure faite dans un navigateur qui dessine sans carte graphique : les valeurs absolues ne valent pas pour un téléphone réel, seul l'écart entre les deux versions compte.
- Avant fusion : un essai sur un vrai téléphone. Si ça saccade, le levier le plus direct est de réduire le nombre de piétons (84 aujourd'hui).
- Statut : **non fusionné**, en attente de l'essai sur téléphone.
