# Voxe — site web (HTML/CSS/JS statique, déployé sur Vercel)

## Structure
- Pas de build ni de framework : scripts classiques, namespace global `Voxe`. Ordre de chargement : config.js, contenu.js, rendu.js, voxe-core.js, poste.js, puis le script de la page.
- `assets/js/contenu.js` contient TOUT le texte du site (`window.VOXE_CONTENU`) ; les pages s'y relient avec `data-c`, `data-c-ph` et `data-c-liste` (appliqués par rendu.js). Ne jamais écrire de texte en dur dans le HTML.
- `admin/` utilise des chemins absolus (`/assets/...`) pour que `/admin` fonctionne sur Vercel ; le panel exporte un nouveau contenu.js à committer.
- `assets/js/admin-acces.js` = empreinte PBKDF2 du mot de passe admin : ce n'est pas une vraie sécurité, ne jamais y mettre de secret.
- Mode démo quand `window.VOXE_API_URL` est vide (config.js) ; contrat API du moteur Python décrit dans le README.

## Thème
- Les couleurs qui s'inversent passent par des variables `--xxx-marque` (perle, nuit, blanc, taupe-doux, ligne, taupe-texte, encre) ; `:root[data-theme="sombre"]` réaffecte `--perle` / `--nuit` / etc.
- `.facade`, `.ecran`, `.connexion__poste`, `.sur-nuit`, `.pied` et `.telephone` remettent les couleurs de marque : ils ne changent pas de thème.
- Un script inline dans le `<head>` de chaque page pose `data-theme` (clé `voxe.theme`) : à ajouter dans toute nouvelle page. L'admin reste en clair.

## Extraits audio
- `Voxe.Lecteur.basculer(bouton, piste, duree)` ; si `preview_url` est absent, `Voxe.trouverExtrait` cherche l'extrait via l'API iTunes Search (fetch, puis JSONP en secours).

## Tester
- `python -m http.server 8000` puis http://localhost:8000
- Playwright avec Chrome (`--use-fake-device-for-media-stream`) pour le micro ; simuler `itunes.apple.com` avec `context.route`. Vérifier qu'il n'y a pas de débordement horizontal à 390 px (`scrollWidth`).

## Git / déploiement
- Dépôt privé `jules-bvn/voxe-site`, offre Vercel Hobby : un push d'un collaborateur extérieur n'est pas déployé automatiquement, Jules doit faire « Redeploy ».
- Sous Windows, en cas de « Repository not found » : `cmdkey /delete:git:https://github.com`.
- Ne jamais committer de clés ACRCloud ni de jetons : le moteur Python vit dans un dépôt privé à part (Secrets Hugging Face).

## Mini-jeux
- `jeux.html` + `assets/js/jeux-sources.js` (iTunes Search + LRCLIB + comparaison phonétique) + `assets/js/jeux.js` (4 jeux, 3 vues : choix / partie / fin). Règles des niveaux : objet `JEUX` dans jeux.js.
- Textes et styles (listes d'artistes) dans `contenu.js` → `jeux`, éditables dans l'admin (section « Mini-jeux »).
- Tests : simuler `itunes.apple.com`, `lrclib.net` et l'audio avec `context.route`, et `SpeechRecognition` avec `add_init_script` (headless n'a pas de vraie reconnaissance vocale).
- Toujours `git pull` avant de modifier : Jules pousse aussi sur le dépôt.
