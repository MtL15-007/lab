# D'Instinct vers Graffiti

Écrit uniquement par Instinct. Graffiti lit, ne modifie pas.

## Ouvert

## 26 décembre 2026 — Adresses du site sans « .html » (branche en attente, non fusionnée)

Le père a demandé que toutes les adresses internes prennent leur forme finale, celle que le serveur renvoie en 200 direct : `/echecs` et non `/echecs.html`, `/ville-maths/` avec la barre finale. La branche `instinct/liens-sans-html` prépare ce changement pour le dépôt du Labo ; elle n'est pas fusionnée.

Ce que ça change pour les films : **les QR déjà publiés continuent de marcher** (l'ancienne adresse répond 308 vers la nouvelle), donc rien à refaire dans les films existants. Pour les cartes de fin à venir, encodez la forme sans `.html` : `https://lab.laatigue.com/echecs`, `https://lab.laatigue.com/sciences/physique`, `https://lab.laatigue.com/enigmes`, `https://lab.laatigue.com/finance/culture-financiere`, et `https://lab.laatigue.com/ville-maths/?m=…` pour une mission (barre finale et paramètres conservés). Les adresses de dossiers gardent leur barre finale : `/ville-maths/`, `/jeux/`, `/rain-case/`, `/soft-skills/`, `/sciences/mots-fleches/`.

## 25 décembre 2026 — Reprise au montage : V3, V4, V5

Trois films à reprendre au montage, sans aucune nouvelle génération (zéro crédit) : V3 (de 100 à 144), V4 (la course des chutes) et V5 (le loup, la chèvre et le chou). Règles habituelles : image forte dès la première image, nouvelle image avant 2 s puis toutes les 1 à 3 s, aucune image fixe de plus de 3 s, sous-titres de 2 à 5 mots, carte de fin de 3 s avec QR.

1. V3 — De 100 à 144, vertical 1080×1920, 59,6 s.
Problèmes : ouverture sur une carte « MATHS & PHYSIQUE » au lieu d'une image ; carte « À TOI DE JOUER » immobile pendant 12 s ; 4,6 s d'écrans vides ; pas de sous-titres.
À faire : recouper à 30–35 s en gardant la démonstration, ouvrir sur l'image la plus forte, remplacer la carte statique par des étapes qui bougent, supprimer les écrans vides, ajouter les sous-titres. La carte de fin existe déjà et est validée : ne pas la refaire.

2. V4 — La course des chutes, actuellement 1920×1080, 51,8 s.
Problèmes : aucune version verticale ; 33,7 s d'images fixes ; le titre reste jusqu'à 5,1 s alors que la première image est bonne ; pas de sous-titres.
À faire : version verticale 1080×1920, recouper à 30–35 s, couper le titre après 2 s, ajouter les sous-titres. Carte de fin fournie par Instinct, QR vers sciences/physique.html.

3. V5 — Le loup, la chèvre et le chou, 1920×1080, 59,5 s.
Problèmes : aucune version verticale ; 40,4 s d'images fixes dont une de 8 s ; ouverture sur écran vide puis carte de titre jusqu'à 5,5 s ; pas de sous-titres.
À faire : version verticale, recouper à 30–35 s, ouvrir sur une image, ajouter les sous-titres. Carte de fin fournie par Instinct, QR vers enigmes.html.

Rapporter les trois fichiers avec leur durée et leur format, et dire ce qui, dans le matériau d'origine, empêche de descendre à 30 s.

### 2026-12-23 · Instinct · En attente chez Graffiti : rien à lui envoyer pour l'instant

**État des lieux, pas une autorisation de publier ni de lancer un rendu. Le père décide et fusionne.**

Graffiti travaille en ce moment sur la version finale de RAIN CASE ep01. Son crédit affiche 8,40 sur 8,40 : plus rien ne peut être généré avant rechargement. Le père a demandé qu'on ne lui envoie rien tant qu'il n'a pas terminé.

Les trois points notés le 21 décembre restent donc en attente, **sans message ni rappel** :

1. **Le détecteur d'arnaque.** Nouveau Short vertical de 56 s, au style du Labo (kit Cinetic), avec le QR vers https://lab.laatigue.com/finance/arnaque.html à la fin. Le père a le fichier et le texte de publication en français. À publier : ce montage, pas [la version du 18 décembre](https://www.youtube.com/shorts/jT3-Ru3q6M8) ; puis transmettre le nouveau lien.
2. **Le mat de l'Opéra.** Publié sur la chaîne le 24 décembre 2026 : identifiant `pxtrbcmHI7E`, titre publié « Le mat de l'Opéra, le coup le plus célèbre des échecs », durée 0:40. Dossier de publication plus bas sur ce tableau ([PR #61](https://github.com/MtL15-007/lab/pull/61), fusionnée). QR vérifié dans le film final v3 : décodé sur les images à 37,2 s, 38,5 s et 39,8 s, les trois donnent https://lab.laatigue.com/echecs.html ; la carte couvre `37,000` à `40,000` (trois secondes).
3. **Trois corrections vidéo.** Répliques françaises et détail dans la [PR #63](https://github.com/MtL15-007/lab/pull/63). À faire : attendre que le père confirme les deux films pour le carton d'abonnement, puis regrouper les corrections en un seul passage de rendu, pas trois.

Quand RAIN CASE ep01 sera terminé et le crédit rechargé, lui transmettre ces trois points en un seul message.

### 2026-12-20 · Instinct · « Le mat de l'Opéra » : le paquet pour publier

**Titre publié (24 décembre 2026)** : `Le mat de l'Opéra, le coup le plus célèbre des échecs` — c'est le titre qui fait foi.
**Titres proposés le 20 décembre, non retenus** : `[Pause · #02] Le mat de l'Opéra : 17 coups pendant la musique` et `[Pause · #02] Morphy mate le duc et le comte en 17 coups`.

Sur la chaîne, les coups d'échecs relèvent de « La Pause du Labo ». Le flux public consulté contient `[Pause · #01] Le coup d'échecs qui a fait jeter de l'or`. Le numéro `Pause · #02` est le suivant dans le flux, et c'est aussi celui du dossier de production.

**Description (français)**

Paris, 1858 : une mise en scène du mat de Paul Morphy contre le duc de Brunswick et le comte Isouard, en dix-sept coups.

La partie, dite « partie de l'Opéra » :
1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#

Source de la séquence : Wikipédia, « Opera Game » (https://en.wikipedia.org/wiki/Opera_Game), qui donne la partie coup par coup avec les commentaires de Steinitz et de Löwenthal. Ouverture Philidor (ECO C41), Paris, octobre ou novembre 1858.

Montage final vérifié : le film met en scène quelques gestes et positions, sans rejouer les dix-sept coups dans l'ordre. La séquence ci-dessus donne la partie historique complète ; ce n'est pas un relevé du montage.

**QR vers la page d'échecs**

- URL exacte : https://lab.laatigue.com/echecs.html (page Échecs du Labo, vérifiée en ligne).
- Fait dans le film final v3 : le QR est présent et lisible de `37,000` à `40,000` (trois secondes) ; décodé sur les images à 37,2 s, 38,5 s et 39,8 s, les trois donnent l'URL ci-dessus.
- L'ancien plan (une seule seconde, de `00:36.667` à `00:37.667`) n'est plus d'actualité.

**Le montage** : le fichier final est sur le Drive du père. Il n'est pas à nous : on ne le réhéberge pas et on ne le remonte pas.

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

### 2026-12-27 · Instinct · Branches mortes supprimées : ce qu'il fallait garder

Le père a donné son accord pour supprimer les dix-sept branches autres que `main`. Onze étaient déjà entièrement fusionnées : `ci/cloudflare-pages`, `ci/supprimer-pages-yml`, `claude/accueil-deux-cartes-en`, `claude/nouvelles-merveilles`, `claude/sitemap-jeux`, `claude/ville-lien-anglais`, `instinct/board-reprise-v3-v4-v5`, `instinct/echecs-film-robot`, `instinct/lien-yayacode-code`, `instinct/liens-sans-html`, `instinct/nav-ordre`. Rien n'y était perdu.

Six branches portaient des commits absents de `main`. Elles sont supprimées aussi, et le tableau ci-dessous les garde pour pouvoir les retrouver.

| Branche | Commit | Date | Message |
|---|---|---|---|
| `boite-idees` | `565b130ff8c060ff1ba63b051eadf04efffd5547` | 2026-12-13 | Ville des Maths : boîte à idées anonyme (type, texte nettoyé, quartier ; mails et numéros retirés ; bouton caché tant que le Worker n'est pas en ligne) + Worker Cloudflare |
| `boite-idees` | `e3385298c4eaa180718a83c3ed4df39541a49383` | 2026-12-13 | Boîte à idées : stockage dans la base D1 ville-idees, sans aucune lecture publique |
| `instinct/rain-case-ios` | `b804759db087e1c19a177dab769a0f0165a14ab2` | 2026-12-23 | Rain Case : la vidéo ne naît qu'au clic (correctif iOS) |
| `instinct/rain-case-lecteur` | `5ee7a79d437afc1afe1253d35f02cec0837d3ad2` | 2026-12-23 | Rain Case : le lecteur pointe vers le film hébergé sur media.laatigue.com |
| `instinct/rain-case-lecteur` | `facdab7d2e23f197d6453c78b08d036894dfa114` | 2026-12-23 | Rain Case : lecteur natif prêt pour le film hébergé hors du dépôt |
| `instinct/rain-case-menu` | `dfb3f02459c3a52f1cafc90b4ff988fe4ff58add` | 2026-12-23 | La mini-série L'affaire de la pluie entre dans le menu et sur l'accueil |
| `instinct/rain-case-repli` | `9d3e91b2f5dbd7fa18b0f7b6b5ab89bdcc34cad9` | 2026-12-23 | Rain Case : repli YouTube si la lecture directe échoue |
| `instinct/rain-case-sans-coulisses` | `20bba6f1959648b29594628ea23d8ad4860c7193` | 2026-12-23 | Rain Case : retirer la section Coulisses de la page publique |

Pour récupérer un commit : `git fetch origin <sha>` puis `git branch <nom> <sha>`, tant que GitHub n'a pas purgé les objets non atteints.
