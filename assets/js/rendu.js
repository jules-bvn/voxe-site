/* Voxe — applique le contenu (assets/js/contenu.js) aux pages.
 * Si l'admin a activé « Aperçu du brouillon » dans ce navigateur, le brouillon remplace le contenu publié (ici seulement).
 */
(function () {
  "use strict";
  const Voxe = (window.Voxe = window.Voxe || {});

  const estObjet = (v) => v && typeof v === "object" && !Array.isArray(v);
  function fusion(base, sur) {
    if (!estObjet(base) || !estObjet(sur)) return sur === undefined ? base : sur;
    const out = { ...base };
    for (const k of Object.keys(sur)) out[k] = fusion(base[k], sur[k]);
    return out;
  }
  let apercu = false, brouillon = null;
  try { apercu = localStorage.getItem("voxe.admin.apercu") === "1"; brouillon = apercu ? JSON.parse(localStorage.getItem("voxe.admin.brouillon") || "null") : null; } catch (e) {}
  Voxe.contenuPublie = window.VOXE_CONTENU || {};
  Voxe.contenu = brouillon ? fusion(Voxe.contenuPublie, brouillon) : Voxe.contenuPublie;
  Voxe.apercuActif = !!brouillon;

  Voxe.lireChemin = (obj, chemin) => chemin.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
  const C = (chemin) => Voxe.lireChemin(Voxe.contenu, chemin);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const multi = (s) => esc(s).replace(/\n/g, "<br>");

  // Couleurs : variables CSS
  const couleurs = C("couleurs") || {};
  // Les couleurs qui s'inversent en mode sombre passent par leur variable « -marque ».
  const THEMABLES = ["perle", "nuit", "blanc", "taupe-doux", "ligne", "taupe-texte", "encre"];
  for (const [nom, val] of Object.entries(couleurs)) if (/^#[0-9a-f]{3,8}$/i.test(val)) document.documentElement.style.setProperty("--" + nom + (THEMABLES.includes(nom) ? "-marque" : ""), val);

  const LISTES = {
    nav: () => (C("nav.liens") || []).map((l) => `<li><a href="${esc(l.lien)}">${esc(l.texte)}</a></li>`).join(""),
    pied: () => (C("pied.liens") || []).map((l) => `<li><a href="${esc(l.lien)}">${esc(l.texte)}</a></li>`).join(""),
    reglages: () => (C("reglages.lignes") || []).map((l) => `<div><dt>${esc(l.cle)}</dt><dd>${multi(l.valeur)}</dd></div>`).join(""),
    preuve: () => {
      const mots = C("preuve.mots") || [];
      return `<tr class="chante"><th scope="row">${esc(C("preuve.libelleChante"))}</th>${mots.map((m) => `<td class="${m.memeSon ? "son" : ""}">${esc(m.chante)}</td>`).join("")}</tr>
        <tr class="lien-mot" aria-hidden="true"><th></th>${mots.map((m) => `<td><span class="${m.memeSon ? "son" : ""}"></span></td>`).join("")}</tr>
        <tr class="vrai"><th scope="row">${esc(C("preuve.libelleReel"))}</th>${mots.map((m) => `<td>${esc(m.reel)}</td>`).join("")}</tr>`;
    },
  };

  function appliquer(racine = document) {
    racine.querySelectorAll("[data-c]").forEach((el) => { const v = C(el.dataset.c); if (v != null) el.innerHTML = multi(v); });
    racine.querySelectorAll("[data-c-ph]").forEach((el) => { const v = C(el.dataset.cPh); if (v != null) el.placeholder = v; });
    racine.querySelectorAll("[data-c-liste]").forEach((el) => { const f = LISTES[el.dataset.cListe]; if (f) el.innerHTML = f(); });
    if (document.body.dataset.page === "accueil") {
      if (C("meta.titre")) document.title = C("meta.titre");
      const d = document.querySelector('meta[name="description"]'); if (d && C("meta.description")) d.content = C("meta.description");
    }
    if (Voxe.apercuActif && !document.querySelector(".bandeau-apercu")) {
      document.body.insertAdjacentHTML("afterbegin", `<div class="bandeau-apercu" role="status">Aperçu du brouillon admin (visible seulement dans ce navigateur). <a href="admin/index.html">Retour au panel</a></div>`);
    }
  }
  Voxe.appliquerContenu = appliquer;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => appliquer(), { once: true });
  else appliquer();
})();
