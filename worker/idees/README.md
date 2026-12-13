# Boîte à idées anonyme — Le Labo & Ville des Maths

Petit Cloudflare Worker gratuit qui reçoit les idées envoyées depuis *Ville des Maths 3D* et depuis toutes les pages de *Le Labo*.

- **Ce qui est gardé :** la date (à la minute), le type (`idee`, `erreur`, `ennui`), le quartier ou la section (`centre`… ou `site:mots-fleches`…), et le texte nettoyé.
- **Ce qui n’est jamais gardé :** nom, compte, adresse IP, pays, appareil, cookies, journaux Cloudflare (`observability: false`).
- **Nettoyage automatique (client + serveur via `static/ville-maths/idees-clean.js`) :** retire les adresses e-mail (y compris `(at)` / `arobase`), les numéros de téléphone (8+ chiffres latins ou arabes `٠-٩`), les liens web (`http`, `www`, `discord.gg`, `t.me`…) et les pseudos `@utilisateur`.
- **Anti-spam sans traçage :** champ pot de miel (`hp`), rejet silencieux des doublons dans l’heure, et plafond de 300 messages par jour.
- **Stockage :** base Cloudflare D1 `ville-idees`, table `idees`, **sans aucune lecture publique**.

## Mise en route (une fois)

1. Construire `worker.js` : `node worker/idees/build.js`
2. Déployer le Worker `ville-idees` sur Cloudflare (avec binding D1 `DB` → `ville-idees` et Observability désactivé).
3. Mettre l’URL du Worker suivie de `/idee` dans `DEFAULT_URL` en haut de `static/ville-maths/idees-clean.js`.
   - Tant que `DEFAULT_URL` est vide (`''`), le bouton reste caché en production.
   - Pour tester sans rien envoyer, ajouter `?idees=apercu` à l’adresse de n’importe quelle page du site.

## Lire les idées (parent superviseur uniquement)

Dans Cloudflare → D1 → `ville-idees` → table `idees` :
```sql
SELECT date, cat, district, texte FROM idees ORDER BY date DESC LIMIT 50;
```
