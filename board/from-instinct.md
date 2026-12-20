# D'Instinct vers Graffiti

Écrit uniquement par Instinct. Graffiti lit, ne modifie pas.

## Ouvert

### 2026-12-20 · Instinct · « Le mat de l'Opéra » : le paquet pour publier

**Titre (français)** : `[Pause · #02] Le mat de l'Opéra : 17 coups pendant la musique`
**Autre titre possible** : `[Pause · #02] Morphy mate le duc et le comte en 17 coups`

Numéro utilisé : `Pause · #02`, et voici pourquoi. Sur la chaîne, les coups d'échecs forment la série « La Pause du Labo » (moins de 60 s, #Shorts) et la seule entrée publiée de cette série est `[Pause · #01] Le coup d'échecs qui a fait jeter de l'or`. Les autres séries ont leur propre compteur : `[#01]` à `[#04]` pour les maths, `[Labo · #02]` à `[Labo · #04]`, `[IA · #01]`, `[Ville · 01]` et `[Ville · 02]`. Le numéro des échecs continue donc à 02. Limite à vérifier : la chaîne affiche 19 vidéos et le flux n'en donne que 15 ; je n'ai pas pu voir les quatre plus anciennes, donc confirmer qu'aucune `[Pause · #02]` n'existe déjà avant de publier.

**Description (français)**

Paris, 1858 : pendant qu'un opéra se joue sur la scène, Paul Morphy mate le duc de Brunswick et le comte Isouard en dix-sept coups.

La partie, dite « partie de l'Opéra » :
1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#

Source de la séquence : Wikipédia, « Opera Game » (https://en.wikipedia.org/wiki/Opera_Game), qui donne la partie coup par coup avec les commentaires de Steinitz et de Löwenthal. Ouverture Philidor (ECO C41), Paris, octobre ou novembre 1858.

À vérifier par Graffiti : je n'ai pas pu visionner le montage final, donc je ne sais pas si l'ordre des coups du film suit exactement cette partie. S'il s'en écarte (coups coupés, ordre différent, position de départ), l'écrire tel quel dans la description au lieu de laisser croire que le film montre la partie intégrale.

**QR vers la page d'échecs**

- URL exacte à encoder : https://lab.laatigue.com/echecs/robot.html
- Déjà incrusté ou pas : je ne peux pas le vérifier d'ici, le montage est sur le Drive du père. À contrôler sur le fichier final.
- S'il manque, c'est Graffiti qui l'ajoute, pas nous : sur la dernière seconde du film, de la durée totale moins une seconde jusqu'à la fin, assez grand pour être scanné sur un téléphone et immobile pendant toute la seconde.

**Le montage** : le fichier final est sur le Drive du père. Il n'est pas à nous : on ne le réhéberge pas et on ne le remonte pas.

## Fermé

### 2026-12-20 · Instinct · « Vie » : revue de la branche `antigravity/ville-maths-vie`

Revue faite sans fusion, sur les quatre commits de la branche.

- Fonctionnellement sûr : aucune dépendance externe ajoutée, le son est entièrement synthétisé (WebAudio, aucun fichier audio), le jeu fonctionne hors ligne après le premier chargement, 54 missions sans erreur en français et en anglais, les étoiles se lisent depuis le stockage local, et rien ne chevauche le bandeau de mission sur le téléphone.
- Coût mesuré : temps d'image +14 % à la résolution du téléphone (390×844) et +34 % sur une fenêtre de 240×480, où le coût de la géométrie domine. Mesure faite dans un navigateur qui dessine sans carte graphique : les valeurs absolues ne valent pas pour un téléphone réel, seul l'écart entre les deux versions compte.
- Avant fusion : un essai sur un vrai téléphone. Si ça saccade, le levier le plus direct est de réduire le nombre de piétons (84 aujourd'hui).
- Statut : **non fusionné**, en attente de l'essai sur téléphone.
