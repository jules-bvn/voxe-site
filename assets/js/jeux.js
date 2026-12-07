/* Voxe — page Mini-jeux : blind test, complète la phrase, trouve la cover, karaoké. */
(function () {
  "use strict";
  const { $, $$ } = Voxe;
  const J = Voxe.Jeux;
  const e = Voxe.echapper;
  const C = () => (Voxe.contenu && Voxe.contenu.jeux) || {};

  /* ---------------- Icônes propres aux jeux ---------------- */
  const ICONES = {
    trophee: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    serie: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    note: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    citation: '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/>',
    pochette: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="12" cy="12" r="5"/><path d="M12 12h.01"/>',
    karaoke: '<path d="m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12"/><path d="M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5"/><circle cx="16" cy="7" r="5"/>',
    juste: '<path d="M20 6 9 17l-5-5"/>',
    passer: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
    indice: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    externe: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  };
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ICONES).map(([id, d]) => `<symbol id="i-${id}" viewBox="0 0 24 24">${d}</symbol>`).join("")}</svg>`);
  const I = (id, cls = "") => Voxe.icone(id, cls);

  /* ---------------- Règles des jeux ---------------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const NIVEAUX = ["facile", "moyen", "difficile", "expert"];
  const NOM_NIVEAU = { facile: "Facile", moyen: "Moyen", difficile: "Difficile", expert: "Expert" };
  const JEUX = {
    blind: {
      icone: "note", manches: 10,
      niveaux: {
        facile: { choix: 4, extrait: 15, temps: 15, titres: "Les tubes" },
        moyen: { choix: 4, extrait: 10, temps: 10, titres: "Connus et moins connus" },
        difficile: { choix: 0, extrait: 8, temps: 20, titres: "Moins connus" },
        expert: { choix: 0, extrait: 4, temps: 15, titres: "Titres rares", debutHasard: true },
      },
      detail: (n) => [["Réponse", n.choix ? "4 titres au choix" : "Titre à écrire"], ["Extrait", n.extrait + " secondes"], ["Titres", n.titres]],
    },
    phrase: {
      icone: "citation", manches: 10,
      niveaux: {
        facile: { choix: 4, temps: 20, trous: 1 },
        moyen: { choix: 4, temps: 15, trous: 1, proches: true },
        difficile: { choix: 0, temps: 25, trous: 1, indice: true },
        expert: { choix: 0, temps: 25, trous: 2 },
      },
      detail: (n) => [["Réponse", n.choix ? (n.proches ? "4 mots qui se ressemblent" : "4 mots au choix") : n.trous > 1 ? "2 mots à écrire" : "Mot à écrire"], ["Temps", n.temps + " secondes"], ["Aide", n.indice ? "Indice : −50 pts" : n.choix ? "Nombre de lettres affiché" : "Aucune"]],
    },
    cover: {
      icone: "pochette", manches: 10,
      niveaux: {
        facile: { choix: 4, temps: 15, mode: "mosaique", de: 5, a: 40 },
        moyen: { choix: 4, temps: 15, mode: "mosaique", de: 3, a: 20 },
        difficile: { choix: 0, temps: 20, mode: "flou", de: 30, a: 3 },
        expert: { choix: 0, temps: 20, mode: "flou", de: 30, a: 12 },
      },
      detail: (n) => [["Réponse", n.choix ? "4 albums au choix" : "Nom de l'album à écrire"], ["Pochette", n.mode === "mosaique" ? (n.a > 30 ? "Mosaïque qui s'affine vite" : "Mosaïque qui s'affine lentement") : n.a > 6 ? "Floue jusqu'au bout" : "Floue, puis nette"], ["Temps", n.temps + " secondes"]],
    },
    karaoke: {
      icone: "karaoke", manches: 3,
      niveaux: {
        facile: { lignes: 4, affichage: "tout" },
        moyen: { lignes: 6, affichage: "tout" },
        difficile: { lignes: 8, affichage: "suivante" },
        expert: { lignes: 8, affichage: "trous" },
      },
      detail: (n) => [["Lignes à chanter", String(n.lignes)], ["Paroles affichées", n.affichage === "tout" ? "Toutes" : n.affichage === "suivante" ? "Ligne en cours et suivante" : "Un mot sur deux caché"], ["Chansons", "3 par partie"]],
    },
  };
  const ORDRE = ["blind", "phrase", "cover", "karaoke"];
  const texteJeu = (id) => Object.assign({ nom: id, description: "", regle: "" }, (C().jeux || {})[id]);
  const styles = () => (C().styles || []).filter((s) => s && s.nom);

  /* ---------------- Records (dans ce navigateur) ---------------- */
  const stock = {
    lire(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (er) { return d; } },
    ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (er) {} },
  };
  const records = () => stock.lire("voxe.jeux.records", {});
  const pts = (n) => (n || 0).toLocaleString("fr-FR") + (Math.abs(n) > 1 ? " pts" : " pt");

  /* ---------------- En-tête : compte ---------------- */
  const session = Voxe.store.session();
  $("[data-compte]").innerHTML = session
    ? `<a class="compte" href="#" data-deconnexion title="Se déconnecter"><span>${e(session.prenom)}</span><span class="compte__avatar" aria-hidden="true">${e((session.prenom || "?")[0].toUpperCase())}</span></a>`
    : `<a class="btn btn--secondaire" href="connexion.html">Connexion</a>`;
  const deco = $("[data-deconnexion]");
  deco && deco.addEventListener("click", (ev) => { ev.preventDefault(); Voxe.store.fermerSession(); location.href = "index.html"; });

  /* ================================================================
   * VUE 1 — Choisir un jeu
   * ================================================================ */
  const vues = { choix: $('[data-vue="choix"]'), partie: $('[data-vue="partie"]'), fin: $('[data-vue="fin"]') };
  const montrer = (v) => { Object.entries(vues).forEach(([k, el]) => (el.hidden = k !== v)); window.scrollTo({ top: 0 }); };

  const memo = Object.assign({ jeu: "blind", niveau: "moyen", styles: [], chanson: "hasard", choisie: null, entier: false }, stock.lire("voxe.jeux.reglages", {}));
  if (!JEUX[memo.jeu]) memo.jeu = "blind";
  if (!NIVEAUX.includes(memo.niveau)) memo.niveau = "moyen";
  const nomsStyles = styles().map((s) => s.nom);
  memo.styles = (memo.styles || []).filter((n) => nomsStyles.includes(n));
  if (!memo.styles.length && nomsStyles.length) memo.styles = nomsStyles.slice(0, Math.min(2, nomsStyles.length));
  const garder = () => stock.ecrire("voxe.jeux.reglages", memo);

  function rendreCartes() {
    const rec = records();
    $("[data-cartes]").innerHTML = ORDRE.map((id) => {
      const t = texteJeu(id), r = rec[id];
      const indispo = id === "karaoke" && !SR;
      const info = indispo ? "Nécessite Chrome, Edge ou Safari" : r ? `Record ${pts(r.points)}` : "Pas encore joué";
      return `<button class="carte-jeu" type="button" role="radio" aria-checked="${memo.jeu === id}" data-jeu="${id}">
        <span class="carte-jeu__vignette" aria-hidden="true">${I(JEUX[id].icone)}</span>
        <span class="carte-jeu__texte"><span class="carte-jeu__nom">${e(t.nom)}</span><span class="carte-jeu__desc">${e(t.description)}</span>
        <span class="carte-jeu__record t-legende">${indispo ? "" : I("trophee", "i-s")}${e(info)}</span></span></button>`;
    }).join("");
  }
  function rendreStyles() {
    $("[data-styles]").innerHTML = [`<button class="puce" type="button" aria-pressed="${memo.styles.length === nomsStyles.length}" data-tous>Tous</button>`]
      .concat(nomsStyles.map((n) => `<button class="puce" type="button" aria-pressed="${memo.styles.includes(n)}" data-style="${e(n)}">${e(n)}</button>`)).join("");
  }
  function rendreApercu() {
    const t = texteJeu(memo.jeu), r = records()[memo.jeu], def = JEUX[memo.jeu];
    $$("[data-niveau]").forEach((inp) => (inp.checked = inp.value === memo.niveau));
    $("[data-detail]").innerHTML = def.detail(def.niveaux[memo.niveau]).map(([k, v]) => `<div><dt class="t-legende">${e(k)}</dt><dd>${e(v)}</dd></div>`).join("");
    const choisir = memo.jeu === "karaoke" && memo.chanson === "choix";
    const pret = choisir ? !!(memo.choisie && etatChanson.ok) : !!memo.styles.length;
    const choix = choisir ? (memo.choisie ? `${memo.choisie.titre} — ${memo.choisie.artiste}` : "Choisis ta chanson") : memo.styles.length === nomsStyles.length ? "Tous les styles" : memo.styles.join(" + ") || "Aucun style choisi";
    $("[data-bloc-chanson]").hidden = memo.jeu !== "karaoke";
    $("[data-bloc-styles]").hidden = choisir;
    $("[data-choix-chanson]").hidden = !choisir;
    $$("[data-mode-chanson]").forEach((r) => (r.checked = r.value === memo.chanson));
    $("[data-entier]").checked = !!memo.entier;
    $("[data-apercu]").innerHTML = `
      <div class="ecran__haut"><span class="ecran__statut t-legende"><i class="ecran__temoin"></i>Prêt quand tu l'es</span><span class="ecran__score num">${choisir ? "1 chanson" : `${def.manches} ${memo.jeu === "karaoke" ? "chansons" : "manches"}`}</span></div>
      <p class="ecran__titre">${e(t.nom)}</p>
      <p class="ecran__artiste">${e(choix)} · ${choisir && memo.entier ? "Morceau entier" : NOM_NIVEAU[memo.niveau]}</p>
      <div class="ecran__sep"></div>
      <p class="ecran__paroles"><span class="t-legende">Règle</span><q>${e(t.regle)}</q></p>
      <p class="ecran__infos t-legende">${r ? `Record ${pts(r.points)} · série max ${r.serie || 0}` : "Pas encore de record"}</p>`;
    const indispo = memo.jeu === "karaoke" && !SR;
    const lancer = $("[data-lancer]");
    lancer.disabled = indispo || !pret;
    $("[data-note]").textContent = indispo ? "Le karaoké utilise la reconnaissance vocale du navigateur : ouvre Voxe dans Chrome, Edge ou Safari."
      : choisir && !memo.choisie ? "Cherche une chanson puis clique dessus."
      : choisir && !etatChanson.ok ? "Choisis une chanson dont les paroles sont disponibles."
      : !pret ? "Choisis au moins un style."
      : memo.jeu === "karaoke" ? "Il faudra autoriser le micro. Ta voix est transcrite par le navigateur pour être comparée aux paroles."
      : "Les points montent avec la rapidité et les séries.";
  }
  function rendreChoix() { rendreCartes(); rendreStyles(); rendreApercu(); }

  $("[data-cartes]").addEventListener("click", (ev) => { const b = ev.target.closest("[data-jeu]"); if (!b) return; memo.jeu = b.dataset.jeu; garder(); rendreCartes(); rendreApercu(); });
  $("[data-cartes]").addEventListener("keydown", (ev) => {
    if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"].includes(ev.key)) return;
    ev.preventDefault(); const i = ORDRE.indexOf(memo.jeu); const d = ev.key === "ArrowDown" || ev.key === "ArrowRight" ? 1 : -1;
    memo.jeu = ORDRE[(i + d + ORDRE.length) % ORDRE.length]; garder(); rendreCartes(); rendreApercu(); $(`[data-jeu="${memo.jeu}"]`).focus();
  });
  $("[data-styles]").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-tous")) memo.styles = memo.styles.length === nomsStyles.length ? [] : nomsStyles.slice();
    else { const n = b.dataset.style; memo.styles = memo.styles.includes(n) ? memo.styles.filter((x) => x !== n) : nomsStyles.filter((x) => x === n || memo.styles.includes(x)); }
    garder(); rendreStyles(); rendreApercu();
  });
  $$("[data-niveau]").forEach((inp) => inp.addEventListener("change", () => { memo.niveau = inp.value; garder(); rendreApercu(); }));

  /* ---------------- Karaoké : choisir sa chanson ---------------- */
  const etatChanson = { ok: false, paroles: null, jeton: 0 };
  let resultatsChanson = [];
  function peindreChansons() {
    $("[data-chansons]").innerHTML = resultatsChanson.map((t, i) => `<li><button class="chanson" type="button" data-chanson="${i}" aria-pressed="${!!(memo.choisie && memo.choisie.id === t.id)}">
      ${t.pochette ? `<img src="${e(t.pochette.replace("600x600", "100x100"))}" alt="" width="44" height="44" loading="lazy">` : `<span class="chanson__vide"></span>`}
      <span class="chanson__texte"><span class="recap__titre">${e(t.titre)}</span><span class="recap__artiste">${e(t.artiste)}${t.album ? " · " + e(t.album) : ""}</span></span></button></li>`).join("");
  }
  async function verifierChanson(t) {
    const j = ++etatChanson.jeton; etatChanson.ok = false; etatChanson.paroles = null;
    const etat = $("[data-etat-chanson]");
    if (!t) { etat.textContent = ""; rendreApercu(); return; }
    etat.textContent = `Je cherche les paroles de « ${t.titre} »…`; rendreApercu();
    const p = await J.paroles(t).catch(() => null);
    if (j !== etatChanson.jeton) return;
    etatChanson.ok = !!(p && p.lignes && p.lignes.length >= 4);
    etatChanson.paroles = etatChanson.ok ? p : null;
    etat.textContent = etatChanson.ok ? `Paroles synchronisées trouvées : ${p.lignes.length} lignes, prêt à chanter.` : p && p.texte ? "Paroles trouvées, mais sans le rythme : choisis une autre version ou un autre titre." : "Pas de paroles pour ce titre : choisis-en un autre.";
    etat.dataset.ok = String(etatChanson.ok);
    rendreApercu();
  }
  let minuterieRecherche = 0, jetonRecherche = 0;
  $("[data-q-chanson]").addEventListener("input", (ev) => {
    clearTimeout(minuterieRecherche);
    const q = ev.target.value;
    minuterieRecherche = setTimeout(async () => {
      const j = ++jetonRecherche;
      if (q.trim().length < 2) { resultatsChanson = []; peindreChansons(); return; }
      $("[data-etat-chanson]").textContent = "Recherche…";
      try { const r = await J.rechercher(q); if (j !== jetonRecherche) return; resultatsChanson = r; peindreChansons();
        $("[data-etat-chanson]").textContent = r.length ? (memo.choisie ? $("[data-etat-chanson]").textContent : "Clique sur la bonne chanson.") : "Aucun résultat.";
        if (memo.choisie && r.length) verifierChanson(memo.choisie);
      } catch (er) { if (j === jetonRecherche) $("[data-etat-chanson]").textContent = "Recherche impossible, vérifie ta connexion."; }
    }, 350);
  });
  $("[data-chansons]").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-chanson]"); if (!b) return;
    memo.choisie = resultatsChanson[Number(b.dataset.chanson)]; garder(); peindreChansons(); verifierChanson(memo.choisie);
  });
  $$("[data-mode-chanson]").forEach((r) => r.addEventListener("change", () => { memo.chanson = r.value; garder(); rendreApercu(); if (r.value === "choix") { if (memo.choisie && !resultatsChanson.length) { resultatsChanson = [memo.choisie]; peindreChansons(); verifierChanson(memo.choisie); } setTimeout(() => $("[data-q-chanson]").focus(), 30); } }));
  $("[data-entier]").addEventListener("change", (ev) => { memo.entier = ev.target.checked; garder(); rendreApercu(); });
  if (memo.choisie) { resultatsChanson = [memo.choisie]; }
  $("[data-lancer]").addEventListener("click", () => lancerPartie());

  /* ================================================================
   * VUE 2 — Partie
   * ================================================================ */
  let P = null; // partie en cours
  const sons = { audio: null, coupure: null };
  // Le curseur de volume de l'en-tête règle aussi le son des jeux, en direct
  document.addEventListener("voxe:volume", (ev) => { if (sons.audio) sons.audio.volume = ev.detail.gain; });
  // Toute erreur inattendue s'affiche, au lieu d'un bouton qui ne fait rien
  window.addEventListener("error", (ev) => Voxe.toast("Erreur : " + (ev.message || "inconnue")));
  window.addEventListener("unhandledrejection", (ev) => Voxe.toast("Erreur : " + ((ev.reason && ev.reason.message) || ev.reason || "inconnue")));
  function couperSon() { clearTimeout(sons.coupure); if (sons.audio) { sons.audio.pause(); sons.audio = null; } Voxe.Lecteur && Voxe.Lecteur.arreter(); }
  function jouer(url, duree, debut = 0) {
    couperSon();
    const a = new Audio(url); a.volume = Voxe.volume ? Voxe.volume.gain : 0.8; sons.audio = a;
    const go = () => { try { if (debut) a.currentTime = debut; } catch (er) {} a.play().catch((er) => { if (sons.audio === a && er && er.name === "NotAllowedError") Voxe.toast("Le navigateur a bloqué le son : clique sur « Réécouter »."); });
      if (duree) sons.coupure = setTimeout(() => { if (sons.audio === a) a.pause(); }, duree * 1000); };
    if (debut) a.addEventListener("loadedmetadata", go, { once: true }); else go();
    return a;
  }

  // Minuteur
  const chrono = { raf: 0, fin: 0, total: 0, surFin: null, pause: false };
  function lancerChrono(secondes, surFin, surTic) {
    arreterChrono();
    chrono.total = secondes; chrono.fin = performance.now() + secondes * 1000; chrono.surFin = surFin;
    const anneau = $("[data-anneau]"), txt = $("[data-secondes]");
    const tic = () => {
      const reste = Math.max(0, (chrono.fin - performance.now()) / 1000);
      txt.textContent = String(Math.ceil(reste)).padStart(2, "0");
      anneau.style.strokeDashoffset = String(565.5 * (1 - reste / chrono.total));
      surTic && surTic(reste);
      if (reste <= 0) { arreterChrono(); surFin && surFin(); return; }
      chrono.raf = requestAnimationFrame(tic);
    };
    tic();
  }
  function arreterChrono() { cancelAnimationFrame(chrono.raf); chrono.raf = 0; }
  const resteChrono = () => Math.max(0, (chrono.fin - performance.now()) / 1000);
  function figerChrono(secondes, total) {
    const anneau = $("[data-anneau]"), txt = $("[data-secondes]");
    txt.textContent = String(Math.ceil(secondes)).padStart(2, "0");
    anneau.style.strokeDashoffset = String(565.5 * (1 - secondes / (total || 1)));
  }

  function squelettePartie() {
    vues.partie.innerHTML = `
      <div class="partie__haut">
        <button class="partie__quitter" type="button" data-quitter>${I("fermer")}<span>Quitter la partie</span></button>
        <ol class="manches" aria-label="Manches" data-manches></ol>
        <div class="partie__score">
          <span class="partie__serie t-legende" data-serie>${I("serie", "i-s")}<span>Série 0</span></span>
          <span class="partie__points"><span class="t-legende">Score</span><b data-score>0 pt</b></span>
        </div>
      </div>
      <div class="partie__corps">
        <div class="partie__poste">
          <div class="facade facade--jeu">
            <div class="ecran" data-etat="message" aria-live="polite"><div class="ecran__contenu" data-ecran></div></div>
            <div class="minuteur" aria-hidden="true">
              <svg class="minuteur__anneau" viewBox="0 0 184 184"><circle cx="92" cy="92" r="90" data-anneau></circle></svg>
              <span class="minuteur__disque"><b data-secondes>--</b><small class="t-legende">secondes</small></span>
            </div>
          </div>
          <p class="t-petit partie__regle" data-regle></p>
          <div class="partie__precedentes" data-precedentes></div>
        </div>
        <div class="partie__reponse" data-reponse aria-live="polite"></div>
      </div>`;
    $("[data-quitter]").addEventListener("click", () => { if (!P || P.fini || confirmerQuitter()) quitter(); });
  }
  const confirmerQuitter = () => window.confirm("Quitter la partie ? Ton score ne sera pas gardé.");
  function quitter() { if (P) P.annule = true; arreterChrono(); couperSon(); arreterMicro(); P = null; montrer("choix"); rendreChoix(); }

  function ecran(html, etat = "resultat") { const el = $("[data-ecran]"); el.parentElement.dataset.etat = etat; el.innerHTML = html; el.classList.remove("entre"); void el.offsetWidth; el.classList.add("entre"); }
  const haut = (statut, droite) => `<div class="ecran__haut"><span class="ecran__statut t-legende"><i class="ecran__temoin"></i>${e(statut)}</span><span class="ecran__score num">${e(droite || "")}</span></div>`;
  const infosPartie = () => `${P.stylesNoms} · ${NOM_NIVEAU[P.niveau]}`;
  const libelleManche = () => `${P.jeu === "karaoke" ? "Chanson" : "Manche"} ${P.i + 1} / ${P.manches.length}`;

  function peindreHaut() {
    $("[data-manches]").innerHTML = P.manches.map((m, i) => `<li class="pastille" data-etat="${m.resultat ? (m.resultat.juste ? "juste" : "fausse") : i === P.i ? "en-cours" : "a-venir"}"><span class="sr-only">Manche </span>${i + 1}</li>`).join("");
    $("[data-score]").textContent = pts(P.score);
    $("[data-serie] span").textContent = P.jeu === "karaoke" ? (P.moyenne != null ? `Moyenne ${P.moyenne} %` : "Moyenne –") : `Série ${P.serie}`;
  }
  function peindrePrecedentes() {
    const faites = P.manches.slice(0, P.i).reverse().slice(0, 3);
    $("[data-precedentes]").innerHTML = faites.length ? `<h2 class="t-bloc">${P.jeu === "karaoke" ? "Chansons précédentes" : "Manches précédentes"}</h2><ul class="recap">${faites.map((m) => ligneRecap(m, P.manches.indexOf(m))).join("")}</ul>` : "";
  }
  function ligneRecap(m, i) {
    const r = m.resultat || {};
    return `<li class="recap__ligne">
      <span class="pastille" data-etat="${r.juste ? "juste" : "fausse"}">${i + 1}</span>
      <span class="recap__texte"><span class="recap__titre">${e(m.titre.titre)}</span><span class="recap__artiste">${e(m.titre.artiste)}${P && P.jeu === "cover" ? " · " + e(m.titre.album) : ""}</span></span>
      <span class="recap__points">${r.pct != null ? r.pct + " % · " : ""}${r.points ? "+" + pts(r.points) : "0 pt"}</span>
      <button class="icone-btn recap__ecoute" type="button" data-ecouter="${i}" data-duree="15" aria-label="Écouter l'extrait de ${e(m.titre.titre)}">${I("lecture", "i-s")}</button>
    </li>`;
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-ecouter]"); if (!b || !Q) return;
    const m = Q.manches[Number(b.dataset.ecouter)]; if (!m) return;
    couperSon(); Voxe.Lecteur.basculer(b, m.titre.preview, 15);
  });
  let Q = null; // dernière partie (pour le récap et les écoutes)

  /* ---------------- Lancement ---------------- */
  async function lancerPartie() {
    const def = JEUX[memo.jeu];
    const choisis = styles().filter((s) => memo.styles.includes(s.nom));
    P = Q = {
      jeu: memo.jeu, niveau: memo.niveau, regle: def.niveaux[memo.niveau], manches: [], i: 0, score: 0, serie: 0, serieMax: 0, temps: [],
      stylesNoms: memo.styles.length === nomsStyles.length ? "Tous styles" : memo.styles.join(" + "),
      choisie: memo.jeu === "karaoke" && memo.chanson === "choix" ? memo.choisie : null, entier: !!memo.entier,
    };
    if (P.choisie) P.stylesNoms = "Ta chanson";
    const partie = P;
    squelettePartie(); montrer("partie");
    $("[data-regle]").textContent = texteJeu(P.jeu).regle;
    figerChrono(0, 1);
    const avance = (n, total) => ecran(`${haut("Préparation", "")}<p class="ecran__titre">Je prépare la partie…</p><p class="ecran__artiste">${n != null ? `${n} / ${total} prêtes` : "Je cherche des titres dans tes styles"}</p><p class="ecran__infos t-legende">${e(infosPartie())}</p>`, "message");
    avance();
    try {
      const manches = await preparer(P, choisis, avance);
      if (partie.annule) return;
      if (manches.length < (P.choisie ? 1 : Math.min(3, def.manches))) throw new Error("Pas assez de titres exploitables pour cette sélection. Essaie un autre style ou un autre niveau.");
      P.manches = manches;
      peindreHaut();
      jouerManche();
    } catch (er) {
      if (partie.annule) return;
      ecran(`${haut("Oups", "")}<p class="ecran__titre">Impossible de lancer la partie</p><p class="ecran__artiste">${e(er.message || "Erreur réseau")}</p>`, "message");
      $("[data-reponse]").innerHTML = `<div class="partie__actions"><button class="btn btn--principal" type="button" data-retour>Retour aux réglages</button><button class="btn btn--secondaire" type="button" data-reessayer>Réessayer</button></div>`;
      $("[data-retour]").addEventListener("click", quitter);
      $("[data-reessayer]").addEventListener("click", () => lancerPartie());
    }
  }

  async function preparer(p, choisis, avance) {
    const n = JEUX[p.jeu].manches, R = p.regle;
    if (p.jeu === "blind") {
      const { titres, tous } = await J.reserve({ styles: choisis, niveau: p.niveau, besoin: n });
      return titres.slice(0, n).map((t) => ({ titre: t, choix: R.choix ? propositions(t, tous, R.choix, (x) => x.titre) : null, debutAudio: R.debutHasard ? 3 + Math.random() * 14 : 0 }));
    }
    if (p.jeu === "cover") {
      const { titres, tous } = await J.reserve({ styles: choisis, niveau: p.niveau, besoin: n * 2 });
      const albums = []; const vus = new Set();
      for (const t of titres) { const k = Voxe.normaliser(t.album); if (!t.album || !t.pochette || vus.has(k)) continue; vus.add(k); albums.push(t); }
      const parAlbum = []; const vus2 = new Set();
      for (const t of tous) { const k = Voxe.normaliser(t.album); if (t.album && !vus2.has(k)) { vus2.add(k); parAlbum.push(t); } }
      const choix = albums.slice(0, n);
      choix.forEach((t) => { const im = new Image(); im.src = t.pochette; });
      return choix.map((t) => ({ titre: t, choix: R.choix ? propositions(t, parAlbum, R.choix, (x) => x.album) : null }));
    }
    if (p.jeu === "phrase") {
      const { titres, tous } = await J.reserve({ styles: choisis, niveau: p.niveau, besoin: n * 3 });
      const prets = await J.avecParoles(titres, n, (pr) => lignesJouables(pr.texte).length >= 3, avance);
      return prets.map(({ titre, paroles }) => Object.assign({ titre }, questionPhrase(paroles.texte, R))).filter((m) => m.ligne);
    }
    if (p.jeu === "karaoke" && p.choisie) {
      const pr = (etatChanson.paroles && memo.choisie && memo.choisie.id === p.choisie.id) ? etatChanson.paroles : await J.paroles(p.choisie);
      if (!pr || !pr.lignes || pr.lignes.length < 4) throw new Error("Pas de paroles synchronisées pour cette chanson. Choisis-en une autre.");
      const section = p.entier ? morceauEntier(pr.lignes) : sectionKaraoke(pr.lignes, R.lignes) || debutKaraoke(pr.lignes, R.lignes);
      return [{ titre: p.choisie, section, langue: langue(pr.texte) }];
    }
    if (p.jeu === "karaoke") {
      const { titres } = await J.reserve({ styles: choisis, niveau: p.niveau, besoin: 12 });
      const prets = await J.avecParoles(titres, n, (pr) => !!sectionKaraoke(pr.lignes, R.lignes), avance);
      return prets.map(({ titre, paroles }) => ({ titre, section: sectionKaraoke(paroles.lignes, R.lignes), langue: langue(paroles.texte) }));
    }
    return [];
  }

  // Trois mauvaises réponses + la bonne, toutes différentes
  function propositions(bon, pool, nb, cle) {
    const k = (x) => Voxe.normaliser(cle(x));
    const autres = J.melanger(pool.filter((x) => k(x) && k(x) !== k(bon)));
    const res = [bon]; const vus = new Set([k(bon)]);
    const autreArtiste = autres.filter((x) => Voxe.normaliser(x.artiste) !== Voxe.normaliser(bon.artiste));
    for (const x of autreArtiste.concat(autres)) { if (res.length >= nb) break; if (!vus.has(k(x))) { vus.add(k(x)); res.push(x); } }
    return J.melanger(res);
  }

  /* ---------------- Complète la phrase : préparation ---------------- */
  function lignesJouables(texte) {
    return String(texte || "").split(/\r?\n/).map((l) => l.trim())
      .filter((l) => l && !/^\[|^\(|\]$/.test(l))
      .filter((l) => { const m = J.mots(l); return m.length >= 5 && m.length <= 16 && m.filter(motCachable).length >= 1; });
  }
  const motCachable = (m) => { const n = Voxe.normaliser(m); return n.length >= 4 && !J.MOTS_OUTILS.has(n) && !/\d/.test(n); };
  function questionPhrase(texte, R) {
    const lignes = lignesJouables(texte);
    const toutMots = [...new Set(J.mots(texte).filter(motCachable).map((m) => m.toLowerCase()))];
    for (const ligne of J.melanger(lignes)) {
      const mots = J.mots(ligne);
      const idx = mots.map((m, i) => (motCachable(m) ? i : -1)).filter((i) => i >= 0);
      if (idx.length < R.trous) continue;
      const trous = J.melanger(idx).slice(0, R.trous).sort((a, b) => a - b);
      const reponse = trous.map((i) => mots[i]);
      let choix = null;
      if (R.choix) {
        const bon = reponse[0].toLowerCase();
        let candidats = toutMots.filter((m) => !J.memeMot(m, bon));
        if (R.proches) candidats.sort((a, b) => Math.abs(a.length - bon.length) - Math.abs(b.length - bon.length) || (a[0] === bon[0] ? -1 : 1));
        else candidats = J.melanger(candidats);
        const pris = []; for (const c of candidats) { if (pris.length >= R.choix - 1) break; if (!pris.some((p) => J.memeMot(p, c))) pris.push(c); }
        if (pris.length < R.choix - 1) continue;
        choix = J.melanger([bon, ...(R.proches ? J.melanger(pris.slice(0, 6)).slice(0, R.choix - 1) : pris)]);
      }
      return { ligne, mots, trous, reponse, choix };
    }
    return {};
  }

  /* ---------------- Karaoké : préparation ---------------- */
  function sectionKaraoke(lignes, nb) {
    if (!lignes || lignes.length < nb + 2) return null;
    const ok = [];
    for (let s = 1; s + nb <= lignes.length; s++) {
      const bloc = lignes.slice(s, s + nb);
      const duree = bloc[bloc.length - 1].fin - bloc[0].t;
      if (duree < nb * 1.6 || duree > nb * 7) continue;
      if (bloc.some((l) => J.mots(l.texte).length < 2 || l.fin - l.t > 12)) continue;
      ok.push(bloc);
    }
    if (!ok.length) return null;
    const bloc = J.hasard(ok.slice(0, Math.max(1, Math.ceil(ok.length * 0.7))));
    const t0 = bloc[0].t - 0.6;
    return bloc.map((l) => ({ texte: l.texte, de: l.t - t0, a: Math.min(l.fin, l.t + 10) - t0 }));
  }
  // Morceau entier, ou à défaut le début : temps relatifs au premier vers
  function morceauEntier(lignes) { const t0 = lignes[0].t - 0.6; return lignes.map((l) => ({ texte: l.texte, de: l.t - t0, a: Math.min(l.fin, l.t + 10) - t0 })); }
  function debutKaraoke(lignes, nb) { return morceauEntier(lignes.slice(0, nb)); }
  function langue(texte) {
    const m = J.mots(texte).map((x) => Voxe.normaliser(x));
    const compte = (liste) => m.filter((x) => liste.includes(x)).length;
    const fr = compte(["je", "tu", "le", "la", "les", "est", "pas", "que", "et", "mon", "ma", "des", "dans", "c'est", "moi", "toi"]);
    const en = compte(["i", "you", "the", "and", "my", "is", "it", "me", "your", "in", "on", "that", "we", "don't", "i'm"]);
    const es = compte(["yo", "que", "el", "la", "mi", "tu", "y", "de", "en", "no", "te", "me", "pero", "como"]);
    return fr >= en && fr >= es * 0.8 ? "fr-FR" : es > en ? "es-ES" : "en-US";
  }

  /* ---------------- Déroulé d'une manche ---------------- */
  function jouerManche() {
    const m = P.manches[P.i];
    peindreHaut(); peindrePrecedentes();
    m.debut = performance.now();
    ({ blind: mancheBlind, phrase: manchePhrase, cover: mancheCover, karaoke: mancheKaraoke })[P.jeu](m);
  }

  // Calcul des points commun (blind, phrase, cover)
  function noter(m, juste, extra = {}) {
    if (m.resultat) return;
    arreterChrono();
    const reste = resteChrono();
    let points = 0;
    if (juste) {
      P.serie++; P.serieMax = Math.max(P.serieMax, P.serie);
      points = Math.round(100 + 10 * reste);
      if (P.serie >= 3) points *= 2;
      if (m.indice) points = Math.max(0, points - 50);
    } else P.serie = 0;
    P.score += points;
    P.temps.push((performance.now() - m.debut) / 1000);
    m.resultat = Object.assign({ juste, points }, extra);
    peindreHaut();
    return points;
  }

  function zoneReponse(html) { $("[data-reponse]").innerHTML = html; }
  const boutonChoix = (lettre, titre, sous, i) => `<button class="reponse" type="button" data-choix="${i}"><span class="reponse__touche">${lettre}</span><span class="reponse__texte"><span class="reponse__titre">${e(titre)}</span>${sous ? `<span class="reponse__sous">${e(sous)}</span>` : ""}</span><span class="reponse__etat" aria-hidden="true"></span></button>`;
  function formulaire(libelle, aide, avecIndice) {
    return `<form class="partie__form" data-form autocomplete="off">
      <div class="champ"><label for="saisie-jeu">${e(libelle)}</label><input id="saisie-jeu" type="text" data-saisie autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></div>
      <div class="partie__actions"><button class="btn btn--principal" type="submit">Valider ${I("fleche")}</button>${avecIndice ? `<button class="btn btn--secondaire" type="button" data-indice>${I("indice")} Indice · −50 pts</button>` : ""}</div>
      ${aide ? `<p class="t-petit">${e(aide)}</p>` : ""}
    </form>`;
  }
  const passer = `<button class="partie__passer" type="button" data-passer>${I("passer", "i-s")}<span>Passer la manche</span></button>`;

  function brancherChoix(m, surChoix) {
    const zone = $("[data-reponse]");
    zone.addEventListener("click", (ev) => { const b = ev.target.closest("[data-choix]"); if (b && !m.resultat) surChoix(Number(b.dataset.choix)); });
    const p = $("[data-passer]", zone); p && p.addEventListener("click", () => surChoix(-1));
    const f = $("[data-form]", zone); if (f) { f.addEventListener("submit", (ev) => { ev.preventDefault(); if (!m.resultat) surChoix($("[data-saisie]", f).value); }); setTimeout(() => $("[data-saisie]", f).focus(), 50); }
  }
  // Clavier : A–D pour les choix, Entrée pour la suite
  document.addEventListener("keydown", (ev) => {
    if (vues.partie.hidden || !P || ev.target.matches("input, textarea") || ev.metaKey || ev.ctrlKey) return;
    const k = ev.key.toUpperCase();
    if ("ABCD".includes(k) && k.length === 1) { const b = $(`[data-choix="${"ABCD".indexOf(k)}"]`); if (b) { ev.preventDefault(); b.click(); } }
    if (ev.key === "Enter") { const s = $("[data-suivante]"); if (s) { ev.preventDefault(); s.click(); } }
  });

  function correction(m, juste, points, phrase) {
    const t = m.titre;
    const derniere = P.i === P.manches.length - 1;
    const html = `<div class="correction" data-juste="${juste}">
        <p class="t-bloc">${juste ? (points ? `Bien joué ! +${pts(points)}` : "Bien joué !") : m.resultat && m.resultat.temps ? "Temps écoulé." : "Raté."}</p>
        <p class="t-petit">${phrase}</p>
      </div>
      <div class="correction__titre">
        ${t.pochette ? `<img src="${e(t.pochette.replace("600x600", "200x200"))}" alt="" width="64" height="64" loading="lazy">` : ""}
        <span><span class="recap__titre">${e(t.titre)}</span><span class="recap__artiste">${e(t.artiste)}${t.album ? " · " + e(t.album) : ""}</span></span>
        ${t.lien ? `<a class="icone-btn" href="${e(t.lien)}" target="_blank" rel="noopener" aria-label="Ouvrir « ${e(t.titre)} » dans Apple Music" title="Ouvrir dans Apple Music">${I("externe", "i-s")}</a>` : ""}
      </div>
      <div class="partie__actions">
        <button class="btn btn--principal" type="button" data-suivante>${derniere ? "Voir le résultat" : P.jeu === "karaoke" ? "Chanson suivante" : "Manche suivante"} ${I("fleche")}</button>
        <button class="btn btn--secondaire" type="button" data-reecouter>${I("lecture")} Réécouter</button>
      </div>`;
    return html;
  }
  function brancherSuite(m) {
    $("[data-suivante]").addEventListener("click", () => { couperSon(); if (P.i < P.manches.length - 1) { P.i++; jouerManche(); } else finir(); });
    $("[data-reecouter]").addEventListener("click", () => jouer(m.titre.preview, 15));
    setTimeout(() => { const s = $("[data-suivante]"); s && s.focus({ preventScroll: true }); }, 60);
  }

  /* ---------------- Blind test ---------------- */
  const onde = () => `<div class="ecran__onde ecran__onde--jeu" aria-hidden="true">${Array.from({ length: 48 }, (_, i) => `<i style="--d:${(i % 7) * 0.09}s;--h:${8 + ((i * 37) % 20)}px"></i>`).join("")}</div>`;
  function mancheBlind(m) {
    const R = P.regle;
    ecran(`${haut("Extrait en cours", libelleManche())}<p class="ecran__titre">Quel est ce titre ?</p>${onde()}<p class="ecran__infos t-legende">${e(infosPartie())} · extrait de ${R.extrait} s</p>`, "ecoute");
    zoneReponse(`<h2 class="t-bloc">Ta réponse</h2>${R.choix ? `<div class="reponses">${m.choix.map((c, i) => boutonChoix("ABCD"[i], c.titre, c.artiste, i)).join("")}</div>` : formulaire("Titre du morceau", "Les fautes de frappe et ce qui se prononce pareil sont acceptés.")}
      <div class="partie__actions">${passer}${R.choix ? `<span class="t-petit partie__clavier">Au clavier : touches A, B, C, D</span>` : ""}</div>`);
    jouer(m.titre.preview, R.extrait, m.debutAudio || 0);
    const finir = (choix) => {
      if (m.resultat) return;
      couperSon();
      let juste = false;
      if (choix === -1) juste = false;
      else if (typeof choix === "number") juste = m.choix[choix] === m.titre;
      else juste = J.correspond(choix, m.titre.titre);
      const points = noter(m, juste, { temps: choix === undefined, reponse: choix });
      ecran(`${haut(juste ? "Trouvé" : "C'était", libelleManche())}<p class="ecran__titre">${e(m.titre.titre)}</p><p class="ecran__artiste">${e(m.titre.artiste)}</p><p class="ecran__infos t-legende">${e(infosPartie())}</p>`, "resultat");
      marquerChoix(m, (c) => c === m.titre, choix);
      const z = $("[data-reponse]");
      z.insertAdjacentHTML("beforeend", correction(m, juste, points, juste ? (P.serie >= 3 ? `Série de ${P.serie} : points doublés.` : "Plus tu réponds vite, plus tu marques.") : `C'était « ${e(m.titre.titre)} » de ${e(m.titre.artiste)}.${P.serieMax >= 3 ? "" : ""}`));
      cacherSaisie(); brancherSuite(m);
    };
    brancherChoix(m, finir);
    lancerChrono(R.temps, () => finir(undefined));
  }
  function marquerChoix(m, estBon, choix) {
    $$("[data-choix]").forEach((b) => {
      const i = Number(b.dataset.choix), c = m.choix[i];
      b.disabled = true;
      if (estBon(c, i)) { b.dataset.etat = "juste"; $(".reponse__etat", b).innerHTML = I("juste"); }
      else if (i === choix) { b.dataset.etat = "fausse"; $(".reponse__etat", b).innerHTML = I("fermer"); }
      else b.dataset.etat = "estompe";
    });
  }
  function cacherSaisie() {
    const f = $("[data-form]"); if (f) { $$("input, button", f).forEach((x) => (x.disabled = true)); $(".partie__actions", f).hidden = true; }
    const p = $("[data-passer]"); if (p) p.closest(".partie__actions").remove();
  }

  /* ---------------- Complète la phrase ---------------- */
  function ligneATrous(m, reveler) {
    return m.mots.map((mot, i) => {
      const t = m.trous.indexOf(i);
      if (t < 0) return e(mot);
      if (reveler) return `<mark>${e(mot)}</mark>`;
      const n = Voxe.normaliser(mot).length;
      return P.regle.trous > 1 && !P.regle.choix ? `<span class="trou">____</span>` : `<span class="trou" aria-label="${n} lettres">${"_ ".repeat(n).trim()}</span>`;
    }).join(" ");
  }
  function manchePhrase(m) {
    const R = P.regle;
    const ecranPhrase = (reveler, statut) => ecran(`${haut(statut || "Complète la phrase", libelleManche())}<p class="ecran__titre ecran__titre--phrase">« ${ligneATrous(m, reveler)} »</p><p class="ecran__artiste">${e(m.titre.artiste)} — ${e(m.titre.titre)}</p>
      ${m.indice ? `<div class="ecran__sep"></div><p class="ecran__paroles"><span class="t-legende">Indice</span><q>${m.reponse.map((w) => `${Voxe.normaliser(w).length} lettres, commence par ${e(w[0].toUpperCase())}`).join(" ; ")}</q></p>` : ""}
      <p class="ecran__infos t-legende">${e(infosPartie())}${R.choix ? "" : " · réponse à écrire"}</p>`);
    ecranPhrase(false);
    zoneReponse(`<h2 class="t-bloc">Ta réponse</h2>${R.choix ? `<div class="reponses reponses--mots">${m.choix.map((c, i) => boutonChoix("ABCD"[i], c, "", i)).join("")}</div>` : formulaire(R.trous > 1 ? "Les 2 mots manquants, dans l'ordre" : "Mot manquant", "Ce qui se prononce pareil est accepté : « vile » compte comme « ville ».", R.indice)}
      <div class="partie__actions">${passer}</div>`);
    const ind = $("[data-indice]"); ind && ind.addEventListener("click", () => { m.indice = true; ind.disabled = true; ecranPhrase(false); });
    const finir = (choix) => {
      if (m.resultat) return;
      let juste = false;
      if (typeof choix === "number") juste = choix >= 0 && J.memeMot(m.choix[choix], m.reponse[0]);
      else if (typeof choix === "string") { const dits = J.mots(choix); juste = dits.length >= m.reponse.length && m.reponse.every((w, i) => J.memeMot(dits[i], w)); }
      const points = noter(m, juste, { temps: choix === undefined, reponse: choix });
      ecranPhrase(true, juste ? "Trouvé" : "La phrase");
      if (R.choix) marquerChoix(m, (c) => J.memeMot(c, m.reponse[0]), choix);
      $("[data-reponse]").insertAdjacentHTML("beforeend", correction(m, juste, points, juste ? (m.indice ? "Indice utilisé : −50 pts." : "Plus tu réponds vite, plus tu marques.") : `Il fallait « ${e(m.reponse.join(" … "))} ».`));
      cacherSaisie(); brancherSuite(m);
    };
    brancherChoix(m, finir);
    lancerChrono(R.temps, () => finir(undefined));
  }

  /* ---------------- Trouve la cover ---------------- */
  function mancheCover(m) {
    const R = P.regle;
    ecran(`<div class="ecran-pochette">
        <div class="ecran-pochette__image" data-pochette>${R.mode === "mosaique" ? `<canvas width="240" height="240" aria-label="Pochette à reconnaître"></canvas>` : `<img src="${e(m.titre.pochette)}" alt="Pochette à reconnaître" width="240" height="240">`}</div>
        <div class="ecran-pochette__texte">${haut("Trouve la cover", libelleManche())}<p class="ecran__titre">À qui est cette pochette ?</p><p class="ecran__artiste">${R.mode === "mosaique" ? "Elle se précise petit à petit." : "Elle sort du flou petit à petit."}</p><p class="ecran__infos t-legende">${e(infosPartie())}</p></div>
      </div>`, "resultat");
    zoneReponse(`<h2 class="t-bloc">Ta réponse</h2>${R.choix ? `<div class="reponses">${m.choix.map((c, i) => boutonChoix("ABCD"[i], c.album, c.artiste, i)).join("")}</div>` : formulaire("Nom de l'album", "« Deluxe », « EP » et les fautes de frappe ne comptent pas.")}
      <div class="partie__actions">${passer}</div>`);
    const zone = $("[data-pochette]");
    const img = new Image(); img.src = m.titre.pochette;
    let rendu = () => {};
    if (R.mode === "mosaique") {
      const cv = $("canvas", zone), ctx = cv.getContext("2d"), petit = document.createElement("canvas"), pctx = petit.getContext("2d");
      rendu = (ratio) => { if (!img.complete || !img.naturalWidth) return; const n = Math.max(2, Math.round(R.de + (R.a - R.de) * ratio)); petit.width = petit.height = n; pctx.imageSmoothingEnabled = true; pctx.drawImage(img, 0, 0, n, n); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(petit, 0, 0, n, n, 0, 0, cv.width, cv.height); };
    } else {
      const im = $("img", zone);
      rendu = (ratio) => { im.style.filter = `blur(${(R.de + (R.a - R.de) * Math.min(1, ratio * 1.1)).toFixed(1)}px)`; };
    }
    const net = () => { const t = $("[data-pochette]"); if (!t) return; t.innerHTML = `<img src="${e(m.titre.pochette)}" alt="Pochette de ${e(m.titre.album)}" width="240" height="240">`; };
    const finir = (choix) => {
      if (m.resultat) return;
      let juste = false;
      if (typeof choix === "number") juste = choix >= 0 && m.choix[choix] === m.titre;
      else if (typeof choix === "string") juste = J.correspond(choix, m.titre.album);
      const points = noter(m, juste, { temps: choix === undefined, reponse: choix });
      net();
      const t = $(".ecran-pochette__texte"); if (t) t.innerHTML = `${haut(juste ? "Trouvé" : "C'était", libelleManche())}<p class="ecran__titre">${e(m.titre.album)}</p><p class="ecran__artiste">${e(m.titre.artiste)}</p><p class="ecran__infos t-legende">${e(infosPartie())}</p>`;
      if (R.choix) marquerChoix(m, (c) => c === m.titre, choix);
      $("[data-reponse]").insertAdjacentHTML("beforeend", correction(m, juste, points, juste ? "Plus tu réponds tôt, plus tu marques." : `C'était « ${e(m.titre.album)} » de ${e(m.titre.artiste)}.`));
      cacherSaisie(); brancherSuite(m);
    };
    brancherChoix(m, finir);
    const go = () => { if (m.resultat || !P || !P.manches.includes(m)) return; lancerChrono(R.temps, () => finir(undefined), (reste) => rendu(1 - reste / R.temps)); };
    if (img.complete && img.naturalWidth) go(); else { rendu(0); img.onload = go; img.onerror = () => { Voxe.toast("Pochette introuvable, manche passée."); finir(-1); }; }
  }

  /* ---------------- Karaoké ---------------- */
  let micro = null;
  function arreterMicro() { if (micro) { micro.stop = true; try { micro.rec.abort(); } catch (er) {} micro = null; } }
  function mancheKaraoke(m) {
    const R = P.regle;
    const s = m.section;
    ecran(`${haut("Karaoké", libelleManche())}<p class="ecran__titre">${e(m.titre.titre)}</p><p class="ecran__artiste">${e(m.titre.artiste)}</p><div class="ecran__sep"></div>
      <p class="ecran__paroles"><span class="t-legende">À chanter</span><q>${s.length} lignes, ${Math.round(s[s.length - 1].a)} secondes</q></p><p class="ecran__infos t-legende">${e(infosPartie())}</p>`, "resultat");
    figerChrono(Math.round(s[s.length - 1].a), Math.round(s[s.length - 1].a));
    zoneReponse(`<h2 class="t-bloc">Prépare-toi</h2>
      <p class="t-petit">Écoute l'air si tu veux, puis lance-toi : les paroles défilent au rythme du morceau. Chante sans musique, près du micro.</p>
      <div class="partie__actions"><button class="btn btn--principal" type="button" data-karaoke-pret>${I("micro")} Je suis prêt</button><button class="btn btn--secondaire" type="button" data-air>${I("lecture")} Écouter l'air</button></div>
      <p class="t-petit karaoke__note">${R.affichage === "trous" ? "Expert : un mot sur deux est caché, à toi de le retrouver." : R.affichage === "suivante" ? "Difficile : seules la ligne en cours et la suivante s'affichent." : "Toutes les lignes sont affichées."}</p>`);
    const air = $("[data-air]");
    air.addEventListener("click", () => {
      if (sons.audio && !sons.audio.paused) { couperSon(); air.innerHTML = `${I("lecture")} Écouter l'air`; return; }
      const a = jouer(m.titre.preview, 30); air.innerHTML = `${I("pause")} Arrêter l'air`;
      a.addEventListener("pause", () => { if (air.isConnected) air.innerHTML = `${I("lecture")} Écouter l'air`; }, { once: true });
    });
    $("[data-karaoke-pret]").addEventListener("click", (ev) => preparerMicro(m, ev.currentTarget));
  }
  // Vérifie le micro AVANT de lancer les paroles : demande l'autorisation et explique clairement ce qui bloque.
  async function preparerMicro(m, bouton) {
    bouton.disabled = true; bouton.innerHTML = `${I("micro")} Ouverture du micro…`;
    const souci = (titre, texte) => {
      ecran(`${haut("Micro", "")}<p class="ecran__titre">${e(titre)}</p><p class="ecran__artiste">${e(texte)}</p>`, "message");
      zoneReponse(`<div class="partie__actions"><button class="btn btn--principal" type="button" data-reessayer-micro>Réessayer</button><button class="btn btn--secondaire" type="button" data-retour-jeux>Retour aux jeux</button></div>`);
      $("[data-reessayer-micro]").addEventListener("click", () => mancheKaraoke(m));
      $("[data-retour-jeux]").addEventListener("click", quitter);
    };
    if (!SR) return souci("Karaoké indisponible ici", "Ce navigateur n'a pas de reconnaissance vocale : ouvre Voxe dans Chrome, Edge ou Safari.");
    if (!window.isSecureContext || location.protocol === "file:") return souci("Ouvre le site en ligne", "Le micro ne marche que sur une adresse https (le site en ligne) ou sur localhost, pas en ouvrant le fichier directement.");
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try { const flux = await navigator.mediaDevices.getUserMedia({ audio: true }); flux.getTracks().forEach((t) => t.stop()); }
      catch (er) {
        const refus = er && (er.name === "NotAllowedError" || er.name === "SecurityError");
        return souci(refus ? "Micro refusé" : "Aucun micro trouvé", refus ? "Autorise le micro pour ce site (cadenas à gauche de l'adresse → Micro : autoriser), puis réessaie." : "Branche ou active un micro, puis réessaie.");
      }
    }
    try { chanter(m); }
    catch (er) { console.error("[Voxe karaoké]", er); souci("Le karaoké n'a pas pu démarrer", String((er && er.message) || er)); }
  }
  function chanter(m) {
    const R = P.regle, s = m.section;
    couperSon();
    const fin = s[s.length - 1].a;
    // Affichage des paroles dans l'écran
    const cache = (texte, i) => J.mots(texte).map((w, j) => (R.affichage === "trous" && (j + i) % 2 === 1 ? `<span class="trou">${"_".repeat(Math.min(8, Voxe.normaliser(w).length))}</span>` : e(w))).join(" ");
    ecran(`<div class="karaoke" data-karaoke>${s.map((l, i) => `<p class="karaoke__ligne" data-ligne="${i}" ${R.affichage === "suivante" && i > 1 ? "hidden" : ""}><span class="karaoke__texte">${cache(l.texte, i)}</span><span class="karaoke__barre"><i></i></span></p>`).join("")}</div>
      <p class="karaoke__compte" data-compte-a-rebours>3</p>`, "karaoke");
    zoneReponse(`<h2 class="t-bloc">Voxe t'entend</h2><p class="karaoke__entendu" data-entendu>…</p>
      <div class="partie__actions"><button class="btn btn--secondaire" type="button" data-arreter>Arrêter et noter</button></div>`);
    // Micro (reconnaissance vocale du navigateur)
    const rec = new SR();
    rec.lang = m.langue; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    const mic = (micro = { rec, finals: [], interim: "", stop: false, erreur: null });
    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) { const r = ev.results[i]; if (r.isFinal) mic.finals.push(r[0].transcript); else interim += r[0].transcript; }
      mic.interim = interim;
      const vu = (mic.finals.join(" ") + " " + interim).trim();
      const z = $("[data-entendu]"); if (z) z.textContent = vu ? "« " + vu.split(/\s+/).slice(-14).join(" ") + " »" : "…";
    };
    // « network » : le navigateur n'arrive pas à joindre son service de reconnaissance (fréquent sur Brave et Opera)
    let relances = 0;
    rec.onerror = (ev) => {
      console.warn("[Voxe karaoké] reconnaissance vocale :", ev.error);
      if (["not-allowed", "service-not-allowed", "audio-capture", "network", "language-not-supported"].includes(ev.error)) mic.erreur = ev.error;
    };
    rec.onend = () => { if (!mic.stop && !mic.erreur && relances++ < 40) { try { rec.start(); } catch (er) {} } };
    try { rec.start(); } catch (er) { mic.erreur = "start"; }
    // 3, 2, 1… puis défilement
    let t0 = 0, raf = 0, termine = false;
    const compte = $("[data-compte-a-rebours]");
    const depart = performance.now() + 3000;
    const boucle = () => {
      if (!P || !P.manches.includes(m) || termine) return;
      const now = performance.now();
      if (mic.erreur) return echec();
      if (now < depart) { compte.textContent = String(Math.ceil((depart - now) / 1000)); raf = requestAnimationFrame(boucle); return; }
      if (!t0) { t0 = now; compte.hidden = true; lancerChrono(fin, null); }
      const t = (now - t0) / 1000;
      s.forEach((l, i) => {
        const el = $(`[data-ligne="${i}"]`); if (!el) return;
        const actif = t >= l.de && t < l.a, passe = t >= l.a;
        el.dataset.etat = actif ? "actif" : passe ? "passe" : "a-venir";
        if (R.affichage === "suivante") el.hidden = !(actif || (t < l.de && (i === 0 || t >= s[i - 1].de)) || (passe && i === s.length - 1));
        const b = $(".karaoke__barre i", el); if (b) b.style.transform = `scaleX(${Math.max(0, Math.min(1, (t - l.de) / (l.a - l.de)))})`;
      });
      const actif = $('[data-etat="actif"]', $("[data-karaoke]")); if (actif) actif.scrollIntoView({ block: "nearest", behavior: Voxe.reduireAnimations() ? "auto" : "smooth" });
      if (t >= fin + 0.4) return conclure();
      raf = requestAnimationFrame(boucle);
    };
    raf = requestAnimationFrame(boucle);
    $("[data-arreter]").addEventListener("click", () => conclure());
    function echec() {
      termine = true; cancelAnimationFrame(raf); arreterChrono(); arreterMicro();
      const msg = mic.erreur === "network" ? ["Reconnaissance vocale injoignable", "Ce navigateur bloque son service de reconnaissance vocale (souvent Brave ou Opera). Essaie Chrome ou Edge."]
        : mic.erreur === "language-not-supported" ? ["Langue non prise en charge", "Ce navigateur ne reconnaît pas la langue de cette chanson."]
        : mic.erreur === "audio-capture" ? ["Aucun micro trouvé", "Branche ou active un micro, puis réessaie."]
        : ["Micro refusé", "Autorise le micro pour ce site (cadenas à gauche de l'adresse), puis réessaie."];
      ecran(`${haut("Micro", "")}<p class="ecran__titre">${e(msg[0])}</p><p class="ecran__artiste">${e(msg[1])}</p>`, "message");
      zoneReponse(`<div class="partie__actions"><button class="btn btn--principal" type="button" data-reessayer-micro>Réessayer</button></div>`);
      $("[data-reessayer-micro]").addEventListener("click", () => mancheKaraoke(m));
    }
    function conclure() {
      if (termine) return; termine = true;
      cancelAnimationFrame(raf); arreterChrono();
      const z = $("[data-arreter]"); if (z) { z.disabled = true; z.textContent = "Je calcule…"; }
      mic.stop = true; try { rec.stop(); } catch (er) {}
      // Laisse arriver les derniers résultats du navigateur
      setTimeout(() => { try { rec.abort(); } catch (er) {} if (micro === mic) micro = null; noterKaraoke(m, mic); }, 1200);
    }
  }
  function noterKaraoke(m, mic) {
    if (!P || !P.manches.includes(m) || m.resultat) return;
    const s = m.section;
    const chantes = J.mots((mic.finals.join(" ") + " " + mic.interim).trim());
    const attendus = s.flatMap((l) => J.mots(l.texte));
    const trouves = J.aligner(chantes, attendus);
    const total = attendus.length, ok = trouves.filter(Boolean).length;
    const pct = total ? Math.round((ok / total) * 100) : 0;
    const points = Math.round(pct * 10);
    P.score += points;
    const juste = pct >= 50;
    if (juste) { P.serie++; P.serieMax = Math.max(P.serieMax, P.serie); } else P.serie = 0;
    m.resultat = { juste, points, pct };
    const faites = P.manches.filter((x) => x.resultat);
    P.moyenne = Math.round(faites.reduce((a, x) => a + x.resultat.pct, 0) / faites.length);
    P.temps.push(s[s.length - 1].a);
    peindreHaut();
    let k = 0;
    ecran(`<div class="karaoke karaoke--bilan">${s.map((l) => `<p class="karaoke__ligne">${J.mots(l.texte).map((w) => `<span class="${trouves[k++] ? "mot-ok" : "mot-rate"}">${e(w)}</span>`).join(" ")}</p>`).join("")}</div>`, "karaoke");
    const verdict = pct >= 85 ? "Impeccable." : pct >= 65 ? "Belle prestation." : pct >= 40 ? "Pas mal, encore un effort." : chantes.length ? "Voxe a eu du mal à te suivre." : "Voxe n'a rien entendu.";
    zoneReponse(`<div class="correction" data-juste="${juste}"><p class="karaoke__pct num">${pct} %</p><p class="t-bloc">${verdict} +${pts(points)}</p>
      <p class="t-petit">${ok} mots justes sur ${total}. En clair : les mots trouvés ; en taupe : ceux que Voxe n'a pas reconnus.</p></div>`);
    $("[data-reponse]").insertAdjacentHTML("beforeend", correction(m, juste, 0, "").replace(/<div class="correction"[\s\S]*?<\/div>\s*/, ""));
    brancherSuite(m);
  }

  /* ================================================================
   * VUE 3 — Fin de partie
   * ================================================================ */
  function finir() {
    P.fini = true; arreterChrono(); couperSon();
    const rec = records(); const avant = rec[P.jeu];
    const nouveau = !avant || P.score > avant.points;
    if (nouveau) rec[P.jeu] = { points: P.score, serie: P.serieMax, date: new Date().toISOString(), niveau: P.niveau };
    else if (P.serieMax > (avant.serie || 0)) rec[P.jeu].serie = P.serieMax;
    stock.ecrire("voxe.jeux.records", rec);
    const parties = stock.lire("voxe.jeux.parties", []); parties.unshift({ jeu: P.jeu, points: P.score, date: new Date().toISOString() }); stock.ecrire("voxe.jeux.parties", parties.slice(0, 50));
    const memes = parties.filter((x) => x.jeu === P.jeu); const rang = memes.filter((x) => x.points > P.score).length + 1;
    const bons = P.manches.filter((m) => m.resultat && m.resultat.juste).length;
    const t = texteJeu(P.jeu);
    const meilleure = Math.max(0, ...P.manches.map((m) => (m.resultat && m.resultat.points) || 0));
    const moyenTemps = P.temps.length ? (P.temps.reduce((a, b) => a + b, 0) / P.temps.length).toFixed(1).replace(".", ",") : "–";
    const stats = P.jeu === "karaoke"
      ? [["Justesse moyenne", (P.moyenne || 0) + " %"], ["Chansons réussies", `${bons} sur ${P.manches.length}`], ["Meilleure chanson", "+" + pts(meilleure)], ["Classement perso", `${rang}${rang === 1 ? "er" : "e"} sur ${memes.length} partie${memes.length > 1 ? "s" : ""}`]]
      : [["Bonnes réponses", `${bons} sur ${P.manches.length}`], ["Temps moyen", moyenTemps + " s"], ["Meilleure manche", "+" + pts(meilleure)], ["Classement perso", `${rang}${rang === 1 ? "er" : "e"} sur ${memes.length} partie${memes.length > 1 ? "s" : ""}`]];
    vues.fin.innerHTML = `
      <div class="fin__bilan">
        <div class="facade facade--fin"><div class="ecran" data-etat="resultat"><div class="ecran__contenu entre">
          ${haut("Partie terminée", P.jeu === "karaoke" ? `${P.moyenne || 0} %` : `${bons} / ${P.manches.length}`)}
          <p class="ecran__titre">${pts(P.score).replace(" pts", " points").replace(" pt", " point")}</p>
          <p class="ecran__artiste">${nouveau ? (avant ? `Nouveau record : +${pts(P.score - avant.points)} sur l'ancien` : "Premier record sur ce jeu") : `Record à battre : ${pts(avant.points)}`}</p>
          <div class="ecran__sep"></div>
          <p class="ecran__paroles"><span class="t-legende">Série</span><q>${P.serieMax} ${P.jeu === "karaoke" ? "chanson" : "bonne réponse"}${P.serieMax > 1 ? "s" : ""} d'affilée</q></p>
          <p class="ecran__infos t-legende">${e(t.nom)} · ${e(infosPartie())}</p>
        </div></div></div>
        <dl class="fin__chiffres">${stats.map(([k, v]) => `<div><dt class="t-legende">${e(k)}</dt><dd>${e(v)}</dd></div>`).join("")}</dl>
        <div class="partie__actions">
          <button class="btn btn--principal" type="button" data-rejouer>Rejouer ${I("fleche")}</button>
          <button class="btn btn--secondaire" type="button" data-reglages>Changer de style ou de niveau</button>
        </div>
      </div>
      <div class="fin__recap">
        <div class="fin__entete"><h2 class="t-bloc">Récap de la partie</h2><span class="t-petit">▶ pour réécouter</span></div>
        <ul class="recap">${P.manches.map((m, i) => ligneRecap(m, i)).join("")}</ul>
      </div>`;
    montrer("fin");
    $("[data-rejouer]").addEventListener("click", () => lancerPartie());
    $("[data-reglages]").addEventListener("click", () => { P = null; montrer("choix"); rendreChoix(); });
  }

  window.addEventListener("beforeunload", () => { arreterMicro(); couperSon(); });
  rendreChoix();
  if (memo.choisie) { peindreChansons(); verifierChanson(memo.choisie); }
  const h = location.hash.slice(1); if (JEUX[h]) { memo.jeu = h; rendreChoix(); }
})();
