# Voxe — site web (PC)

Site statique HTML/CSS/JS, sans framework ni étape de build. Il comporte trois pages :

| Page | Rôle |
|---|---|
| `index.html` | Accueil. Le poste (écran, bouton Écouter, réglages, touches 1–6, artiste) fonctionne vraiment : on a droit à 1 écoute sans compte. |
| `connexion.html` | Connexion par email, Apple ou Google ; `?mode=inscription` affiche la création de compte. |
| `ecouter.html` | Appli web connectée : onglets Écouter, Historique et Favoris. |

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
