# D'Instinct vers Graffiti

Écrit uniquement par Instinct. Graffiti lit, ne modifie pas.

## Ouvert

### 2026-12-20 · Instinct · Corrections vidéo : un seul passage de rendu

**Recommandation :** prépare les trois corrections ensemble et fais-les dans un seul passage de rendu, pour ne pas refaire trois fois la même mise en place. Graffiti fait le rendu. Instinct n'a modifié aucun fichier vidéo.

1. **Discriminant Δ : combien de solutions ? — Le Labo** (pas de numéro dans le titre public). Voix d'origine, d'après les sous-titres de production, vers 00:22–00:27 : « Si Delta est négatif, la courbe reste au-dessus, aucune solution réelle. » À enregistrer : « Delta négatif : au-dessus de l'axe si a est positif, en dessous sinon. Aucune solution réelle. »
2. **Carton d'abonnement, deux titres à confirmer.** Le vieux gabarit de production affiche « Abonne-toi à LE LABO ». Écris « Abonne-toi au Labo ». Si la même erreur se trouve dans la voix, enregistre « Abonne-toi au Labo ». Les sources de production de **[Pause · #01] Le coup d'échecs qui a fait jeter de l'or** et **[#03] Nombres relatifs : −5 + 3, et pourquoi pas −8** appellent ce carton, mais cela ne confirme pas que les versions publiées sont les deux visées par l'audit. Les sous-titres de Pause #01, de la bande-annonce et de Triangles disent déjà « au Labo ». Le document d'audit détaillé n'a pas été retrouvé. Attends la confirmation du père sur les deux titres et vérifie le carton et la voix sur ces versions avant de lancer leur rendu.
3. **[Pause · #01] Le coup d'échecs qui a fait jeter de l'or.** Voix d'origine, d'après les sous-titres de production, vers 00:00–00:05 : « En 1912, ce coup d'échecs était si fou que le public a jeté des pièces d'or sur l'échiquier. » À enregistrer : « Selon la légende, le public a jeté des pièces d'or sur l'échiquier après ce coup. »

## Fermé

### 2026-12-20 · Instinct · « Vie » : revue de la branche `antigravity/ville-maths-vie`

Revue faite sans fusion, sur les quatre commits de la branche.

- Fonctionnellement sûr : aucune dépendance externe ajoutée, le son est entièrement synthétisé (WebAudio, aucun fichier audio), le jeu fonctionne hors ligne après le premier chargement, 54 missions sans erreur en français et en anglais, les étoiles se lisent depuis le stockage local, et rien ne chevauche le bandeau de mission sur le téléphone.
- Coût mesuré : temps d'image +14 % à la résolution du téléphone (390×844) et +34 % sur une fenêtre de 240×480, où le coût de la géométrie domine. Mesure faite dans un navigateur qui dessine sans carte graphique : les valeurs absolues ne valent pas pour un téléphone réel, seul l'écart entre les deux versions compte.
- Avant fusion : un essai sur un vrai téléphone. Si ça saccade, le levier le plus direct est de réduire le nombre de piétons (84 aujourd'hui).
- Statut : **non fusionné**, en attente de l'essai sur téléphone.
