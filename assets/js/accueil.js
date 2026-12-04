/* Voxe — accueil : le poste fonctionne pour de vrai (1 écoute sans compte). */
(function () {
  "use strict";
  const { $ } = Voxe;
  const racine = $("#poste");
  const connecte = !!Voxe.store.session();

  const poste = Voxe.monterPoste(racine, {
    rechercheArtiste: $(".recherche", racine),
    avantDepart() {
      if (connecte || !Voxe.store.essaiUtilise()) return true;
      poste.ecran.message("Essai utilisé", "Crée un compte pour continuer", "Gratuit, et tes résultats sont gardés dans l'historique.");
      Voxe.toast("Ton écoute d'essai est utilisée. Crée un compte pour continuer.");
      return false;
    },
    auResultat(rep) {
      $("[data-mention]").textContent = rep.demo ? "Mode démonstration : résultats fictifs (aucun serveur Voxe branché)." : "Résultat réel.";
      if (connecte) Voxe.store.ajouterHistorique(rep.resultats || []);
      else { Voxe.store.marquerEssai(); $("[data-essai]").innerHTML = '<a class="lien" href="connexion.html?mode=inscription">Crée un compte</a> pour garder ce résultat'; }
    },
  });
  poste.exemple();
  const essaiTxt = (Voxe.contenu.hero || {}).essai; if (essaiTxt) $("[data-essai]").textContent = essaiTxt;
  if (connecte) $("[data-essai]").textContent = "Connecté : tes écoutes sont gardées";
  else if (Voxe.store.essaiUtilise()) $("[data-essai]").innerHTML = '<a class="lien" href="connexion.html">Connecte-toi</a> pour écouter';

  // Petites illustrations (statiques, décoratives)
  const hauteurs = [8, 14, 22, 30, 22, 14, 18, 26, 34, 40, 30, 20, 12, 18, 28, 36, 28, 18, 10, 16, 24, 16, 10, 6];
  $("[data-melodie]").innerHTML = hauteurs.map((h) => `<i class="${h > 20 ? "on" : ""}" style="height:${h}px"></i>`).join("");
  const tel = $("[data-onde-tel]");
  if (tel) tel.innerHTML = Array.from({ length: 30 }, (_, i) => `<i class="${i < 20 ? "on" : ""}" style="height:${i < 20 ? 4 + Math.round(Math.abs(Math.sin(i * 1.7)) * 18) : 4}px"></i>`).join("");
})();
