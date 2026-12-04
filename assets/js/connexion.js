/* Voxe — connexion / inscription.
 * Côté navigateur : validation et session locale de démonstration.
 * En production : remplace soumettre() par l'appel à ton backend d'authentification
 * (et branche les boutons Apple / Google sur « Sign in with Apple » et Google Identity Services).
 */
(function () {
  "use strict";
  const { $ } = Voxe;
  const form = $(".formulaire");
  const params = new URLSearchParams(location.search);
  let inscription = params.get("mode") === "inscription";

  const msg = $(".formulaire__message");
  const afficherMessage = (t) => { msg.textContent = t; msg.hidden = !t; };

  function appliquerMode() {
    const cc = Voxe.contenu.connexion || {};
    $("[data-form-titre]").textContent = inscription ? (cc.titreInscription || "Créer un compte") : (cc.titre || "Connexion");
    $("[data-bascule-texte]").textContent = inscription ? "Déjà un compte ?" : "Pas encore de compte ?";
    $("[data-bascule]").textContent = inscription ? "Se connecter" : "Créer un compte";
    $("[data-soumettre]").textContent = inscription ? "Créer mon compte" : "Se connecter";
    $("[data-champ-prenom]").hidden = !inscription;
    $("[data-oubli]").hidden = inscription;
    $("#mdp").autocomplete = inscription ? "new-password" : "current-password";
    document.title = (inscription ? "Créer un compte" : "Connexion") + " — Voxe";
    afficherMessage("");
  }
  $("[data-bascule]").addEventListener("click", () => { inscription = !inscription; history.replaceState(null, "", inscription ? "?mode=inscription" : location.pathname); appliquerMode(); });

  function erreur(champ, texte) {
    const input = $("#" + champ), p = $("#err-" + champ);
    input.setAttribute("aria-invalid", texte ? "true" : "false"); p.textContent = texte || "";
    return !texte;
  }
  const verifierEmail = () => { const v = $("#email").value.trim(); return erreur("email", !v ? "Indique ton adresse email." : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Cette adresse ne semble pas valide (ex. nom@exemple.fr)."); };
  const verifierMdp = () => { const v = $("#mdp").value; return erreur("mdp", !v ? "Indique ton mot de passe." : v.length < 8 ? "8 caractères minimum." : ""); };
  const verifierPrenom = () => !inscription || erreur("prenom", $("#prenom").value.trim() ? "" : "Indique ton prénom.");
  $("#email").addEventListener("blur", () => $("#email").value && verifierEmail());
  $("#mdp").addEventListener("blur", () => $("#mdp").value && verifierMdp());

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = [verifierPrenom(), verifierEmail(), verifierMdp()].every(Boolean);
    if (!ok) { const premier = form.querySelector('[aria-invalid="true"]'); premier && premier.focus(); return; }
    const bouton = $("[data-soumettre]"); bouton.disabled = true; bouton.textContent = "Un instant…";
    await new Promise((r) => setTimeout(r, 600)); // ← remplacer par l'appel au backend
    const email = $("#email").value.trim();
    Voxe.store.ouvrirSession({ email, prenom: ($("#prenom").value.trim() || email.split("@")[0]), depuis: new Date().toISOString() });
    location.href = "ecouter.html";
  });

  document.querySelectorAll("[data-fournisseur]").forEach((b) => b.addEventListener("click", () => afficherMessage(`La connexion avec ${b.dataset.fournisseur} sera active une fois le compte développeur branché (voir README).`)));
  $("[data-oubli]").addEventListener("click", (e) => { e.preventDefault(); afficherMessage(verifierEmail() ? "Si un compte existe pour cette adresse, un lien de réinitialisation vient de partir." : ""); });

  appliquerMode();
})();
