# Voxe — site web (PC)

Site statique HTML/CSS/JS, sans framework ni étape de build. Il comporte trois pages :

| Page | Rôle |
|---|---|
| `index.html` | Accueil. Le poste (écran, bouton Chanter, réglages, touches 1–6, artiste) fonctionne vraiment : on a droit à 1 écoute sans compte. |
| `connexion.html` | Connexion par email, Apple ou Google ; `?mode=inscription` affiche la création de compte. |
| `jeux.html` | Mini-jeux : blind test, complète la phrase, trouve la cover, karaoké (style + difficulté, 10 manches, records dans le navigateur). |
| `ecouter.html` | Appli web connectée : onglets Chanter, Historique et Favoris. |

## Lancer en local

```bash
cd voxe-site
python -m http.server 8000
# puis ouvrir http://localhost:8000
```

Le micro ne marche que sur `http://localhost` ou en HTTPS. En ouvrant simplement le fichier par double-clic, le site s'affiche mais le navigateur bloque le micro.

## Mode démonstration / mode réel

- **Démonstration** (par défaut) : `assets/js/config.js` contient `window.VOXE_API_URL = ""`. Le micro enregistre et l'onde suit ta voix, mais les résultats sont fictifs.
- **Réel** : mets l'adresse de ton serveur dans `assets/js/config.js`, par exemple `window.VOXE_API_URL = "http://localhost:8000"`.

## Contrat d'API attendu (à exposer depuis le moteur Python de Jules.txt)

Le moteur (`rechercher_melodie_approfondie`, `transcrire_paroles`, `rechercher_par_paroles`, `fusionner_resultats`, `filtrer_resultats`) peut être exposé tel quel avec FastAPI. Les endpoints attendus :

### `POST /api/identifier` (multipart/form-data)
| Champ | Valeur |
|---|---|
| `audio` | enregistrement du micro (webm/opus) : à convertir en WAV 16 kHz mono avant `optimiser_audio` |
| `mode` | `melodie-paroles` ou `melodie` |
| `duree` | `8`, `12` ou `15` |
| `pays` | `principal`, `france`, `angleterre`, `etats-unis`, `espagne`, `monde` (correspond à `LANGUES_PAYS`) |
| `artiste` | texte libre, facultatif (`artiste_cible`) |

Réponse :
```json
{
  "transcription": "j'ai fait le tour de la ville",
  "resultats": [
    { "titre": "…", "artiste": "…", "score": 97, "source": "Mélodie + paroles",
      "certain": true, "offset_ms": 72000, "preview_url": "https://…", "version_speciale": false }
  ]
}
```
`resultats` est déjà trié (comme `_preparer_et_afficher`), 10 au maximum. Le premier s'affiche sur l'écran, les suivants dans la liste.

### `POST /api/paroles` (JSON)
`{ "texte": "...", "transcription_brute": "...", "pays": "principal", "artiste": "" }` renvoie la même réponse. Le serveur appelle `rechercher_par_paroles`, puis `memoriser_correction_utilisateur` si le texte diffère de la transcription brute.

### `GET /api/artistes?q=li`
Renvoie un tableau de noms : suggestions Deezer à faire passer par le serveur, car l'API Deezer ne répond pas directement aux navigateurs.

Le site envoie les cookies (`credentials: "include"`). Pense à autoriser l'origine du site dans le CORS du serveur.

## Panel admin (`/admin`)

Ouvre `http://localhost:8000/admin/` (ou `https://ton-site/admin/`) et connecte-toi avec l'email et le mot de passe admin.

- **Ce qu'on peut modifier** : tous les textes des pages, les liens du menu et du pied de page, la démonstration mot à mot, les lignes « Réglages » (ajouter, supprimer, réordonner), le morceau d'exemple, les résultats de démonstration, la liste d'artistes proposés, les couleurs, et l'email et le mot de passe admin.
- **Brouillon** : chaque modification est gardée automatiquement dans le navigateur. La case « Aperçu sur le site » affiche le brouillon sur le site, dans ce navigateur uniquement.
- **Publier** : clique sur « Télécharger contenu.js », remplace `assets/js/contenu.js` par ce fichier, puis fais un commit et un push. Vercel redéploie tout seul.
- **Changer le mot de passe** : section Accès admin, puis « Générer admin-acces.js » ; remplace `assets/js/admin-acces.js` par le fichier généré et fais un commit.

⚠️ Sans serveur, cette connexion est un verrou de confort, pas une vraie sécurité : le code est lisible dans le navigateur, et le panel ne peut rien publier en ligne sans commit. Avant d'ouvrir le site au public, il faut une authentification et un enregistrement côté serveur (Vercel Functions + base de données, ou Supabase).

## Comptes

`assets/js/connexion.js` valide le formulaire et ouvre une **session locale de démonstration** (localStorage). Pour la production :
- remplacer la pause dans `submit` par l'appel à ton backend d'auth (ou Supabase Auth) ;
- brancher « Continuer avec Apple » sur *Sign in with Apple JS* et « Continuer avec Google » sur *Google Identity Services*, avec leurs boutons officiels (obligatoires selon leurs chartes) ;
- stocker historique, favoris et touches côté serveur pour les synchroniser avec l'appli iPhone. Ils sont aujourd'hui dans le localStorage (`voxe.historique`, `voxe.favoris`, `voxe.touches`).

## Détails

- Touches 1–6 : un clic affiche le morceau rangé, un appui long (ou Maj + clic) range le morceau affiché.
- Historique limité à 80 entrées, comme dans l'appli.
- Accessibilité : navigation au clavier (onglets aux flèches, autocomplétion aux flèches + Entrée), focus visibles, `prefers-reduced-motion` respecté.
- Police Montserrat auto-hébergée (`assets/fonts`, licence OFL) : aucun appel à Google Fonts.
- Les morceaux de démonstration (« Sous la pluie », « Lino Vega »…) sont fictifs.

## Thème clair / sombre

Bouton soleil/lune en haut de chaque page. Sans choix, le site suit le réglage du système ; le choix est gardé dans le navigateur (`voxe.theme`). Le poste (façade taupe + écran), les bandes nuit, le pied et la maquette iPhone gardent leurs couleurs dans les deux thèmes. Le panel admin reste en clair.

## Extraits audio

Chaque résultat (y compris celui affiché sur l'écran) a un bouton ▶. Si le moteur renvoie `preview_url`, c'est lui qui est joué ; sinon le site cherche l'extrait de 30 s d'Apple Music via l'API iTunes Search (gratuite, sans clé) à partir du titre et de l'artiste, et le coupe à 8/12/15 s selon le réglage.

## Mini-jeux (`jeux.html`)

- **Sources, sans clé ni serveur** : titres, extraits de 30 s et pochettes via l'API iTunes Search d'Apple (`jeux-sources.js`, repli JSONP si besoin) ; paroles via LRCLIB (API ouverte, CORS autorisé). Les réponses sont mises en cache pour la session.
- **Styles** : chaque style = une liste d'artistes, réglable dans l'admin (section « Mini-jeux »). Apple limite à ~20 recherches par minute : une partie interroge 10 artistes au plus.
- **Niveaux** : définis dans `JEUX` en haut de `jeux.js` (nombre de choix, durée d'extrait, temps, flou/mosaïque, lignes de karaoké).
- **Points** : 100 + 10 par seconde restante, ×2 à partir de 3 bonnes d'affilée, indice −50. Karaoké : % de mots reconnus × 10.
- **Karaoké** : reconnaissance vocale du navigateur (Web Speech API : Chrome, Edge, Safari ; pas Firefox). Les paroles défilent avec les temps de LRCLIB ; Voxe compare ce qu'il entend aux paroles, mot à mot et « au son » (`J.aligner`).
- **Réponses écrites** : tolèrent fautes de frappe et homophones (`J.correspond`, `J.phonetique`).
- Records et dernières parties : `localStorage` (`voxe.jeux.records`, `voxe.jeux.parties`).
