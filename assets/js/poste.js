/* Voxe — le « poste » : écran, bouton Écouter, réglages, touches 1–6, artiste. Partagé par l'accueil et l'écran d'écoute. */
(function () {
  "use strict";
  const { $, $$ } = Voxe;

  const EXEMPLE = { certain: true, titre: "Sous la pluie", artiste: "Lino Vega", score: 97, source: "Mélodie + paroles", offset_ms: 72000, paroles: "j'ai fait le tour de la ville" };

  /**
   * @param {HTMLElement} racine  élément .facade
   * @param {object} o
   *   rechercheArtiste : élément .recherche (peut être hors de la façade)
   *   avantDepart()    : retourne false pour bloquer l'écoute (ex. essai déjà utilisé)
   *   auResultat(rep)  : réponse de l'API { transcription, resultats }
   */
  Voxe.monterPoste = function (racine, o = {}) {
    const ecran = new Voxe.Ecran($(".ecran", racine));
    let courante = null;

    // Réglages (mémorisés)
    const reglages = Voxe.store.reglages();
    $$('input[name="mode"]', racine).forEach((r) => { r.checked = r.value === reglages.mode; r.addEventListener("change", () => Voxe.store.enregistrerReglages({ mode: r.value })); });
    $$('input[name="duree"]', racine).forEach((r) => { r.checked = Number(r.value) === Number(reglages.duree); r.addEventListener("change", () => Voxe.store.enregistrerReglages({ duree: Number(r.value) })); });

    const recherche = o.rechercheArtiste ? new Voxe.RechercheArtiste(o.rechercheArtiste, { surChange: o.surArtiste }) : null;

    const options = () => ({
      mode: ($('input[name="mode"]:checked', racine) || {}).value || "melodie-paroles",
      duree: Number(($('input[name="duree"]:checked', racine) || {}).value || 12),
      pays: o.pays ? o.pays() : Voxe.store.reglages().pays,
      artiste: recherche ? recherche.valeur : "",
    });

    const afficher = (p, statut) => { courante = p; ecran.resultat(p, statut || (p.certain ? "Identifié · paroles vérifiées" : (p.source || "Résultat"))); };

    const touches = new Voxe.Touches($(".touches", racine), {
      surChoix: (p) => afficher(p, "Favori"),
      pisteCourante: () => courante,
    });

    const ecouteur = new Voxe.Ecouteur({
      bouton: $(".bouton-ecoute", racine), ecran, options,
      avantDepart: o.avantDepart,
      auResultat: (rep) => {
        const res = rep.resultats || [];
        if (!res.length) { courante = null; ecran.message("Aucun résultat sûr", "Rien de fiable cette fois", "Rapproche-toi du micro, ou chante plutôt le refrain."); }
        else afficher({ ...res[0], paroles: res[0].paroles || rep.transcription || "" });
        o.auResultat && o.auResultat(rep);
      },
    });

    return { ecran, ecouteur, touches, recherche, options, afficher, courante: () => courante, exemple: () => afficher(EXEMPLE) };
  };
})();
