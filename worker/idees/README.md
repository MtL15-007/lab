# Boîte à idées de la Ville des Maths

Petit Cloudflare Worker gratuit qui reçoit les idées envoyées depuis le jeu.

Ce qui est gardé : la date (à la minute), le type (idée, erreur, ennui), le quartier de la ville et le texte.
Ce qui n'est jamais gardé : nom, compte, adresse IP, pays, appareil. Les adresses mail et les numéros
de téléphone sont retirés du texte avant l'envoi dans le jeu, puis encore une fois dans le Worker
(même code : `static/ville-maths/idees-clean.js`). Texte limité à 300 caractères, 300 idées par jour au plus.

## Mise en route (une fois)

1. `npx wrangler kv namespace create IDEES` puis copier l'id dans `wrangler.toml`.
2. `npx wrangler secret put CLE_LECTURE` (une longue phrase secrète, pour lire les idées).
3. `node build.js && npx wrangler deploy`.
4. Mettre l'adresse du Worker suivie de `/idee` dans `IDEES_URL`, en haut du bloc « Boîte à idées »
   de `static/ville-maths/index.html`. Tant que `IDEES_URL` est vide, le bouton reste caché.

## Lire les idées

`GET /idees` avec l'en-tête `Authorization: Bearer <CLE_LECTURE>` (option `?depuis=2026-12-07`).
Les idées sont aussi visibles dans le tableau de bord Cloudflare, espace KV « IDEES », clés `i:…`.
Rien n'est affiché publiquement dans le jeu.
