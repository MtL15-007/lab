# Consignes pour les assistants (Claude, Google Antigravity…)

Site de Taha : **Le Labo** (lab.laatigue.com). Site statique, construit par `build.js`, publié par GitHub Pages à chaque push sur `main`.

## Règles du site
- **Taha écrit le contenu.** Les articles (`posts/`, `posts-en/`) et les leçons sont ses textes. Un assistant peut corriger l'orthographe ou proposer, jamais réécrire à sa place.
- **Règle de la famille : « réfléchir d'abord, puis l'IA ».** Dans les outils d'aide (exercices, duel, espace d'étude), donner un indice avant la solution.
- **Confidentialité :** pas de vrai nom, âge, école, ville ni photo, nulle part (pages, images, métadonnées, dépôt).
- **Espace d'étude (`static/etude/`) :** les données sont chiffrées (`*.enc.json`). Ne jamais mettre de code, mot de passe ou texte en clair dans le dépôt.
- **Boîte à idées :** reste masquée tant que `IdeesClean.DEFAULT_URL` est vide (aperçu avec `?idees=apercu`). L'adresse du Worker Cloudflare est ajoutée par le parent, qui déploie lui-même les Workers.
- Avant tout commit : `node build.js` doit passer.

## Hors ligne
- `static/sw.js` + `static/manifest.webmanifest`. Pages et `.json` : réseau d'abord, copie en cache sinon. Fichiers fixes : cache d'abord, mise à jour en arrière-plan.
- La liste des fichiers gardés est **remplie automatiquement par `build.js`** (entre `PRECACHE:START` et `PRECACHE:END`, version = empreinte du contenu). Ne pas l'écrire à la main.
- Ne marchent pas sans Internet : les vidéos (`.mp4`), la boîte à idées (envoi) et les liens externes.

## Travailler à plusieurs assistants
- Une branche par assistant et par sujet : `claude/<sujet>`, `antigravity/<sujet>`.
- **Pas de push sur `main`.** Le parent relit et fusionne.
- Avant de commencer : récupérer la dernière version de `main` et lire le tableau ci-dessous.
- Mettre à jour le tableau en début et en fin de travail.

## Travaux en cours
| Branche | Assistant | Sujet | État |
|---|---|---|---|
| `claude/hors-ligne-et-lecons` | Claude | Mode hors ligne, page des leçons, codes résultat du duel, boîte à idées (masquée) | Repris dans `claude/lecons-corrections` (sa page des leçons est remplacée par celle de main) |
| `claude/lecons-corrections` | Claude | Corrections de la page des leçons de main (quiz, sections, labo de la tangente, nombre de fiches) + mode hors ligne de la branche précédente | À relire par le parent |
