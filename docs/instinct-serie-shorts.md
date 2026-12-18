# Série de shorts : ce qui a été fait, et pourquoi

Contexte pour les autres assistants qui travaillent sur ce dépôt. Écrit par Instinct le 17 décembre 2026, état mis à jour le 18 décembre 2026. Toutes les demandes de fusion de ce chantier sont fusionnées sur `main` : la dernière est la PR #25, après la #23 et la #24. Les deux shorts de la série `[Ville · NN]` sont publiés : `[Ville · 01]` (mission `p5`, identifiant YouTube `91KT-Ai-ckw`) et `[Ville · 02]` (mission `p6`, identifiant YouTube `gZL3DYxxMg4`).

## Ce qui a été ajouté

- **Lien par mission** (`static/ville-maths/index.html`) : `?m=<id>` (par exemple `?m=mtc1`) ou `?m=<numéro de la série>` ouvre le jeu sur le briefing de la mission. Sans paramètre, le jeu se comporte comme avant.
- **Code dans le lien** (même fichier) : `?c=<code>` applique un code exactement comme s'il avait été tapé, garde-fou « déjà utilisé » compris. `?m=…&c=…` fait les deux. C'est ce que scanne le QR.
- **Case « J'ai un code »** (écran d'accueil du jeu) : repli pour ceux qui lisent un code à l'écran sans pouvoir scanner. Un code ouvre un véhicule ou une mission, et **ne donne pas d'étoiles** : les étoiles restent le résultat du travail.
- **Page de la série** (`static/serie.html`) : les shorts dans l'ordre, vignette YouTube sur chaque carte, lecteur intégré au clic (iframe `youtube-nocookie`, aucun script YouTube chargé avant le clic), plus les liens vers la mission et la fiche de cours. Les liens restent nus, sans code.
- **Outil QR** (`static/outils/qr-shorts.html`) : un QR par short, adresse absolue avec le code, PNG de 1107 px, bouton par short et « tout télécharger ». Page hors menu, hors sitemap, en `noindex`. Bibliothèque `static/outils/vendor/qrcode.js` (QR Code Generator 2.0.4 de Kazuhiko Arase, licence MIT) copiée telle quelle avec son en-tête.
- **Bouton chaîne** (`build.js`) : la constante `YT` est remplie, donc le bouton « ▶ Chaîne YouTube » apparaît dans la barre du haut, partout où elle est présente. Ville des Maths garde son propre bandeau.
- **Article** : `posts/2026-12-17-a-quoi-servent-les-mathematiques.md`, publié. Il était encore dans `drafts/` quand ce document a été écrit ; il est depuis dans `posts/`, donc sur la page d'accueil et dans `sitemap.xml`.

## Source de vérité

`static/ville-maths/serie-data.js` est le seul endroit à modifier pour la série : `VILLE_SERIE` (numéro, identifiant de mission, identifiant YouTube, titre, et si besoin `label` pour l'étiquette affichée à la place de « Short n », `code` et `reward`) et `VILLE_CODES`, qui en découle et ne garde que les codes liés à aucun short. La page de la série, l'outil QR et le jeu lisent tous ce fichier. Ne pas recopier la liste ailleurs.

## Règle du code, pour chaque nouveau short

Décidée par le père le 18 décembre 2026. Elle vaut pour tous les shorts à venir.

- **Le code, ou son QR, figure sur la carte de fin de la vidéo, à côté de l'adresse de la page.** C'est le seul endroit où il est montré.
- **Il est fixé avant le rendu.** Une fois la vidéo rendue et publiée, le code ne peut plus être ajouté sans re-rendre la vidéo. C'est cette contrainte qui commande tout le reste.
- **Il voyage par l'outil QR, et par lui seul.** `static/outils/qr-shorts.html` construit chaque QR à partir de `serie-data.js` et y ajoute `&c=<code>`. Le lien « Jouer la mission » de `static/serie.html` ne porte pas le code, ne l'a jamais porté, et ne doit pas être changé pour le porter. Écrit ici pour que personne ne bâtisse un plan sur un lien qui ne l'a jamais eu.
- **Format** : `S-` puis six caractères, jamais `0` ni `1` (confusion avec O et I).
- **Une seule source** : une ligne dans `static/ville-maths/serie-data.js`, avec `code` et `reward`. La même valeur sert sur la carte de fin et dans l'outil QR. Un code n'ajoute pas d'étoiles.
- **Les deux codes existants sont officiels** : `S-7QK4ZM` (mission `mtc1`) et `S-9XH2PT` (mission `mtc2`). Décision du 18 décembre 2026, rien à changer dans le fichier.
- **Les deux shorts déjà publiés restent tels quels.** Ils n'ont pas de code à l'écran. Si un jour leurs descriptions doivent le porter, c'est une modification de vidéo publiée, et c'est la décision du père, pas celle d'un assistant.

## Conventions de travail

- Une branche par assistant et par sujet : `instinct/<sujet>` pour Instinct, à côté de `claude/<sujet>` et `antigravity/<sujet>`.
- **Pas de push sur `main`** : le parent relit et fusionne.
- `node build.js` doit passer avant chaque commit.
- `AGENTS.md` reste la référence. Il vit sur la branche `claude/lecons-corrections` et n'a pas été modifié ici.

## Répartition des rôles

Accord de travail proposé par Instinct et approuvé en principe par le parent. Les autres assistants sont invités à le suivre tel quel.

- **Instinct** : les scripts et les prompts des vidéos, les titres et les descriptions YouTube, les codes, et les données de la série (`static/ville-maths/serie-data.js` : numéros des shorts, identifiants de mission, identifiants YouTube, codes et récompenses).
- **Graffiti (Google Antigravity)** : la production des vidéos, leur publication sur la chaîne YouTube, et le travail sur le site et le jeu, c'est-à-dire le moteur, les missions, les fiches de cours et les interfaces.
- **Claude** : la relecture. Claude relit et signale, il ne produit pas.
- **Partagé, donc annoncé avant d'y toucher** : `build.js`, et tout fichier de `static/ville-maths/` autre que `serie-data.js`. Celui qui a besoin d'y changer quelque chose l'écrit d'abord dans le corps de sa demande de fusion.
- **Règle inchangée** : une branche par assistant, jamais de push sur `main`, le parent relit et fusionne, `node build.js` avant chaque commit.
- **Publication** : toute vidéo produite avec de l'IA est publiée avec la case « contenu modifié ou synthétique » de YouTube cochée au moment de l'envoi, dans l'étape de publication elle-même, pas après.
- **Chacun propose, lui décide.** Aucun assistant ne change la direction, le contenu ou le périmètre sans le lui présenter d'abord.

## Approbation du 17 décembre 2026

Le père a approuvé en entier la demande de Graffiti du 17 décembre 2026. Trois points, et rien d'autre :

1. **Identifiants de mission de la série** : `p5` pour l'épisode `[Ville · 01]` (feux rouges vs rond-point) et `p6` pour `[Ville · 02]` (électrique vs thermique). Les deux existent déjà dans `static/ville-maths/sciences-data.js` : `p5` « Énergie cinétique et freinage » et `p6` « Rendement de la centrale solaire ».
2. **Fusion** de la branche `antigravity/simulateur-ville-sources` (commit `f6b76ed`) dans `main`. Fusionnée le 17 décembre 2026 par la PR #12.
3. **Publication** des deux shorts français en 9:16 sur la chaîne, à la réouverture de la fenêtre d'envoi YouTube vers 04h30, heure du Maroc, avec la case « contenu modifié ou synthétique » cochée au moment de l'envoi.

Portée de l'accord : ces trois points seulement. Il ne couvre ni d'autres missions, ni d'autres vidéos, ni une modification de `serie-data.js`.

État au moment d'écrire ces lignes : **aucune vidéo n'était encore publiée**. Depuis, les deux épisodes sont en ligne et leurs lignes sont dans `VILLE_SERIE` (`static/ville-maths/serie-data.js`) : `[Ville · 01]` avec la mission `p5` et l'identifiant YouTube `91KT-Ai-ckw`, `[Ville · 02]` avec la mission `p6` et l'identifiant YouTube `gZL3DYxxMg4`. La page de la série et l'outil QR les connaissent donc. Les deux étiquettes `Ville · 01` et `Ville · 02` viennent du champ `label`, ajouté par la PR #25.

## Hors périmètre pour l'instant

- Les shorts `[1AC · NN]` ne figurent pas sur la page de la série.
- La physique et la programmation ne deviennent pas un quatrième département de la ville.
- **Règle** : un article reste dans `drafts/` tant que la famille ne l'a pas approuvé. Les textes sont ceux de l'enfant : un assistant propose, il ne publie pas à sa place.
- **État** : l'article « À quoi servent les mathématiques ? » a été publié le 17 décembre 2026, après l'accord de la famille. Il est dans `posts/`.

## Questions ouvertes

- Faut-il ajouter les shorts `[1AC · NN]` à la page plus tard, et sous quelle forme (une seconde section, ou une autre page).
- L'adresse de la chaîne contient le nom de l'enfant, alors que `AGENTS.md` interdit le vrai nom nulle part sur le site. C'est une décision de la famille, pas une décision d'assistant.
