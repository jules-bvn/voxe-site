/* Voxe — cœur partagé (scripts classiques : le site s'ouvre aussi en double-cliquant sur un fichier HTML). */
(function () {
  "use strict";

  const Voxe = (window.Voxe = window.Voxe || {});

  /* ------------------------------------------------------------------
   * Configuration
   * Renseigne l'URL du serveur Voxe (moteur Python) dans config.js :
   *   window.VOXE_API_URL = "https://api.mon-voxe.fr";
   * Sans URL, le site tourne en mode démonstration (résultats fictifs).
   * ------------------------------------------------------------------ */
  Voxe.config = {
    apiUrl: (window.VOXE_API_URL || "").replace(/\/$/, ""),
    get demo() { return !this.apiUrl; },
  };

  /* ---------------- Icônes (sprite injecté une fois) ---------------- */
  const ICONES = {
    micro: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
    lecture: '<polygon points="6 3 20 12 6 21 6 3"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    etoile: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
    recherche: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    fermer: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    droite: '<path d="m9 18 6-6-6-6"/>',
    fleche: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    historique: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    recommencer: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    corbeille: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    lune: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    jeux: '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>',
    son: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    muet: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
    sortie: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  };
  function injecterSprite() {
    if (document.getElementById("voxe-sprite")) return;
    const symboles = Object.entries(ICONES).map(([id, d]) => `<symbol id="i-${id}" viewBox="0 0 24 24">${d}</symbol>`).join("");
    document.body.insertAdjacentHTML("afterbegin", `<svg id="voxe-sprite" width="0" height="0" style="position:absolute" aria-hidden="true">${symboles}</svg>`);
  }
  Voxe.icone = (id, cls = "") => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${id}"></use></svg>`;

  /* ---------------- Utilitaires ---------------- */
  Voxe.$ = (sel, el = document) => el.querySelector(sel);
  Voxe.$$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  Voxe.echapper = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  Voxe.normaliser = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  Voxe.cle = (p) => Voxe.normaliser(p.titre) + "|" + Voxe.normaliser(p.artiste);
  Voxe.temps = (ms) => { if (!ms || ms <= 0) return ""; const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  Voxe.reduireAnimations = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let toastTimer;
  Voxe.toast = (texte) => {
    let t = Voxe.$(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = texte; t.classList.add("visible");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("visible"), 3200);
  };

  /* ---------------- Thème clair / sombre ----------------
   * Le choix est gardé dans ce navigateur ; sans choix, on suit le réglage du système.
   * Un petit script dans le <head> de chaque page pose data-theme avant l'affichage (pas de flash).
   */
  Voxe.Theme = {
    cle: "voxe.theme",
    choisi() { try { const t = localStorage.getItem(this.cle); return t === "clair" || t === "sombre" ? t : null; } catch (e) { return null; } },
    systeme() { return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "sombre" : "clair"; },
    actuel() { return document.documentElement.dataset.theme || this.choisi() || this.systeme(); },
    poser(t, garder) {
      document.documentElement.dataset.theme = t;
      if (garder) { try { localStorage.setItem(this.cle, t); } catch (e) {} }
      Voxe.$$("[data-theme-bascule]").forEach((b) => this.peindre(b));
    },
    peindre(b) {
      const sombre = this.actuel() === "sombre";
      b.innerHTML = Voxe.icone(sombre ? "soleil" : "lune");
      b.setAttribute("aria-label", sombre ? "Passer en mode clair" : "Passer en mode sombre");
      b.title = sombre ? "Mode clair" : "Mode sombre";
    },
    monter() {
      if (document.body.classList.contains("admin")) return; // le panel admin reste en clair
      this.poser(this.actuel(), false);
      Voxe.$$("[data-theme-bascule]").forEach((b) => {
        if (b.dataset.themeBranche) return; b.dataset.themeBranche = "1";
        b.addEventListener("click", () => this.poser(this.actuel() === "sombre" ? "clair" : "sombre", true));
      });
      if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (!this.choisi()) this.poser(this.systeme(), false); });
    },
  };

  /* ---------------- Stockage local (try/catch : peut être indisponible) ---------------- */
  const lire = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage plein ou bloqué */ } };

  Voxe.store = {
    session: () => lire("voxe.session", null),
    ouvrirSession: (s) => ecrire("voxe.session", s),
    fermerSession: () => { try { localStorage.removeItem("voxe.session"); } catch (e) {} },

    historique: () => lire("voxe.historique", []),
    ajouterHistorique(pistes) {
      if (!pistes.length) return;
      const date = new Date().toISOString();
      let h = this.historique();
      for (const p of pistes.slice(0, 3).reverse()) {
        h = h.filter((x) => Voxe.cle(x) !== Voxe.cle(p));
        h.unshift({ titre: p.titre, artiste: p.artiste, score: p.score, source: p.source, preview_url: p.preview_url || "", offset_ms: p.offset_ms || 0, date });
      }
      ecrire("voxe.historique", h.slice(0, 80)); // l'appli garde les 80 dernières recherches
    },
    retirerHistorique(cle) { ecrire("voxe.historique", this.historique().filter((x) => Voxe.cle(x) !== cle)); },
    viderHistorique() { const favs = new Set(this.favoris().map(Voxe.cle)); ecrire("voxe.historique", this.historique().filter((x) => favs.has(Voxe.cle(x)))); },

    favoris: () => lire("voxe.favoris", []),
    estFavori(p) { return this.favoris().some((x) => Voxe.cle(x) === Voxe.cle(p)); },
    basculerFavori(p) {
      let f = this.favoris(); const k = Voxe.cle(p);
      if (f.some((x) => Voxe.cle(x) === k)) f = f.filter((x) => Voxe.cle(x) !== k);
      else f.unshift({ titre: p.titre, artiste: p.artiste, score: p.score, source: p.source, preview_url: p.preview_url || "", date: new Date().toISOString() });
      ecrire("voxe.favoris", f); return f.some((x) => Voxe.cle(x) === k);
    },

    touches: () => { const t = lire("voxe.touches", null); return Array.isArray(t) && t.length === 6 ? t : [null, null, null, null, null, null]; },
    enregistrerTouche(i, piste) { const t = this.touches(); t[i] = piste ? { titre: piste.titre, artiste: piste.artiste, score: piste.score, source: piste.source, paroles: piste.paroles || "", offset_ms: piste.offset_ms || 0, preview_url: piste.preview_url || "" } : null; ecrire("voxe.touches", t); return t; },

    reglages: () => Object.assign({ mode: "melodie-paroles", duree: 12, pays: "principal", volume: 80, volumeAvantMuet: 80 }, lire("voxe.reglages", {})),
    enregistrerReglages(r) { ecrire("voxe.reglages", Object.assign(this.reglages(), r)); },

    essaiUtilise: () => lire("voxe.essai", false),
    marquerEssai: () => ecrire("voxe.essai", true),
  };

  /* ---------------- Artistes (autocomplétion locale, reprise de l'appli) ---------------- */
  const ARTISTES_DEFAUT = ["Gazo", "Ninho", "Jul", "Booba", "PNL", "Damso", "Hamza", "Maes", "Tiakola", "SDM", "Werenoi", "Bouss", "PLK", "SCH", "Niska", "Kaaris", "Nekfeu", "Orelsan", "Vald", "Laylow", "Freeze Corleone", "Aya Nakamura", "Soolking", "Lacrim", "Zola", "Koba LaD", "Leto", "Heuss L'Enfoiré", "Kalash Criminel", "Josman", "Luidji", "Dinos", "Alpha Wann", "Alonzo", "Soprano", "Gims", "Dadju", "Tayc", "Keblack", "Naza", "MHD", "Hornet La Frappe", "Sofiane", "Rohff", "Dosseh", "Gradur", "Rim'K", "13 Block", "Favé", "Kerchak", "Ziak", "La Mano 1.9", "Jungeli", "Yamê", "Central Cee", "Dave", "Stormzy", "Skepta", "Headie One", "Fredo", "Digga D", "Aitch", "J Hus", "M Huncho", "Nemzzz", "Ed Sheeran", "Drake", "Travis Scott", "Kendrick Lamar", "Future", "Young Thug", "Lil Baby", "21 Savage", "Metro Boomin", "Kanye West", "Playboi Carti", "Gunna", "Offset", "Quavo", "Lil Durk", "Kodak Black", "Pop Smoke", "Juice WRLD", "XXXTentacion", "Eminem", "50 Cent", "Snoop Dogg", "Rick Ross", "Nicki Minaj", "Cardi B", "SZA", "The Weeknd", "Post Malone", "Chris Brown", "Lil Uzi Vert", "A$AP Rocky", "J. Cole", "Don Toliver", "Bad Bunny", "Rosalía", "Quevedo", "Morad", "Myke Towers", "Eladio Carrión", "Rels B", "C. Tangana"];

  Object.defineProperty(Voxe, "ARTISTES", { get: () => (Voxe.contenu && Array.isArray(Voxe.contenu.artistes) && Voxe.contenu.artistes.length ? Voxe.contenu.artistes : ARTISTES_DEFAUT) });
  Voxe.passageEnMs = (t) => { const m = String(t || "").match(/^(\d+):(\d{1,2})$/); return m ? (Number(m[1]) * 60 + Number(m[2])) * 1000 : 0; };

  Voxe.suggererArtistes = (saisie, limite = 8) => {
    const q = Voxe.normaliser(saisie);
    if (!q) return Voxe.ARTISTES.slice(0, limite);
    const pre = [], mot = [], contient = [];
    for (const nom of Voxe.ARTISTES) {
      const n = Voxe.normaliser(nom);
      if (n.startsWith(q)) pre.push(nom); else if (n.split(" ").some((m) => m.startsWith(q))) mot.push(nom); else if (n.includes(q)) contient.push(nom);
    }
    return [...pre, ...mot, ...contient].slice(0, limite);
  };

  /* ---------------- API (moteur Python) ---------------- */
  const demoResultats = () => {
    const d = (Voxe.contenu && Voxe.contenu.demo) || {};
    return (d.resultats || []).map((r) => ({ titre: r.titre, artiste: r.artiste, score: Number(r.score) || 0, source: r.source, certain: !!r.certain, offset_ms: Voxe.passageEnMs(r.passage), paroles: r.certain ? d.transcription || "" : "", preview_url: r.preview_url || "" }));
  };
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  async function appel(chemin, corps) {
    const r = await fetch(Voxe.config.apiUrl + chemin, { method: "POST", body: corps, headers: corps instanceof FormData ? undefined : { "Content-Type": "application/json" }, credentials: "include" });
    if (!r.ok) throw new Error(`Le serveur a répondu ${r.status}`);
    return r.json();
  }

  Voxe.api = {
    /** Envoie l'enregistrement. Réponse attendue : { transcription, resultats: [...] } */
    async identifier(audio, opts) {
      if (Voxe.config.demo) {
        await pause(1800);
        const res = opts.mode === "melodie" ? demoResultats().map((p) => ({ ...p, source: "Mélodie", certain: false, score: Math.max(22, p.score - 30) })).slice(0, 3) : demoResultats();
        return { transcription: opts.mode === "melodie" ? "" : ((Voxe.contenu.demo || {}).transcription || ""), resultats: filtrerArtiste(res, opts.artiste), demo: true };
      }
      const fd = new FormData();
      fd.append("audio", audio, "ecoute.webm");
      fd.append("mode", opts.mode); fd.append("duree", String(opts.duree)); fd.append("pays", opts.pays); fd.append("artiste", opts.artiste || "");
      return appel("/api/identifier", fd);
    },
    /** Relance la recherche à partir de paroles corrigées. */
    async paroles(texte, opts) {
      if (Voxe.config.demo) { await pause(1100); return { transcription: texte, resultats: filtrerArtiste(demoResultats().filter((p) => p.source !== "Mélodie"), opts.artiste), demo: true }; }
      return appel("/api/paroles", JSON.stringify({ texte, transcription_brute: opts.transcriptionBrute || "", pays: opts.pays, artiste: opts.artiste || "" }));
    },
    async artistes(q) {
      if (Voxe.config.demo || !q || q.length < 2) return [];
      try { const r = await fetch(Voxe.config.apiUrl + "/api/artistes?q=" + encodeURIComponent(q)); return r.ok ? r.json() : []; } catch (e) { return []; }
    },
  };
  function filtrerArtiste(liste, artiste) {
    const a = Voxe.normaliser(artiste);
    if (!a) return liste;
    return [...liste].sort((x, y) => (Voxe.normaliser(y.artiste).includes(a) ? 1 : 0) - (Voxe.normaliser(x.artiste).includes(a) ? 1 : 0));
  }

  /* ---------------- Écran ---------------- */
  Voxe.Ecran = class {
    constructor(el) { this.el = el; this.contenu = Voxe.$(".ecran__contenu", el) || el; this.barres = []; }
    _poser(html, etat) {
      if (Voxe.Lecteur && Voxe.Lecteur.bouton && this.el.contains(Voxe.Lecteur.bouton)) Voxe.Lecteur.arreter();
      this.el.dataset.etat = etat;
      this.contenu.innerHTML = html;
      if (etat === "resultat" || etat === "message") { this.contenu.classList.remove("entre"); void this.contenu.offsetWidth; this.contenu.classList.add("entre"); }
    }
    resultat(p, statut = "Identifié · paroles vérifiées", opts = {}) {
      const e = Voxe.echapper;
      const infos = [p.offset_ms ? `Passage ${Voxe.temps(p.offset_ms)}` : "", (p.source || "").toLowerCase()].filter(Boolean).join(" · ");
      this._poser(`
        <div class="ecran__haut"><span class="ecran__statut t-legende"><i class="ecran__temoin"></i>${e(statut)}</span><span class="ecran__score num">${p.score != null ? Math.round(p.score) + " %" : ""}</span></div>
        <p class="ecran__titre">${e(p.titre)}</p>
        <p class="ecran__artiste">${e(p.artiste)}</p>
        ${p.paroles ? `<div class="ecran__sep"></div><p class="ecran__paroles"><span class="t-legende">Paroles</span><q>${e(p.paroles)}</q></p>` : ""}
        ${infos || opts.extrait ? `<div class="ecran__pied">${infos ? `<p class="ecran__infos t-legende">${e(infos)}</p>` : "<span></span>"}${opts.extrait ? `<button class="ecran__extrait" type="button" data-extrait-ecran data-duree="${Number(opts.extrait)}" aria-label="Écouter l'extrait de ${e(p.titre)}">${Voxe.icone("lecture", "i-s")}<span>${Number(opts.extrait)} s</span></button>` : ""}</div>` : ""}`, "resultat");
    }
    message(statut, titre, sous = "", infos = "") {
      const e = Voxe.echapper;
      this._poser(`
        <div class="ecran__haut"><span class="ecran__statut t-legende"><i class="ecran__temoin"></i>${e(statut)}</span><span class="ecran__score"></span></div>
        <p class="ecran__titre">${e(titre)}</p>
        ${sous ? `<p class="ecran__artiste">${e(sous)}</p>` : ""}
        ${infos ? `<p class="ecran__infos t-legende">${e(infos)}</p>` : ""}`, "message");
    }
    ecoute(infos) {
      const n = 48;
      this._poser(`
        <div class="ecran__haut"><span class="ecran__statut t-legende"><i class="ecran__temoin"></i>Écoute en cours</span><span class="ecran__score num" data-chrono>00:00</span></div>
        <p class="ecran__titre">Chante près du micro</p>
        <div class="ecran__onde" aria-hidden="true">${"<i></i>".repeat(n)}</div>
        <p class="ecran__infos t-legende">${Voxe.echapper(infos)}</p>`, "ecoute");
      this.barres = Voxe.$$(".ecran__onde i", this.el);
      this.chrono = Voxe.$("[data-chrono]", this.el);
      this.niveaux = [];
    }
    niveau(v, t) {
      if (!this.barres.length) return;
      this.niveaux.push(v); if (this.niveaux.length > this.barres.length) this.niveaux.shift();
      this.barres.forEach((b, i) => { const x = this.niveaux[i]; if (x == null) { b.style.height = "4px"; b.classList.remove("on"); } else { b.style.height = Math.round(4 + Math.min(1, Math.sqrt(x) * 1.6) * 24) + "px"; b.classList.add("on"); } });
      if (this.chrono) this.chrono.textContent = `00:${String(Math.floor(t)).padStart(2, "0")}`;
    }
    statut(texte) { const st = Voxe.$(".ecran__statut", this.el); if (st && st.lastChild) st.lastChild.textContent = texte; }
    analyse() { this.message("Analyse", "On cherche…", "Mélodie et paroles comparées en parallèle"); this.el.dataset.etat = "ecoute"; }
  };

  /* ---------------- Bouton Chanter + micro ---------------- */
  Voxe.Ecouteur = class {
    constructor({ bouton, ecran, options, auResultat, avantDepart }) {
      this.bouton = bouton; this.ecran = ecran; this.options = options; this.auResultat = auResultat; this.avantDepart = avantDepart;
      this.etat = "repos"; this.anneau = Voxe.$(".bouton-ecoute__anneau circle", bouton);
      this.recommencer = bouton.parentElement && Voxe.$("[data-recommencer]", bouton.parentElement);
      bouton.addEventListener("click", () => this.basculer());
      if (this.recommencer) this.recommencer.addEventListener("click", () => this.annuler());
      this._boucle = (t) => this.boucle(t);
    }
    _etat(e) {
      this.etat = e; this.bouton.dataset.etat = e;
      const libelles = { repos: "Chanter", ecoute: "Mettre en pause", pause: "Reprendre", analyse: "Analyse en cours" };
      this.bouton.setAttribute("aria-label", libelles[e]);
      const lib = Voxe.$(".bouton-ecoute__libelle", this.bouton); if (lib) lib.textContent = { repos: "Chanter", ecoute: "Pause", pause: "Reprendre", analyse: "Analyse" }[e];
      this.bouton.disabled = e === "analyse";
      if (this.recommencer) this.recommencer.hidden = !(e === "ecoute" || e === "pause");
    }
    // Comme dans l'appli : un clic met en pause / reprend ; « Recommencer » annule la session.
    async basculer() {
      if (this.etat === "ecoute") return this.pause();
      if (this.etat === "pause") return this.reprendre();
      if (this.etat !== "repos") return;
      if (this.avantDepart && this.avantDepart() === false) return;
      await this.demarrer();
    }
    async demarrer() {
      const opts = this.options();
      Voxe.Lecteur.arreter();
      this.chunks = []; this.duree = opts.duree; this.accumule = 0; this.reprise = 0; this.dernier = 0; this.annule = false;
      this._etat("ecoute");
      this.ecran.ecoute(`${opts.mode === "melodie" ? "Mélodie seule" : "Mélodie + paroles"} · ${opts.duree} s`);
      try {
        this.flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
      } catch (e) {
        this._etat("repos");
        this.ecran.message("Micro indisponible", "Autorise le micro pour chanter", "Clique sur le cadenas à gauche de l'adresse, puis « Micro : autoriser ».");
        return;
      }
      if (this.annule) return this._liberer(); // « Recommencer » pressé pendant l'autorisation du micro
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      const src = this.ctx.createMediaStreamSource(this.flux);
      this.analyseur = this.ctx.createAnalyser(); this.analyseur.fftSize = 1024; src.connect(this.analyseur);
      this.buf = new Float32Array(this.analyseur.fftSize);
      try { this.rec = new MediaRecorder(this.flux); this.rec.ondataavailable = (ev) => ev.data.size && this.chunks.push(ev.data); this.rec.start(250); } catch (e) { this.rec = null; }
      this.reprise = performance.now();
      this.raf = requestAnimationFrame(this._boucle);
    }
    boucle(t) {
      if (this.etat !== "ecoute") return;
      const ecoule = (this.accumule + (t - this.reprise)) / 1000; // le temps en pause ne compte pas
      if (t - this.dernier > 90) {
        this.dernier = t; this.analyseur.getFloatTimeDomainData(this.buf);
        let s = 0; for (let i = 0; i < this.buf.length; i++) s += this.buf[i] * this.buf[i];
        this.ecran.niveau(Math.sqrt(s / this.buf.length) * 3, ecoule);
      }
      if (this.anneau) this.anneau.style.strokeDashoffset = String(565.5 * (1 - Math.min(1, ecoule / this.duree)));
      if (ecoule >= this.duree) return this.arreter();
      this.raf = requestAnimationFrame(this._boucle);
    }
    pause() {
      if (this.etat !== "ecoute" || !this.reprise) return; // micro pas encore autorisé : on ignore le clic
      cancelAnimationFrame(this.raf);
      this.accumule += performance.now() - this.reprise;
      try { this.rec && this.rec.state === "recording" && this.rec.pause(); } catch (e) {}
      this._etat("pause"); this.ecran.statut("Écoute en pause · clique pour continuer");
    }
    reprendre() {
      if (this.etat !== "pause") return;
      try { this.rec && this.rec.state === "paused" && this.rec.resume(); } catch (e) {}
      this._etat("ecoute"); this.ecran.statut("Écoute en cours");
      this.reprise = performance.now(); this.raf = requestAnimationFrame(this._boucle);
    }
    _liberer() {
      this.flux && this.flux.getTracks().forEach((t) => t.stop());
      this.ctx && this.ctx.close().catch(() => {});
      this.flux = null; this.ctx = null;
      if (this.anneau) this.anneau.style.strokeDashoffset = "565.5";
    }
    annuler() {
      if (this.etat !== "ecoute" && this.etat !== "pause") return;
      this.annule = true; cancelAnimationFrame(this.raf);
      if (this.rec) { this.rec.onstop = null; try { this.rec.state !== "inactive" && this.rec.stop(); } catch (e) {} }
      this.chunks = []; this._liberer(); this._etat("repos");
      this.ecran.message("Session annulée", "Appuie sur Chanter pour recommencer", "Rien n'a été envoyé.");
    }
    async arreter() {
      if (this.etat !== "ecoute") return;
      cancelAnimationFrame(this.raf);
      this._etat("analyse"); this.ecran.analyse();
      const audio = await new Promise((res) => {
        if (!this.rec || this.rec.state === "inactive") return res(new Blob(this.chunks));
        this.rec.onstop = () => res(new Blob(this.chunks, { type: this.rec.mimeType || "audio/webm" })); this.rec.stop();
      });
      this._liberer();
      try {
        const reponse = await Voxe.api.identifier(audio, this.options());
        this.auResultat(reponse);
      } catch (e) {
        this.ecran.message("Erreur", "Le serveur ne répond pas", "Réessaie dans un instant.", String(e.message || e));
      } finally { this._etat("repos"); }
    }
  };

  /* ---------------- Touches de présélection 1–6 ---------------- */
  Voxe.Touches = class {
    constructor(liste, { surChoix, pisteCourante }) {
      this.liste = liste; this.surChoix = surChoix; this.pisteCourante = pisteCourante; this.active = -1;
      this.rendre();
    }
    rendre() {
      const t = Voxe.store.touches();
      this.liste.innerHTML = t.map((p, i) => `
        <li><button type="button" class="touche" data-i="${i}" data-pleine="${!!p}" aria-pressed="${i === this.active}"
          aria-label="Touche ${i + 1} : ${p ? Voxe.echapper(p.titre + " — " + p.artiste) : "libre"}. Appui long pour y ranger le morceau affiché.">
          <span class="touche__haut"><span class="touche__num">${i + 1}</span><i class="touche__led"></i></span>
          <span class="touche__titre">${p ? Voxe.echapper(p.titre) : "Libre"}</span>
        </button></li>`).join("");
      Voxe.$$(".touche", this.liste).forEach((b) => this._brancher(b));
    }
    _brancher(b) {
      const i = Number(b.dataset.i); let minuteur = null, long = false;
      const debut = (ev) => { if (ev.button && ev.button !== 0) return; long = false; minuteur = setTimeout(() => { long = true; this.memoriser(i, b); }, 600); };
      const fin = () => clearTimeout(minuteur);
      b.addEventListener("pointerdown", debut); b.addEventListener("pointerup", fin); b.addEventListener("pointerleave", fin); b.addEventListener("pointercancel", fin);
      b.addEventListener("contextmenu", (e) => e.preventDefault());
      b.addEventListener("click", (ev) => {
        if (long) { ev.preventDefault(); return; }
        if (ev.shiftKey) return this.memoriser(i, b); // alternative clavier : Maj + Entrée
        const p = Voxe.store.touches()[i];
        if (!p) { Voxe.toast(`Touche ${i + 1} libre : garde-la appuyée pour y ranger le morceau affiché.`); return; }
        this.active = i; this.rendre(); this.surChoix(p);
      });
    }
    memoriser(i) {
      const p = this.pisteCourante();
      if (!p) { Voxe.toast("Aucun morceau à l'écran pour l'instant."); return; }
      Voxe.store.enregistrerTouche(i, p); this.active = i; this.rendre();
      const b = Voxe.$(`.touche[data-i="${i}"]`, this.liste); b && b.classList.add("memo");
      Voxe.toast(`« ${p.titre} » rangé sur la touche ${i + 1}.`);
    }
  };

  /* ---------------- Recherche d'artiste (autocomplétion) ---------------- */
  Voxe.RechercheArtiste = class {
    constructor(racine, { surChange } = {}) {
      this.racine = racine; this.input = Voxe.$("input", racine); this.liste = Voxe.$(".suggestions", racine); this.effacer = Voxe.$(".recherche__effacer", racine); this.surChange = surChange;
      this.index = -1; this.items = [];
      const id = this.liste.id || (this.liste.id = "sugg-" + Math.random().toString(36).slice(2, 7));
      this.input.setAttribute("role", "combobox"); this.input.setAttribute("aria-autocomplete", "list"); this.input.setAttribute("aria-controls", id); this.input.setAttribute("aria-expanded", "false");
      this.input.addEventListener("input", () => this.majSuggestions());
      this.input.addEventListener("focus", () => this.majSuggestions());
      this.input.addEventListener("keydown", (e) => this.clavier(e));
      this.input.addEventListener("blur", () => setTimeout(() => this.fermer(), 150));
      this.effacer && this.effacer.addEventListener("click", () => { this.input.value = ""; this.majEffacer(); this.surChange && this.surChange(""); this.input.focus(); });
      this.majEffacer();
    }
    get valeur() { return this.input.value.trim(); }
    majEffacer() { if (this.effacer) this.effacer.hidden = !this.input.value; }
    async majSuggestions() {
      this.majEffacer();
      const q = this.input.value; const locales = Voxe.suggererArtistes(q);
      this.rendre(locales);
      const distants = await Voxe.api.artistes(q);
      if (distants.length && this.input.value === q) this.rendre([...new Set([...locales, ...distants])].slice(0, 8));
    }
    rendre(noms) {
      this.items = noms; this.index = -1;
      if (!noms.length) return this.fermer();
      this.liste.innerHTML = noms.map((n, i) => `<li role="option" id="${this.liste.id}-${i}" class="${i === 0 && this.input.value ? "top" : ""}" data-nom="${Voxe.echapper(n)}">${Voxe.icone(i === 0 && this.input.value ? "etoile" : "recherche", "i-s")}${i === 0 && this.input.value ? `<strong>${Voxe.echapper(n)}</strong><small>Le plus cherché</small>` : Voxe.echapper(n)}</li>`).join("");
      Voxe.$$("li", this.liste).forEach((li) => li.addEventListener("mousedown", (e) => { e.preventDefault(); this.choisir(li.dataset.nom); }));
      this.liste.hidden = false; this.input.setAttribute("aria-expanded", "true");
    }
    fermer() { this.liste.hidden = true; this.input.setAttribute("aria-expanded", "false"); this.input.removeAttribute("aria-activedescendant"); }
    choisir(nom) { this.input.value = nom; this.majEffacer(); this.fermer(); this.surChange && this.surChange(nom); }
    clavier(e) {
      if (this.liste.hidden && e.key !== "ArrowDown") { if (e.key === "Enter") { this.surChange && this.surChange(this.valeur); } return; }
      const lis = Voxe.$$("li", this.liste);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); if (this.liste.hidden) return this.majSuggestions();
        this.index = (this.index + (e.key === "ArrowDown" ? 1 : -1) + lis.length) % lis.length;
        lis.forEach((li, i) => li.setAttribute("aria-selected", String(i === this.index)));
        this.input.setAttribute("aria-activedescendant", lis[this.index].id);
      } else if (e.key === "Enter") { e.preventDefault(); if (this.index >= 0) this.choisir(this.items[this.index]); else { this.fermer(); this.surChange && this.surChange(this.valeur); } }
      else if (e.key === "Escape") { this.fermer(); }
    }
  };

  /* ---------------- Extraits audio (8 à 15 s) ----------------
   * Le moteur peut renvoyer preview_url. Sinon, on cherche l'extrait de 30 s d'Apple Music
   * (API iTunes Search : gratuite, sans clé) à partir du titre et de l'artiste.
   */
  const extraits = new Map();
  function jsonp(url, delai = 7000) {
    return new Promise((ok, ko) => {
      const nom = "voxeJsonp" + Math.random().toString(36).slice(2);
      const sc = document.createElement("script");
      const fin = () => { delete window[nom]; sc.remove(); clearTimeout(t); };
      const t = setTimeout(() => { fin(); ko(new Error("délai")); }, delai);
      window[nom] = (d) => { fin(); ok(d); };
      sc.src = url + "&callback=" + nom; sc.onerror = () => { fin(); ko(new Error("réseau")); };
      document.head.appendChild(sc);
    });
  }
  function meilleur(resultats, p) {
    const t = Voxe.normaliser(p.titre), a = Voxe.normaliser(p.artiste);
    const note = (r) => {
      const rt = Voxe.normaliser(r.trackName), ra = Voxe.normaliser(r.artistName);
      return (rt === t ? 4 : rt.includes(t) || t.includes(rt) ? 2 : 0) + (a && (ra.includes(a) || a.includes(ra)) ? 3 : 0);
    };
    return resultats.filter((r) => r.previewUrl).map((r) => [note(r), r]).sort((x, y) => y[0] - x[0]).map((x) => x[1])[0];
  }
  Voxe.trouverExtrait = (p) => {
    if (!p) return Promise.resolve("");
    if (p.preview_url) return Promise.resolve(p.preview_url);
    const k = Voxe.cle(p);
    if (!extraits.has(k)) {
      const url = "https://itunes.apple.com/search?media=music&entity=song&limit=10&country=FR&term=" + encodeURIComponent(`${p.artiste || ""} ${p.titre || ""}`.trim());
      const pr = (async () => {
        let d;
        try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); d = await r.json(); }
        catch (e) { d = await jsonp(url); }
        const m = meilleur((d && d.results) || [], p);
        return m ? m.previewUrl : "";
      })().catch(() => { extraits.delete(k); return ""; });
      extraits.set(k, pr);
    }
    return extraits.get(k);
  };

  /* ---------------- Volume des extraits (comme l'appli : courbe (v/100)^2.3, clic sur l'icône = muet) ---------------- */
  Voxe.volume = {
    get niveau() { const v = Number(Voxe.store.reglages().volume); return Number.isFinite(v) ? v : 80; },
    get gain() { return this.niveau <= 0 ? 0 : Math.pow(this.niveau / 100, 2.3); },
    regler(v) {
      v = Math.max(0, Math.min(100, Math.round(v)));
      Voxe.store.enregistrerReglages(v > 0 ? { volume: v, volumeAvantMuet: v } : { volume: 0 });
      if (Voxe.Lecteur.audio) Voxe.Lecteur.audio.volume = this.gain;
      document.dispatchEvent(new CustomEvent("voxe:volume", { detail: { gain: this.gain } })); // les autres lecteurs (mini-jeux) suivent
      this.peindre();
    },
    basculerMuet() { this.regler(this.niveau > 0 ? 0 : (Voxe.store.reglages().volumeAvantMuet || 80)); },
    peindre() {
      const n = this.niveau;
      Voxe.$$("[data-volume]").forEach((bloc) => {
        const c = Voxe.$("[data-curseur]", bloc), m = Voxe.$("[data-muet]", bloc), p = Voxe.$("[data-volume-pct]", bloc);
        if (c) c.value = String(n);
        if (p) p.textContent = n + " %";
        if (m) { m.innerHTML = Voxe.icone(n === 0 ? "muet" : "son"); m.setAttribute("aria-label", n === 0 ? "Remettre le son" : "Couper le son"); }
      });
    },
    init() {
      Voxe.$$("[data-volume]").forEach((bloc) => {
        const c = Voxe.$("[data-curseur]", bloc), m = Voxe.$("[data-muet]", bloc);
        if (c) c.addEventListener("input", () => this.regler(Number(c.value)));
        if (m) m.addEventListener("click", () => this.basculerMuet());
      });
      this.peindre();
    },
  };

  Voxe.Lecteur = {
    audio: null, bouton: null, minuteur: null, jeton: 0,
    etiquette(bouton, contenu) { const s = Voxe.$("span", bouton); if (s) s.textContent = contenu; },
    async basculer(bouton, piste, duree) {
      const memeBouton = this.bouton === bouton; this.arreter(); if (memeBouton) return;
      const jeton = this.jeton; this.bouton = bouton;
      bouton.dataset.lecture = "charge"; bouton.setAttribute("aria-busy", "true"); this.etiquette(bouton, "…");
      const url = typeof piste === "string" ? piste : await Voxe.trouverExtrait(piste);
      if (jeton !== this.jeton) return; // arrêté ou autre extrait lancé entre-temps
      bouton.removeAttribute("aria-busy");
      if (!url) { this.arreter(); Voxe.toast("Pas d'extrait disponible pour ce titre."); return; }
      let reste = duree;
      this.audio = new Audio(url); this.audio.volume = Voxe.volume.gain;
      bouton.dataset.lecture = "true"; bouton.innerHTML = `${Voxe.icone("pause", bouton.classList.contains("ecran__extrait") ? "i-s" : "")}<span>${reste} s</span>`;
      this.audio.play().catch(() => { if (jeton === this.jeton) { this.arreter(); Voxe.toast("Impossible de lire l'extrait."); } });
      this.minuteur = setInterval(() => { reste--; if (reste <= 0) return this.arreter(); this.etiquette(bouton, `${reste} s`); }, 1000);
      this.audio.addEventListener("ended", () => { if (jeton === this.jeton) this.arreter(); });
    },
    arreter() {
      this.jeton++;
      clearInterval(this.minuteur); if (this.audio) { this.audio.pause(); this.audio = null; }
      const b = this.bouton;
      if (b) { b.dataset.lecture = "false"; b.removeAttribute("aria-busy"); b.innerHTML = `${Voxe.icone("lecture", b.classList.contains("ecran__extrait") ? "i-s" : "")}<span>${b.dataset.duree} s</span>`; }
      this.bouton = null;
    },
  };

  /* ---------------- Init commune ---------------- */
  const init = () => { injecterSprite(); Voxe.Theme.monter(); Voxe.volume.init(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
