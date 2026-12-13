# Boîte à idées de la Ville des Maths

Petit Cloudflare Worker gratuit qui reçoit les idées envoyées depuis le jeu.

Ce qui est gardé : la date (à la minute), le type (idée, erreur, ennui), le quartier de la ville et le texte.
Ce qui n'est jamais gardé : nom, compte, adresse IP, pays, appareil. Les adresses mail et les numéros
de téléphone sont retirés du texte avant l'envoi dans le jeu, puis encore une fois dans le Worker
(même code : `static/ville-maths/idees-clean.js`). Texte limité à 300 caractères, 300 idées par jour au plus.
Stockage : base Cloudflare D1 « ville-idees », table `idees`.

## Mise en route (une fois)

La base D1 « ville-idees » existe déjà avec sa table (voir `schema.sql`).

1. Dans Cloudflare : Workers & Pages → Create → Hello World, nom `ville-idees`, Deploy, puis Edit code :
   coller tout `worker.js` et Deploy (ou `node build.js && npx wrangler deploy`).
2. Settings → Bindings → Add → D1 database : nom de variable `DB`, base `ville-idees`.
   Dans Observability, laisser les journaux désactivés.
3. Mettre l'adresse du Worker suivie de `/idee` dans `IDEES_URL`, en haut du bloc « Boîte à idées »
   de `static/ville-maths/index.html`. Tant que `IDEES_URL` est vide, le bouton reste caché.

## Lire les idées

Aucune lecture publique. Dans Cloudflare, D1 → ville-idees → table `idees`, ou en SQL :
`SELECT date, cat, district, texte FROM idees WHERE date >= '2026-12-07' ORDER BY date;`
Rien n'est affiché dans le jeu.
