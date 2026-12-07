/* Voxe — contenu publié du site.
 * Fichier généré par le panel admin (admin/). Pour publier une modification :
 * Admin → Publier → « Télécharger contenu.js », puis remplace ce fichier et fais un commit.
 * Dans les textes, un retour à la ligne crée un saut de ligne à l'affichage.
 */
window.VOXE_CONTENU = {
  "meta": {
    "titre": "Voxe — Chante-la, Voxe l'affiche",
    "description": "Fredonne un air ou chante trois mots mal compris : Voxe écoute la mélodie et les paroles, vérifie les paroles dans l'ordre, puis affiche le titre."
  },
  "nav": {
    "liens": [
      { "texte": "Comment il vérifie", "lien": "#verification" },
      { "texte": "Réglages", "lien": "#reglages" },
      { "texte": "Appli iPhone", "lien": "#appli" },
      { "texte": "Mini-jeux", "lien": "jeux.html" }
    ],
    "connexion": "Connexion",
    "inscription": "Créer un compte"
  },
  "hero": {
    "titre": "Chante-la.\nVoxe l'affiche.",
    "chapeau": "Un bout de mélodie ou trois mots mal compris suffisent. Voxe écoute les deux, vérifie les paroles dans l'ordre, puis affiche le titre.",
    "essai": "1 écoute sans compte",
    "mention": "Exemple d'affichage : morceau et artiste fictifs."
  },
  "exemple": {
    "titre": "Sous la pluie",
    "artiste": "Lino Vega",
    "score": 97,
    "source": "Mélodie + paroles",
    "paroles": "j'ai fait le tour de la ville",
    "passage": "1:12"
  },
  "preuve": {
    "titre": "Il compare ce que tu as chanté aux vraies paroles. Mot à mot, dans l'ordre.",
    "texte": "Voxe compare les sons, pas l'orthographe : « vile » et « ville » se prononcent pareil. Un morceau n'est donné comme sûr que si la suite de mots tient dans le bon ordre.",
    "libelleChante": "Ce que tu as chanté",
    "libelleReel": "Dans le morceau",
    "mots": [
      { "chante": "j'ai", "reel": "j'ai", "memeSon": false },
      { "chante": "fais", "reel": "fait", "memeSon": true },
      { "chante": "le", "reel": "le", "memeSon": false },
      { "chante": "tour", "reel": "tour", "memeSon": false },
      { "chante": "2", "reel": "de", "memeSon": true },
      { "chante": "la", "reel": "la", "memeSon": false },
      { "chante": "vile", "reel": "ville", "memeSon": true }
    ],
    "legendeIdentique": "Mot identique",
    "legendeSon": "Même son, écrit autrement",
    "verdict": "7 mots sur 7 alignés · réponse sûre"
  },
  "fredonne": {
    "ecran": "Na na na, nana na…",
    "infos": "Mélodie seule · 3 propositions · score faible masqué",
    "titre": "Pas de paroles en tête ? Fredonne.",
    "texte": "En mode Mélodie seule, Voxe compare la ligne mélodique. Si l'écoute est trop faible, il relance une analyse plus fine. Si ce n'est toujours pas sûr, il n'affiche rien plutôt que n'importe quoi."
  },
  "reglages": {
    "titre": "Tout se règle en un geste.",
    "intro": "Sur le site comme dans l'appli : les mêmes réglages, au même endroit.",
    "lignes": [
      { "cle": "Durée d'écoute", "valeur": "8, 12 ou 15 secondes, avec pause et reprise" },
      { "cle": "Langues", "valeur": "Français, anglais, espagnol, détectées automatiquement" },
      { "cle": "Pays", "valeur": "Principal (France, Angleterre, États-Unis, Espagne), un seul pays, ou le monde entier" },
      { "cle": "Artiste", "valeur": "Facultatif, pour affiner quand tu t'en souviens" },
      { "cle": "Versions", "valeur": "Live, remix, karaoké et reprises passent après l'original" },
      { "cle": "Corrections", "valeur": "Tu corriges les paroles comprises, Voxe retient ton argot" },
      { "cle": "Historique", "valeur": "Tes 80 dernières recherches et tes favoris, avec un compte" }
    ]
  },
  "appli": {
    "titre": "Sur iPhone, c'est une appli.",
    "texte": "Le même écran et les mêmes six touches de favoris, synchronisés avec ton compte. Sur ordinateur, c'est le site ; sur téléphone, l'appli."
  },
  "final": {
    "titre": "Le titre est sur le bout de ta langue ?",
    "boutonPrincipal": "Chanter sans compte",
    "boutonSecondaire": "Créer un compte"
  },
  "pied": {
    "liens": [
      { "texte": "Conditions d'utilisation", "lien": "#" },
      { "texte": "Confidentialité", "lien": "#" },
      { "texte": "Contact", "lien": "mailto:contact@voxe.example" }
    ],
    "copyright": "© 2026 Voxe"
  },
  "connexion": {
    "titre": "Connexion",
    "titreInscription": "Créer un compte",
    "ecranStatut": "De retour",
    "ecranTitre": "Ton historique t'attend",
    "ecranSous": "80 recherches gardées · 6 favoris",
    "ecranParoles": "sous la pluie, ville éteinte…",
    "ecranInfos": "Même compte sur le site et l'appli iPhone",
    "essaiTitre": "Juste une écoute, sans compte",
    "essaiTexte": "Le résultat s'affiche, mais rien n'est gardé.",
    "mention": "Exemple d'affichage : titres fictifs."
  },
  "ecoute": {
    "placeholderArtiste": "Tu te souviens de l'artiste ? Tape son nom",
    "placeholderParoles": "Chante, ou tape les paroles dont tu te souviens",
    "aide": "Mal compris ? Corrige le texte : Voxe retiendra la correction.",
    "note": "Les versions live, remix ou karaoké passent après l'original.",
    "pretTitre": "Appuie sur Chanter",
    "pretSous": "Chante ou fredonne près du micro"
  },
  "demo": {
    "transcription": "j'ai fait le tour de la ville",
    "resultats": [
      { "titre": "Sous la pluie", "artiste": "Lino Vega", "score": 97, "source": "Mélodie + paroles", "passage": "1:12", "certain": true },
      { "titre": "Ville éteinte", "artiste": "Kassim feat. Naëlle", "score": 81, "source": "Paroles", "passage": "0:48", "certain": false },
      { "titre": "Le tour", "artiste": "Moha D", "score": 54, "source": "Mélodie", "passage": "", "certain": false },
      { "titre": "Tour de ville (Remix)", "artiste": "Lino Vega, Sael", "score": 31, "source": "Mélodie", "passage": "", "certain": false }
    ]
  },
  "artistes": ["Gazo", "Ninho", "Jul", "Booba", "PNL", "Damso", "Hamza", "Maes", "Tiakola", "SDM", "Werenoi", "Bouss", "PLK", "SCH", "Niska", "Kaaris", "Nekfeu", "Orelsan", "Vald", "Laylow", "Freeze Corleone", "Aya Nakamura", "Soolking", "Lacrim", "Zola", "Koba LaD", "Leto", "Heuss L'Enfoiré", "Kalash Criminel", "Josman", "Luidji", "Dinos", "Alpha Wann", "Alonzo", "Soprano", "Gims", "Dadju", "Tayc", "Keblack", "Naza", "MHD", "Hornet La Frappe", "Sofiane", "Rohff", "Dosseh", "Gradur", "Rim'K", "13 Block", "Favé", "Kerchak", "Ziak", "La Mano 1.9", "Jungeli", "Yamê", "Central Cee", "Dave", "Stormzy", "Skepta", "Headie One", "Fredo", "Digga D", "Aitch", "J Hus", "M Huncho", "Nemzzz", "Ed Sheeran", "Drake", "Travis Scott", "Kendrick Lamar", "Future", "Young Thug", "Lil Baby", "21 Savage", "Metro Boomin", "Kanye West", "Playboi Carti", "Gunna", "Offset", "Quavo", "Lil Durk", "Kodak Black", "Pop Smoke", "Juice WRLD", "XXXTentacion", "Eminem", "50 Cent", "Snoop Dogg", "Rick Ross", "Nicki Minaj", "Cardi B", "SZA", "The Weeknd", "Post Malone", "Chris Brown", "Lil Uzi Vert", "A$AP Rocky", "J. Cole", "Don Toliver", "Bad Bunny", "Rosalía", "Quevedo", "Morad", "Myke Towers", "Eladio Carrión", "Rels B", "C. Tangana"],
  "jeux": {
    "titre": "Mini-jeux",
    "intro": "Blind test, paroles à compléter, pochettes à reconnaître et karaoké. Choisis ton style et ta difficulté : ton meilleur score reste dans ce navigateur.",
    "jeux": {
      "blind": {
        "nom": "Blind test",
        "description": "Un extrait démarre : trouve le titre avant qu'il s'arrête.",
        "regle": "Bonne réponse avant la fin : 100 pts, plus 10 par seconde restante. Trois bonnes d'affilée : les points comptent double."
      },
      "phrase": {
        "nom": "Complète la phrase",
        "description": "Une ligne de paroles, un mot manque. À toi de le retrouver.",
        "regle": "Voxe accepte ce qui se prononce pareil : « vile » compte comme « ville ». L'indice coûte 50 pts."
      },
      "cover": {
        "nom": "Trouve la cover",
        "description": "La pochette se dévoile petit à petit : reconnais l'album.",
        "regle": "La pochette se précise au fil des secondes. Plus tu réponds tôt, plus tu marques."
      },
      "karaoke": {
        "nom": "Karaoké",
        "description": "Les paroles défilent en rythme : chante, Voxe te note au micro.",
        "regle": "Chante les lignes affichées près du micro. Chaque mot reconnu compte : 100 % = 1 000 pts."
      }
    },
    "styles": [
      {
        "nom": "Rap FR",
        "artistes": "Ninho, Jul, Gazo, PNL, Damso, SCH, Booba, Niska, Tiakola, Werenoi, Hamza, Nekfeu, Orelsan, Vald, Laylow, Josman, Alonzo, Soprano, Leto, Koba LaD, Zola, Naps"
      },
      {
        "nom": "Rap US",
        "artistes": "Drake, Travis Scott, Kendrick Lamar, Future, Lil Baby, 21 Savage, J. Cole, Eminem, 50 Cent, Kanye West, Playboi Carti, Lil Uzi Vert, Post Malone, Pop Smoke, A$AP Rocky, Nicki Minaj"
      },
      {
        "nom": "Drill",
        "artistes": "Central Cee, Headie One, Digga D, Pop Smoke, Fivio Foreign, Kerchak, Ziak, Freeze Corleone, Gazo, Unknown T"
      },
      {
        "nom": "Pop",
        "artistes": "Dua Lipa, The Weeknd, Ed Sheeran, Taylor Swift, Billie Eilish, Harry Styles, Ariana Grande, Bruno Mars, Rihanna, Angèle, Lady Gaga, Miley Cyrus"
      },
      {
        "nom": "R&B",
        "artistes": "SZA, Chris Brown, Usher, Beyoncé, Frank Ocean, Brent Faiyaz, Tayc, Dadju, H.E.R., Summer Walker, Daniel Caesar"
      },
      {
        "nom": "Afro",
        "artistes": "Burna Boy, Wizkid, Rema, Tems, Davido, Asake, Aya Nakamura, Jungeli, Ayra Starr, CKay"
      },
      {
        "nom": "Reggaeton",
        "artistes": "Bad Bunny, J Balvin, Karol G, Feid, Daddy Yankee, Ozuna, Rauw Alejandro, Myke Towers, Anuel AA"
      },
      {
        "nom": "Rock",
        "artistes": "Arctic Monkeys, Imagine Dragons, Coldplay, Muse, Red Hot Chili Peppers, Nirvana, Linkin Park, Queen, Foo Fighters, The Killers"
      },
      {
        "nom": "Variété FR",
        "artistes": "Stromae, Indila, Céline Dion, Johnny Hallyday, Jean-Jacques Goldman, Zaz, Vianney, Calogero, Kendji Girac, Louane, Christophe Maé"
      },
      {
        "nom": "Années 2000",
        "artistes": "Eminem, Rihanna, Beyoncé, Sean Paul, Usher, The Black Eyed Peas, Diam's, 50 Cent, Shakira, Akon, Nelly Furtado"
      },
      {
        "nom": "Années 2010",
        "artistes": "Stromae, Gims, PNL, Drake, Adele, Sexion d'Assaut, Booba, Pharrell Williams, Sia, Avicii, Major Lazer"
      }
    ]
  },
  "couleurs": {
    "perle": "#F9F9F9",
    "taupe": "#A69585",
    "nuit": "#0A1F44",
    "taupe-doux": "#EEE9E4",
    "ligne": "#E3DED8",
    "taupe-texte": "#76675A",
    "encre": "#56617A",
    "nuit-profonde": "#06142F",
    "verre": "#081A3A",
    "eteint": "#1A2F5A",
    "clair": "#BDAFA2",
    "ombre": "#8C7B6C"
  }
};
