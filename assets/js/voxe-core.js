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

    reglages: () => Object.assign({ mode: "melodie-paroles", duree: 12, pays: "principal" }, lire("voxe.reglages", {})),
    enregistrerReglages(r) { ecrire("voxe.reglages", Object.assign(this.reglages(), r)); },

    essaiUtilise: () => lire("voxe.essai", false),
    marquerEssai: () => ecrire("voxe.essai", true),
  };

  /* ---------------- Artistes (autocomplétion locale, reprise de l'appli) ---------------- */
  Voxe.ARTISTES = ["Gazo", "Ninho", "Jul", "Booba", "PNL", "Damso", "Hamza", "Maes", "Tiakola", "SDM", "Werenoi", "Bouss", "PLK", "SCH", "Niska", "Kaaris", "Nekfeu", "Orelsan", "Vald", "Laylow", "Freeze Corleone", "Aya Nakamura", "Soolking", "Lacrim", "Zola", "Koba LaD", "Leto", "Heuss L'Enfoiré", "Kalash Criminel", "Josman", "Luidji", "Dinos", "Alpha Wann", "Alonzo", "Soprano", "Gims", "Dadju", "Tayc", "Keblack", "Naza", "MHD", "Hornet La Frappe", "Sofiane", "Rohff", "Dosseh", "Gradur", "Rim'K", "13 Block", "Favé", "Kerchak", "Ziak", "La Mano 1.9", "Jungeli", "Yamê", "Central Cee", "Dave", "Stormzy", "Skepta", "Headie One", "Fredo", "Digga D", "Aitch", "J Hus", "M Huncho", "Nemzzz", "Ed Sheeran", "Drake", "Travis Scott", "Kendrick Lamar", "Future", "Young Thug", "Lil Baby", "21 Savage", "Metro Boomin", "Kanye West", "Playboi Carti", "Gunna", "Offset", "Quavo", "Lil Durk", "Kodak Black", "Pop Smoke", "Juice WRLD", "XXXTentacion", "Eminem", "50 Cent", "Snoop Dogg", "Rick Ross", "Nicki Minaj", "Cardi B", "SZA", "The Weeknd", "Post Malone", "Chris Brown", "Lil Uzi Vert", "A$AP Rocky", "J. Cole", "Don Toliver", "Bad Bunny", "Rosalía", "Quevedo", "Morad", "Myke Towers", "Eladio Carrión", "Rels B", "C. Tangana"];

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
  const DEMO = [
    { titre: "Sous la pluie", artiste: "Lino Vega", score: 97, source: "Mélodie + paroles", certain: true, offset_ms: 72000, paroles: "j'ai fait le tour de la ville", preview_url: "" },
    { titre: "Ville éteinte", artiste: "Kassim feat. Naëlle", score: 81, source: "Paroles", offset_ms: 48000, preview_url: "" },
    { titre: "Le tour", artiste: "Moha D", score: 54, source: "Mélodie", preview_url: "" },
    { titre: "Tour de ville (Remix)", artiste: "Lino Vega, Sael", score: 31, source: "Mélodie", version_speciale: true, preview_url: "" },
  ];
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
        const res = opts.mode === "melodie" ? DEMO.map((p) => ({ ...p, source: "Mélodie", certain: false, score: Math.max(22, p.score - 30) })).slice(0, 3) : DEMO;
        return { transcription: opts.mode === "melodie" ? "" : "j'ai fait le tour de la ville", resultats: filtrerArtiste(res, opts.artiste), demo: true };
      }
      const fd = new FormData();
      fd.append("audio", audio, "ecoute.webm");
      fd.append("mode", opts.mode); fd.append("duree", String(opts.duree)); fd.append("pays", opts.pays); fd.append("artiste", opts.artiste || "");
      return appel("/api/identifier", fd);
    },
    /** Relance la recherche à partir de paroles corrigées. */
    async paroles(texte, opts) {
      if (Voxe.config.demo) { await pause(1100); return { transcription: texte, resultats: filtrerArtiste(DEMO.filter((p) => p.source !== "Mélodie"), opts.artiste), demo: true }; }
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
      this.el.dataset.etat = etat;
      this.contenu.innerHTML = html;
      if (etat === "resultat" || etat === "message") { this.contenu.classList.remove("entre"); void this.contenu.offsetWidth; this.contenu.classList.add("entre"); }
    }
    resultat(p, statut = "Identifié · paroles vérifiées") {
      const e = Voxe.echapper;
      const infos = [p.offset_ms ? `Passage ${Voxe.temps(p.offset_ms)}` : "", (p.source || "").toLowerCase()].filter(Boolean).join(" · ");
      this._poser(`
        <div class="ecran__haut"><span class="ecran__statut t-legende"><i class="ecran__temoin"></i>${e(statut)}</span><span class="ecran__score num">${p.score != null ? Math.round(p.score) + " %" : ""}</span></div>
        <p class="ecran__titre">${e(p.titre)}</p>
        <p class="ecran__artiste">${e(p.artiste)}</p>
        ${p.paroles ? `<div class="ecran__sep"></div><p class="ecran__paroles"><span class="t-legende">Paroles</span><q>${e(p.paroles)}</q></p>` : ""}
        ${infos ? `<p class="ecran__infos t-legende">${e(infos)}</p>` : ""}`, "resultat");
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
    analyse() { this.message("Analyse", "On cherche…", "Mélodie et paroles comparées en parallèle"); this.el.dataset.etat = "ecoute"; }
  };

  /* ---------------- Bouton Écouter + micro ---------------- */
  Voxe.Ecouteur = class {
    constructor({ bouton, ecran, options, auResultat, avantDepart }) {
      this.bouton = bouton; this.ecran = ecran; this.options = options; this.auResultat = auResultat; this.avantDepart = avantDepart;
      this.etat = "repos"; this.anneau = Voxe.$(".bouton-ecoute__anneau circle", bouton);
      bouton.addEventListener("click", () => this.basculer());
    }
    _etat(e) {
      this.etat = e; this.bouton.dataset.etat = e;
      const libelles = { repos: "Écouter", ecoute: "Arrêter l'écoute", analyse: "Analyse en cours" };
      this.bouton.setAttribute("aria-label", libelles[e]);
      const lib = Voxe.$(".bouton-ecoute__libelle", this.bouton); if (lib) lib.textContent = e === "ecoute" ? "Stop" : e === "analyse" ? "Analyse" : "Écouter";
      this.bouton.disabled = e === "analyse";
    }
    async basculer() {
      if (this.etat === "ecoute") return this.arreter();
      if (this.etat !== "repos") return;
      if (this.avantDepart && this.avantDepart() === false) return;
      await this.demarrer();
    }
    async demarrer() {
      const opts = this.options();
      this.chunks = []; this.debut = performance.now(); this.duree = opts.duree;
      this._etat("ecoute");
      this.ecran.ecoute(`${opts.mode === "melodie" ? "Mélodie seule" : "Mélodie + paroles"} · ${opts.duree} s`);
      try {
        this.flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
      } catch (e) {
        this._etat("repos");
        this.ecran.message("Micro indisponible", "Autorise le micro pour écouter", "Clique sur le cadenas à gauche de l'adresse, puis « Micro : autoriser ».");
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      const src = this.ctx.createMediaStreamSource(this.flux);
      this.analyseur = this.ctx.createAnalyser(); this.analyseur.fftSize = 1024; src.connect(this.analyseur);
      const buf = new Float32Array(this.analyseur.fftSize);
      try { this.rec = new MediaRecorder(this.flux); this.rec.ondataavailable = (ev) => ev.data.size && this.chunks.push(ev.data); this.rec.start(250); } catch (e) { this.rec = null; }
      let dernier = 0;
      const boucle = (t) => {
        if (this.etat !== "ecoute") return;
        const ecoule = (t - this.debut) / 1000;
        if (t - dernier > 90) {
          dernier = t; this.analyseur.getFloatTimeDomainData(buf);
          let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
          this.ecran.niveau(Math.sqrt(s / buf.length) * 3, ecoule);
        }
        if (this.anneau) this.anneau.style.strokeDashoffset = String(565.5 * (1 - Math.min(1, ecoule / this.duree)));
        if (ecoule >= this.duree) return this.arreter();
        this.raf = requestAnimationFrame(boucle);
      };
      this.raf = requestAnimationFrame(boucle);
    }
    async arreter() {
      if (this.etat !== "ecoute") return;
      cancelAnimationFrame(this.raf);
      this._etat("analyse"); this.ecran.analyse();
      const audio = await new Promise((res) => {
        if (!this.rec || this.rec.state === "inactive") return res(new Blob(this.chunks));
        this.rec.onstop = () => res(new Blob(this.chunks, { type: this.rec.mimeType || "audio/webm" })); this.rec.stop();
      });
      this.flux && this.flux.getTracks().forEach((t) => t.stop());
      this.ctx && this.ctx.close();
      if (this.anneau) this.anneau.style.strokeDashoffset = "565.5";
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

  /* ---------------- Extraits audio (8 à 15 s) ---------------- */
  Voxe.Lecteur = {
    audio: null, bouton: null, minuteur: null,
    basculer(bouton, url, duree) {
      const memeBouton = this.bouton === bouton; this.arreter(); if (memeBouton) return;
      if (!url) return;
      this.audio = new Audio(url); this.bouton = bouton; let reste = duree;
      bouton.dataset.lecture = "true"; bouton.innerHTML = `${Voxe.icone("pause")}<span>${reste} s</span>`;
      this.audio.play().catch(() => { Voxe.toast("Impossible de lire l'extrait."); this.arreter(); });
      this.minuteur = setInterval(() => { reste--; if (reste <= 0) return this.arreter(); const s = Voxe.$("span", bouton); if (s) s.textContent = `${reste} s`; }, 1000);
      this.audio.addEventListener("ended", () => this.arreter());
    },
    arreter() {
      clearInterval(this.minuteur); if (this.audio) { this.audio.pause(); this.audio = null; }
      if (this.bouton) { this.bouton.dataset.lecture = "false"; this.bouton.innerHTML = `${Voxe.icone("lecture")}<span>${this.bouton.dataset.duree} s</span>`; }
      this.bouton = null;
    },
  };

  /* ---------------- Init commune ---------------- */
  document.addEventListener("DOMContentLoaded", injecterSprite, { once: true });
  if (document.readyState !== "loading") injecterSprite();
})();
