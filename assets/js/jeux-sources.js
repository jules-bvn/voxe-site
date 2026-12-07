/* Voxe — mini-jeux : d'où viennent les titres, et comment on compare les réponses.
 * - Titres, extraits de 30 s et pochettes : API iTunes Search d'Apple (gratuite, sans clé).
 * - Paroles (synchronisées si possible) : LRCLIB (gratuite, sans clé).
 * Les artistes de chaque style se règlent dans l'admin (section « Mini-jeux »).
 */
(function () {
  "use strict";
  const Voxe = (window.Voxe = window.Voxe || {});
  const J = (Voxe.Jeux = Voxe.Jeux || {});

  /* ---------------- Utilitaires ---------------- */
  J.melanger = (t) => { const a = t.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  J.hasard = (t) => t[Math.floor(Math.random() * t.length)];
  const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

  function jsonp(url, delai = 8000) {
    return new Promise((ok, ko) => {
      const nom = "voxeJeux" + Math.random().toString(36).slice(2);
      const sc = document.createElement("script");
      const fin = () => { delete window[nom]; sc.remove(); clearTimeout(t); };
      const t = setTimeout(() => { fin(); ko(new Error("délai")); }, delai);
      window[nom] = (d) => { fin(); ok(d); };
      sc.src = url + "&callback=" + nom; sc.onerror = () => { fin(); ko(new Error("réseau")); };
      document.head.appendChild(sc);
    });
  }
  async function json(url, delai = 8000) {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), delai);
    try { const r = await fetch(url, { signal: ctrl.signal }); if (r.status === 404) return null; if (!r.ok) throw new Error("HTTP " + r.status); return await r.json(); }
    finally { clearTimeout(t); }
  }
  const cache = {
    lire(k) { try { const v = sessionStorage.getItem("voxe.jeux." + k); return v ? JSON.parse(v) : undefined; } catch (e) { return undefined; } },
    ecrire(k, v) { try { sessionStorage.setItem("voxe.jeux." + k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ---------------- Comparaison des réponses ---------------- */
  const norm = (s) => (Voxe.normaliser ? Voxe.normaliser(s) : String(s || "").toLowerCase());
  // Enlève ce qui ne fait pas partie du nom : (feat. …), [Remix], « - Single », « - EP »…
  J.nettoyerTitre = (s) => String(s || "")
    .replace(/\s*[([][^)\]]*(feat|ft\.|with|avec|remaster|version|edit|live|bonus|deluxe|explicit|clean)[^)\]]*[)\]]/gi, "")
    .replace(/\s+-\s+(single|ep|deluxe.*|remaster.*|radio edit|.*version)$/i, "")
    .replace(/\s+(feat\.?|ft\.)\s.*$/i, "")
    .trim();

  // Clé phonétique simple (pensée pour le français, tolère l'anglais) : « vile » = « ville », « fé » = « fait ».
  J.phonetique = (mot) => {
    let m = norm(mot).replace(/\s+/g, "");
    if (!m) return "";
    m = m.replace(/ph/g, "f").replace(/qu/g, "k").replace(/ck/g, "k").replace(/c(?=[eiy])/g, "s").replace(/c/g, "k")
      .replace(/g(?=[eiy])/g, "j").replace(/gu/g, "g").replace(/x/g, "ks").replace(/y/g, "i").replace(/z/g, "s").replace(/w/g, "v")
      .replace(/h/g, "").replace(/eau|au/g, "o").replace(/ai|ei/g, "e").replace(/ou|oo/g, "u").replace(/an|en|am|em/g, "a").replace(/on|om/g, "o");
    m = m.replace(/(ent|es|e|s|t|d|x)$/, "").replace(/(.)\1+/g, "$1");
    return m || norm(mot);
  };

  function distance(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prec = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prec[j] + 1, cur[j - 1] + 1, prec[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prec = cur;
    }
    return prec[n];
  }
  const ressemblance = (a, b) => { const l = Math.max(a.length, b.length); return l ? 1 - distance(a, b) / l : 1; };

  // Un mot chanté ou tapé correspond-il au mot attendu ?
  J.memeMot = (a, b) => {
    const x = norm(a), y = norm(b);
    if (!x || !y) return false;
    if (x === y || J.phonetique(x) === J.phonetique(y)) return true;
    return Math.min(x.length, y.length) >= 5 && distance(x, y) <= 1;
  };

  // Réponse tapée pour un titre ou un album : on accepte les fautes de frappe et ce qui se prononce pareil.
  J.correspond = (saisie, attendu) => {
    const s = norm(J.nettoyerTitre(saisie)), a = norm(J.nettoyerTitre(attendu));
    if (!s || !a) return false;
    if (s === a) return true;
    const ps = s.split(" ").map(J.phonetique).join(" "), pa = a.split(" ").map(J.phonetique).join(" ");
    if (ps === pa) return true;
    const seuil = a.length <= 4 ? 0.75 : 0.8;
    if (ressemblance(s, a) >= seuil || ressemblance(ps, pa) >= 0.85) return true;
    // « Tour de ville » pour « Le tour de la ville » : la saisie couvre l'essentiel du titre
    const mots = a.split(" ").filter((m) => m.length > 2), dits = s.split(" ");
    return mots.length >= 3 && mots.filter((m) => dits.some((d) => J.memeMot(d, m))).length / mots.length >= 0.8;
  };

  // Alignement chanté / attendu (plus longue sous-suite commune, mots comparés par le son).
  J.aligner = (chantes, attendus) => {
    const m = chantes.length, n = attendus.length;
    const t = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      t[i][j] = J.memeMot(chantes[i - 1], attendus[j - 1]) ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
    const trouves = new Array(n).fill(false);
    let i = m, j = n;
    while (i > 0 && j > 0) {
      if (J.memeMot(chantes[i - 1], attendus[j - 1]) && t[i][j] === t[i - 1][j - 1] + 1) { trouves[j - 1] = true; i--; j--; }
      else if (t[i - 1][j] >= t[i][j - 1]) i--; else j--;
    }
    return trouves;
  };
  J.mots = (ligne) => String(ligne || "").split(/[\s ]+/).map((m) => m.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "")).filter(Boolean);

  /* ---------------- Titres : Apple Music (iTunes Search) ---------------- */
  const VERSIONS = /\b(remix|live|instrumental|karaok|acapella|a cappella|acoustic|acoustique|slowed|sped up|reverb|version|edit|interlude|skit|intro|outro)\b/i;

  const versTitre = (r) => ({
    id: r.trackId, titre: J.nettoyerTitre(r.trackName), artiste: r.artistName, album: J.nettoyerTitre(r.collectionName || ""),
    pochette: (r.artworkUrl100 || "").replace(/\/\d+x\d+bb\./, "/600x600bb."), preview: r.previewUrl,
    duree: Math.round((r.trackTimeMillis || 0) / 1000), lien: r.trackViewUrl || "", explicite: r.trackExplicitness === "explicit",
  });

  // Recherche libre (karaoké « je choisis ma chanson ») : titre et/ou artiste
  J.rechercher = async (q) => {
    q = String(q || "").trim(); if (q.length < 2) return [];
    const k = "recherche." + norm(q);
    const deja = cache.lire(k); if (deja) return deja;
    const url = "https://itunes.apple.com/search?" + new URLSearchParams({ term: q, media: "music", entity: "song", limit: "15", country: "FR" });
    let d;
    try { d = await json(url); } catch (e) { d = await jsonp(url); }
    const vus = new Set();
    const res = ((d && d.results) || [])
      .filter((r) => r.kind === "song" && r.trackName && !/\b(karaok|instrumental)\b/i.test(r.trackName))
      .map(versTitre)
      .filter((t) => { const c = norm(t.titre) + "|" + norm(t.artiste); if (vus.has(c)) return false; vus.add(c); return true; });
    cache.ecrire(k, res);
    return res;
  };

  async function chercherArtiste(artiste) {
    const k = "itunes." + norm(artiste);
    const deja = cache.lire(k); if (deja) return deja;
    const url = "https://itunes.apple.com/search?" + new URLSearchParams({ term: artiste, media: "music", entity: "song", attribute: "artistTerm", limit: "40", country: "FR" });
    let d;
    try { d = await json(url); } catch (e) { d = await jsonp(url); }
    const cible = norm(artiste);
    const vus = new Set();
    const titres = ((d && d.results) || [])
      .filter((r) => r.kind === "song" && r.previewUrl && r.trackName && norm(r.artistName).includes(cible) && !VERSIONS.test(r.trackName))
      .map(versTitre)
      .filter((t) => { const c = norm(t.titre) + "|" + norm(t.artiste); if (vus.has(c)) return false; vus.add(c); return true; });
    titres.forEach((t, i) => (t.rang = i)); // l'ordre d'Apple suit à peu près la popularité
    cache.ecrire(k, titres);
    return titres;
  }

  // Tranche de popularité par niveau
  const TRANCHES = { facile: [0, 8], moyen: [0, 16], difficile: [4, 30], expert: [10, 40] };

  /**
   * Réserve de titres pour une partie.
   * @param {object} o  styles: [{nom, artistes, langue}], niveau, besoin (nombre de titres voulus)
   */
  J.reserve = async (o) => {
    const artistes = J.melanger([...new Set(o.styles.flatMap((s) => J.listeArtistes(s.artistes)))]);
    if (!artistes.length) throw new Error("Aucun artiste dans ces styles (à régler dans l'admin).");
    const [de, a] = TRANCHES[o.niveau] || TRANCHES.moyen;
    // Apple limite à ~20 recherches par minute : 10 artistes au plus, sauf si les résultats manquent.
    const pris = [], tous = [];
    const n = Math.min(artistes.length, 10);
    const parArtiste = Math.max(3, Math.ceil(o.besoin / n));
    for (let i = 0; i < artistes.length && i < 14 && (i < n || pris.length < o.besoin); i++) {
      let liste = [];
      try { liste = await chercherArtiste(artistes[i]); } catch (e) { continue; }
      tous.push(...liste);
      const tranche = liste.filter((t) => t.rang >= de && t.rang < a);
      pris.push(...J.melanger(tranche.length >= 3 ? tranche : liste).slice(0, parArtiste));
    }
    if (pris.length < 4) throw new Error("Pas assez de titres trouvés. Vérifie ta connexion ou choisis d'autres styles.");
    return { titres: J.melanger(pris), tous };
  };
  J.listeArtistes = (v) => (Array.isArray(v) ? v : String(v || "").split(/[,\n]/)).map((s) => s.trim()).filter(Boolean);

  /* ---------------- Paroles : LRCLIB ---------------- */
  J.paroles = async (t) => {
    const k = "lrc." + t.id;
    const deja = cache.lire(k); if (deja !== undefined) return deja;
    let d = null;
    try {
      const q = { track_name: t.titre, artist_name: t.artiste.split(/,|&| feat/i)[0].trim() };
      if (t.album) q.album_name = t.album;
      if (t.duree) q.duration = String(t.duree);
      d = await json("https://lrclib.net/api/get?" + new URLSearchParams(q));
      if (!d || (!d.plainLyrics && !d.syncedLyrics)) {
        const r = await json("https://lrclib.net/api/search?" + new URLSearchParams({ track_name: q.track_name, artist_name: q.artist_name }));
        d = (Array.isArray(r) ? r : []).find((x) => x.syncedLyrics) || (Array.isArray(r) ? r[0] : null) || null;
      }
    } catch (e) { d = null; }
    const res = d && !d.instrumental ? { lignes: lireLRC(d.syncedLyrics), texte: d.plainLyrics || "" } : null;
    if (res && !res.texte && res.lignes.length) res.texte = res.lignes.map((l) => l.texte).join("\n");
    cache.ecrire(k, res);
    return res;
  };
  function lireLRC(lrc) {
    const out = [];
    for (const l of String(lrc || "").split(/\r?\n/)) {
      const m = l.match(/^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/); if (!m) continue;
      const texte = m[3].trim(); out.push({ t: Number(m[1]) * 60 + Number(m[2]), texte });
    }
    out.forEach((l, i) => (l.fin = out[i + 1] ? out[i + 1].t : l.t + 4));
    return out.filter((l) => l.texte);
  }

  // Prépare jusqu'à `besoin` titres qui ont des paroles (3 recherches en parallèle), en signalant l'avancement.
  J.avecParoles = async (titres, besoin, filtre, surAvance) => {
    const ok = []; let i = 0;
    const suivant = async () => {
      while (ok.length < besoin && i < titres.length) {
        const t = titres[i++];
        const p = await J.paroles(t);
        if (p && filtre(p, t) && ok.length < besoin) { ok.push({ titre: t, paroles: p }); surAvance && surAvance(ok.length, besoin); }
        await attendre(60);
      }
    };
    await Promise.all([suivant(), suivant(), suivant()]);
    return ok;
  };

  // Mots-outils qu'on ne fait pas deviner
  J.MOTS_OUTILS = new Set("le la les un une des de du et ou mais donc car ni que qui quoi dont je tu il elle on nous vous ils elles me te se ma ta sa mon ton son mes tes ses nos vos leur leurs ce cet cette ces au aux en dans sur sous avec pour par pas plus ne y a est suis es sont ai as the a an and or but of to in on at for with my your his her our their you me him them it is are was be i we they this that oh yeah ouais hey na la".split(" "));
})();
