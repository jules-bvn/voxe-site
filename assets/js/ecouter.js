/* Voxe — écran d'écoute (appli web connectée). */
(function () {
  "use strict";
  const { $, $$, echapper: e, icone } = Voxe;
  const session = Voxe.store.session();
  let transcriptionBrute = "";
  let resultats = [];

  // Compte
  $("[data-compte]").innerHTML = session
    ? `<a class="compte" href="#" data-deconnexion title="Se déconnecter"><span>${e(session.prenom)}</span><span class="compte__avatar" aria-hidden="true">${e((session.prenom || "?")[0].toUpperCase())}</span></a>`
    : `<a class="btn btn--secondaire" href="connexion.html">Connexion</a>`;
  const deco = $("[data-deconnexion]");
  deco && deco.addEventListener("click", (ev) => { ev.preventDefault(); Voxe.store.fermerSession(); location.href = "index.html"; });

  // Pays
  const pays = $("[data-pays]");
  pays.value = Voxe.store.reglages().pays;
  pays.addEventListener("change", () => Voxe.store.enregistrerReglages({ pays: pays.value }));

  // Poste
  const poste = Voxe.monterPoste($("#poste"), {
    rechercheArtiste: $("[data-recherche-artiste]"),
    pays: () => pays.value,
    auResultat: (rep) => traiter(rep),
  });
  poste.ecran.message("Prêt", (Voxe.contenu.ecoute || {}).pretTitre || "Appuie sur Écouter", (Voxe.contenu.ecoute || {}).pretSous || "", Voxe.config.demo ? "Mode démonstration · résultats fictifs" : "");

  function traiter(rep) {
    resultats = rep.resultats || [];
    transcriptionBrute = rep.transcription || "";
    $("#paroles").value = rep.transcription || "";
    if (session) Voxe.store.ajouterHistorique(resultats);
    rendreResultats(); rendreRecents();
  }

  // Liste de résultats (le premier est sur l'écran)
  const ligne = (p, rang, opts = {}) => {
    const fav = Voxe.store.estFavori(p);
    const duree = Number(($('input[name="duree"]:checked') || {}).value || 12);
    const meta = [p.artiste, (p.source || "").toLowerCase(), Voxe.temps(p.offset_ms), opts.date ? new Date(opts.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) : ""].filter(Boolean).join(" · ");
    return `<li class="ligne" data-cle="${e(Voxe.cle(p))}">
      <span class="ligne__rang">${String(rang).padStart(2, "0")}</span>
      <div><p class="ligne__titre">${e(p.titre)}</p><p class="ligne__meta">${e(meta)}</p></div>
      <span class="ligne__score">${p.score != null ? Math.round(p.score) + " %" : ""}</span>
      ${opts.supprimer
        ? `<button class="icone-btn" type="button" data-supprimer aria-label="Retirer ${e(p.titre)} de l'historique">${icone("corbeille", "i-s")}</button>`
        : `<button class="icone-btn" type="button" data-favori aria-pressed="${fav}" aria-label="${fav ? "Retirer des" : "Ajouter aux"} favoris : ${e(p.titre)}">${icone("etoile", "i-s")}</button>`}
      <button class="extrait" type="button" data-extrait data-duree="${duree}" aria-label="Écouter l'extrait de ${e(p.titre)}">${icone("lecture")}<span>${duree} s</span></button>
    </li>`;
  };
  function brancher(liste, source) {
    liste.onclick = (ev) => {
      const li = ev.target.closest(".ligne"); if (!li) return;
      const p = source().find((x) => Voxe.cle(x) === li.dataset.cle); if (!p) return;
      if (ev.target.closest("[data-favori]")) {
        const on = Voxe.store.basculerFavori(p); const b = ev.target.closest("[data-favori]");
        b.setAttribute("aria-pressed", String(on)); Voxe.toast(on ? `« ${p.titre} » ajouté aux favoris.` : `« ${p.titre} » retiré des favoris.`);
        if (liste.matches("[data-liste-favoris]")) rendreFavoris();
      } else if (ev.target.closest("[data-extrait]")) {
        const b = ev.target.closest("[data-extrait]"); Voxe.Lecteur.basculer(b, p, Number(b.dataset.duree));
      } else if (ev.target.closest("[data-supprimer]")) {
        Voxe.store.retirerHistorique(li.dataset.cle); rendreHistorique(); rendreRecents();
      } else if (!ev.target.closest("button")) {
        poste.afficher(p);
      }
    };
  }
  function rendreResultats() {
    const autres = resultats.slice(1);
    autres.slice(0, 4).forEach((p) => Voxe.trouverExtrait(p));
    const el = $("[data-resultats]");
    el.innerHTML = autres.length ? autres.map((p, i) => ligne(p, i + 2)).join("") : `<li class="vide">${resultats.length ? "Un seul résultat fiable : il est sur l'écran." : "Les autres propositions apparaîtront ici après une écoute."}</li>`;
  }
  brancher($("[data-resultats]"), () => resultats);

  // Paroles corrigées → relance
  $("[data-editeur]").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const texte = $("#paroles").value.trim(); const aide = $("[data-editeur-aide]");
    if (texte.split(/\s+/).filter((m) => m.length >= 3).length < 3) { aide.textContent = "Il faut au moins trois mots bien compris pour chercher par les paroles."; aide.classList.remove("ok"); return; }
    poste.ecran.analyse();
    try {
      const rep = await Voxe.api.paroles(texte, { transcriptionBrute, pays: pays.value, artiste: poste.recherche ? poste.recherche.valeur : "" });
      const res = rep.resultats || [];
      if (res.length) poste.afficher({ ...res[0], paroles: texte }); else poste.ecran.message("Aucun résultat sûr", "Ces paroles ne collent à aucun morceau", "Essaie avec d'autres mots du refrain.");
      const corrige = transcriptionBrute && Voxe.normaliser(texte) !== Voxe.normaliser(transcriptionBrute);
      traiter({ ...rep, transcription: texte });
      aide.textContent = corrige ? "Correction mémorisée : Voxe la réutilisera." : "Mal compris ? Corrige le texte : Voxe retiendra la correction.";
      aide.classList.toggle("ok", !!corrige);
    } catch (err) { poste.ecran.message("Erreur", "Le serveur ne répond pas", "Réessaie dans un instant."); }
  });

  // Dernières recherches
  function rendreRecents() {
    const h = Voxe.store.historique().slice(0, 3);
    $("[data-recents]").innerHTML = h.length
      ? h.map((p) => `<tr><td>${new Date(p.date).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(",", "")}</td><td>${e(p.titre)}</td><td>${e(p.artiste)}</td></tr>`).join("")
      : `<tr><td colspan="3" style="text-transform:none;letter-spacing:0;font-size:13px">${session ? "Tes recherches apparaîtront ici." : "Connecte-toi pour garder tes recherches."}</td></tr>`;
  }

  // Historique & favoris
  function rendreHistorique() {
    const q = Voxe.normaliser($("#filtre-historique").value);
    const h = Voxe.store.historique().filter((p) => !q || Voxe.normaliser(p.titre + " " + p.artiste).includes(q));
    $("[data-liste-historique]").innerHTML = h.length ? h.map((p, i) => ligne(p, i + 1, { supprimer: true, date: p.date })).join("") : `<li class="vide">${q ? "Aucun morceau ne correspond." : "Aucune recherche enregistrée pour l'instant."}</li>`;
  }
  function rendreFavoris() {
    const f = Voxe.store.favoris();
    $("[data-liste-favoris]").innerHTML = f.length ? f.map((p, i) => ligne(p, i + 1, { date: p.date })).join("") : `<li class="vide">Aucun favori. Clique sur l'étoile à côté d'un résultat pour le garder ici.</li>`;
  }
  brancher($("[data-liste-historique]"), () => Voxe.store.historique());
  brancher($("[data-liste-favoris]"), () => Voxe.store.favoris());
  $("#filtre-historique").addEventListener("input", rendreHistorique);
  $("[data-nettoyer]").addEventListener("click", () => { Voxe.store.viderHistorique(); rendreHistorique(); rendreRecents(); Voxe.toast("Historique nettoyé : seuls les favoris restent."); });

  // Onglets (clavier : flèches gauche/droite)
  const onglets = $$('[role="tab"]');
  function ouvrir(tab) {
    Voxe.Lecteur.arreter();
    onglets.forEach((t) => { const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls")).hidden = !on; });
    if (tab.id === "tab-historique") rendreHistorique();
    if (tab.id === "tab-favoris") rendreFavoris();
  }
  onglets.forEach((t, i) => {
    t.addEventListener("click", () => ouvrir(t));
    t.addEventListener("keydown", (ev) => { if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { const n = onglets[(i + (ev.key === "ArrowRight" ? 1 : -1) + onglets.length) % onglets.length]; n.focus(); ouvrir(n); } });
  });
  $("[data-voir-historique]").addEventListener("click", () => ouvrir($("#tab-historique")));
  if (location.hash === "#historique") ouvrir($("#tab-historique"));
  if (location.hash === "#favoris") ouvrir($("#tab-favoris"));

  rendreResultats(); rendreRecents();
})();
