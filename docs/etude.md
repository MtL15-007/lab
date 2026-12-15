# Espace d’étude protégé par un code (https://lab.laatigue.com/etude/)

Page privée, **non indexée** (`noindex`), absente du menu et du sitemap : on y accède en connaissant l’adresse.

## Comment ça marche
- Le contenu (liste des leçons + jeux de révision en HTML) est **chiffré** (AES-256-GCM) dans `static/etude/data.enc.json`.
- Le code saisi est transformé par PBKDF2-SHA256 (600 000 tours) en clé qui ouvre une clé de contenu ; le déchiffrement se fait dans le navigateur (`etude.js`). Le code n’est **jamais** dans le dépôt, ni dans le site, ni envoyé à un serveur.
- Sans le bon code, le fichier `data.enc.json` est illisible, même si le dépôt est public.
- La progression (leçons, jeux) est enregistrée seulement dans le navigateur (localStorage). Rien n’est envoyé.
- Les jeux sont préparés par l’assistant de la famille : ils sont présentés comme tels, jamais comme une création de l’enfant.

## Changer le code ou le contenu
Les sources en clair (`content.json` et `games/*.html`) sont **hors dépôt** (dépôt public). Avec le dossier source :
```
node tools/etude-encrypt.js --gen                # propose un code de 20 caractères
ETUDE_CODES="CODE1,CODE2" node tools/etude-encrypt.js <dossier-source> static/etude/data.enc.json
```
Plusieurs codes possibles (séparés par une virgule) ; changer de code = relancer la commande, puis publier.
