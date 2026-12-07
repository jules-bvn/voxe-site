/* Voxe — panel admin (statique, sans service externe).
 * - Connexion email + mot de passe, vérifiés par empreinte PBKDF2 (assets/js/admin-acces.js).
 * - Les modifications sont gardées comme brouillon dans ce navigateur (localStorage).
 * - « Aperçu sur le site » montre le brouillon sur le site, dans ce navigateur seulement.
 * - Publier = télécharger contenu.js et remplacer assets/js/contenu.js dans le dépôt.
 */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const copie = (o) => JSON.parse(JSON.stringify(o));
  const PUBLIE = copie(window.VOXE_CONTENU || {});
  const ACCES = window.VOXE_ADMIN || null;
  const CLE_BROUILLON = "voxe.admin.brouillon", CLE_APERCU = "voxe.admin.apercu", CLE_SESSION = "voxe.admin.session";
  const ls = { lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------------- Crypto ---------------- */
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const deb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function empreinte(mdp, sel, iterations) {
    const cle = await crypto.subtle.importKey("raw", new TextEncoder().encode(mdp), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: deb64(sel), iterations }, cle, 256);
    return b64(bits);
  }
  const egal = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

  /* ---------------- Session ---------------- */
  const session = () => { try { const s = JSON.parse(sessionStorage.getItem(CLE_SESSION) || "null"); return s && s.exp > Date.now() ? s : null; } catch (e) { return null; } };
  const ouvrir = (email) => { try { sessionStorage.setItem(CLE_SESSION, JSON.stringify({ email, exp: Date.now() + 8 * 3600e3 })); } catch (e) {} };
  const fermer = () => { try { sessionStorage.removeItem(CLE_SESSION); } catch (e) {} };

  function vue(nom) { $$("[data-vue]").forEach((v) => (v.hidden = v.dataset.vue !== nom)); }

  /* ---------------- Connexion ---------------- */
  let echecs = 0, bloqueJusqua = 0;
  $("[data-login]").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("[data-login-erreur]");
    if (!ACCES) { err.textContent = "Fichier admin-acces.js manquant."; return; }
    if (!window.crypto || !crypto.subtle) { err.textContent = "Ouvre le panel via http://localhost ou en HTTPS (la vérification du mot de passe en a besoin)."; return; }
    if (Date.now() < bloqueJusqua) { err.textContent = `Trop d'essais. Réessaie dans ${Math.ceil((bloqueJusqua - Date.now()) / 1000)} s.`; return; }
    const email = $("#a-email").value.trim().toLowerCase(), mdp = $("#a-mdp").value;
    const h = await empreinte(mdp, ACCES.sel, ACCES.iterations);
    if (email === String(ACCES.email).toLowerCase() && egal(h, ACCES.empreinte)) {
      echecs = 0; ouvrir(email); $("#a-mdp").value = ""; err.textContent = ""; demarrerPanel();
    } else {
      echecs++; if (echecs >= 5) { bloqueJusqua = Date.now() + 30e3; echecs = 0; }
      err.textContent = "Email ou mot de passe incorrect."; $("#a-mdp").select();
    }
  });
  $("[data-deconnexion]").addEventListener("click", () => { fermer(); vue("login"); $("#a-email").focus(); });

  /* ---------------- Brouillon ---------------- */
  let brouillon = (() => { try { return JSON.parse(ls.lire(CLE_BROUILLON) || "null"); } catch (e) { return null; } })() || copie(PUBLIE);
  const lire = (chemin, o = brouillon) => chemin.split(".").reduce((x, k) => (x == null ? undefined : x[k]), o);
  const ecrireChemin = (chemin, val, o = brouillon) => { const k = chemin.split("."); const dernier = k.pop(); let x = o; for (const p of k) { if (x[p] == null || typeof x[p] !== "object") x[p] = {}; x = x[p]; } x[dernier] = val; };
  function sauver() {
    ls.ecrire(CLE_BROUILLON, JSON.stringify(brouillon));
    const modifie = JSON.stringify(brouillon) !== JSON.stringify(PUBLIE);
    const etat = $("[data-etat-brouillon]");
    etat.textContent = modifie ? "Modifications non publiées : télécharge contenu.js pour les mettre en ligne." : "À jour avec le contenu publié.";
    etat.classList.toggle("modifie", modifie);
  }

  /* ---------------- Schéma des sections ---------------- */
  const T = (c, l, aide) => ({ t: "texte", c, l, aide });
  const Z = (c, l, aide) => ({ t: "zone", c, l, aide });
  const LISTE_LIENS = (c, l) => ({ t: "liste", c, l, nom: "Lien", nouveau: { texte: "Nouveau lien", lien: "#" }, champs: [T("texte", "Texte"), T("lien", "Adresse (URL, #ancre ou mailto:)")] });
  const SECTIONS = [
    { id: "general", titre: "Général", intro: "Titre de l'onglet, description pour Google et menu du haut.", groupes: [
      { titre: "Référencement", champs: [T("meta.titre", "Titre de l'onglet"), Z("meta.description", "Description (Google, partages)", "150 caractères environ.")] },
      { titre: "Menu", champs: [LISTE_LIENS("nav.liens", "Liens du menu"), T("nav.connexion", "Bouton connexion"), T("nav.inscription", "Bouton inscription")] },
    ] },
    { id: "accueil", titre: "Accueil · haut de page", intro: "Le grand titre, le texte d'accroche et le morceau affiché sur l'écran du poste.", groupes: [
      { titre: "Accroche", champs: [Z("hero.titre", "Grand titre", "Un retour à la ligne = saut de ligne."), Z("hero.chapeau", "Texte d'accroche"), T("hero.essai", "Texte sous le bouton Chanter"), T("hero.mention", "Mention sous le poste")] },
      { titre: "Morceau affiché sur l'écran", champs: [T("exemple.titre", "Titre"), T("exemple.artiste", "Artiste"), { t: "nombre", c: "exemple.score", l: "Pourcentage" }, { t: "select", c: "exemple.source", l: "Source", options: ["Mélodie + paroles", "Paroles", "Mélodie"] }, T("exemple.paroles", "Paroles reconnues"), T("exemple.passage", "Passage (m:ss)")] },
    ] },
    { id: "verification", titre: "Vérification des paroles", intro: "La démonstration mot à mot.", groupes: [
      { titre: "Textes", champs: [Z("preuve.titre", "Titre"), Z("preuve.texte", "Texte"), T("preuve.libelleChante", "Libellé ligne 1"), T("preuve.libelleReel", "Libellé ligne 2"), T("preuve.legendeIdentique", "Légende : identique"), T("preuve.legendeSon", "Légende : même son"), T("preuve.verdict", "Verdict")] },
      { titre: "Mots", champs: [{ t: "liste", c: "preuve.mots", l: "Mots alignés", nom: "Mot", nouveau: { chante: "", reel: "", memeSon: false }, champs: [T("chante", "Chanté"), T("reel", "Dans le morceau"), { t: "case", c: "memeSon", l: "Même son, écrit autrement" }] }] },
    ] },
    { id: "fredonner", titre: "Section « Fredonne »", groupes: [{ titre: "Bande sombre", champs: [T("fredonne.ecran", "Texte de l'écran"), T("fredonne.infos", "Infos sous l'onde"), Z("fredonne.titre", "Titre"), Z("fredonne.texte", "Texte")] }] },
    { id: "reglages", titre: "Section « Réglages »", groupes: [
      { titre: "Textes", champs: [Z("reglages.titre", "Titre"), Z("reglages.intro", "Introduction")] },
      { titre: "Lignes", champs: [{ t: "liste", c: "reglages.lignes", l: "Fiche", nom: "Ligne", nouveau: { cle: "Nouveau réglage", valeur: "" }, champs: [T("cle", "Intitulé"), Z("valeur", "Détail")] }] },
    ] },
    { id: "appli", titre: "Appli iPhone & fin de page", groupes: [
      { titre: "Appli iPhone", champs: [Z("appli.titre", "Titre"), Z("appli.texte", "Texte")] },
      { titre: "Dernier appel", champs: [Z("final.titre", "Titre"), T("final.boutonPrincipal", "Bouton principal"), T("final.boutonSecondaire", "Bouton secondaire")] },
      { titre: "Pied de page", champs: [LISTE_LIENS("pied.liens", "Liens"), T("pied.copyright", "Copyright")] },
    ] },
    { id: "connexion", titre: "Page connexion", groupes: [
      { titre: "Formulaire", champs: [T("connexion.titre", "Titre (connexion)"), T("connexion.titreInscription", "Titre (inscription)"), T("connexion.essaiTitre", "Encart essai : titre"), T("connexion.essaiTexte", "Encart essai : texte")] },
      { titre: "Écran du panneau gauche", champs: [T("connexion.ecranStatut", "Statut"), T("connexion.ecranTitre", "Titre"), T("connexion.ecranSous", "Sous-titre"), T("connexion.ecranParoles", "Paroles"), T("connexion.ecranInfos", "Infos"), T("connexion.mention", "Mention")] },
    ] },
    { id: "ecoute", titre: "Écran d'écoute", groupes: [{ titre: "Textes", champs: [T("ecoute.placeholderArtiste", "Champ artiste (texte d'aide)"), T("ecoute.placeholderParoles", "Champ paroles (texte d'aide)"), T("ecoute.aide", "Aide sous les paroles"), T("ecoute.note", "Note sous les résultats"), T("ecoute.pretTitre", "Écran au repos : titre"), T("ecoute.pretSous", "Écran au repos : sous-titre")] }] },
    { id: "demo", titre: "Résultats de démonstration", intro: "Utilisés tant qu'aucun serveur Voxe n'est branché (config.js vide). Le premier s'affiche sur l'écran.", groupes: [
      { titre: "Paroles comprises", champs: [T("demo.transcription", "Transcription simulée")] },
      { titre: "Résultats", champs: [{ t: "liste", c: "demo.resultats", l: "Résultats", nom: "Résultat", nouveau: { titre: "Nouveau morceau", artiste: "", score: 50, source: "Mélodie", passage: "", certain: false }, champs: [T("titre", "Titre"), T("artiste", "Artiste"), { t: "nombre", c: "score", l: "%" }, { t: "select", c: "source", l: "Source", options: ["Mélodie + paroles", "Paroles", "Mélodie"] }, T("passage", "Passage (m:ss)"), { t: "case", c: "certain", l: "Paroles vérifiées (sûr)" }] }] },
    ] },
    { id: "artistes", titre: "Artistes (suggestions)", intro: "La liste proposée quand on tape un nom d'artiste. Les premiers sont mis en avant.", groupes: [{ titre: "Liste", champs: [{ t: "lignes", c: "artistes", l: "Un artiste par ligne" }] }] },
    { id: "jeux", titre: "Mini-jeux", intro: "Textes de la page Jeux et artistes de chaque style. Les titres, extraits et pochettes viennent d'Apple Music, les paroles de LRCLIB.", groupes: [
      { titre: "Page", champs: [T("jeux.titre", "Titre"), Z("jeux.intro", "Introduction")] },
      { titre: "Blind test", champs: [T("jeux.jeux.blind.nom", "Nom"), Z("jeux.jeux.blind.description", "Description (carte)"), Z("jeux.jeux.blind.regle", "Règle (écran)")] },
      { titre: "Complète la phrase", champs: [T("jeux.jeux.phrase.nom", "Nom"), Z("jeux.jeux.phrase.description", "Description (carte)"), Z("jeux.jeux.phrase.regle", "Règle (écran)")] },
      { titre: "Trouve la cover", champs: [T("jeux.jeux.cover.nom", "Nom"), Z("jeux.jeux.cover.description", "Description (carte)"), Z("jeux.jeux.cover.regle", "Règle (écran)")] },
      { titre: "Karaoké", champs: [T("jeux.jeux.karaoke.nom", "Nom"), Z("jeux.jeux.karaoke.description", "Description (carte)"), Z("jeux.jeux.karaoke.regle", "Règle (écran)")] },
      { titre: "Styles", champs: [{ t: "liste", c: "jeux.styles", l: "Styles proposés", nom: "Style", nouveau: { nom: "Nouveau style", artistes: "" }, champs: [T("nom", "Nom du style"), Z("artistes", "Artistes", "Séparés par des virgules. Une dizaine d'artistes suffit.")] }] },
    ] },
    { id: "couleurs", titre: "Couleurs", intro: "Palette du site (palette 03 par défaut).", groupes: [{ titre: "Palette", champs: [
      { t: "couleur", c: "couleurs.perle", l: "Blanc perle (fond)" }, { t: "couleur", c: "couleurs.taupe", l: "Taupe chaud (façade)" }, { t: "couleur", c: "couleurs.nuit", l: "Bleu nuit (texte, boutons)" },
      { t: "couleur", c: "couleurs.taupe-doux", l: "Taupe doux (fonds secondaires)" }, { t: "couleur", c: "couleurs.ligne", l: "Filets" }, { t: "couleur", c: "couleurs.taupe-texte", l: "Taupe texte" },
      { t: "couleur", c: "couleurs.encre", l: "Texte secondaire" }, { t: "couleur", c: "couleurs.nuit-profonde", l: "Pied de page" }, { t: "couleur", c: "couleurs.verre", l: "Écran" },
      { t: "couleur", c: "couleurs.eteint", l: "Écran : éléments éteints" }, { t: "couleur", c: "couleurs.clair", l: "Touches" }, { t: "couleur", c: "couleurs.ombre", l: "Bague et rails" },
    ] }] },
    { id: "acces", titre: "Accès admin", special: "acces" },
    { id: "publier", titre: "Publier", special: "publier" },
  ];

  /* ---------------- Rendu des formulaires ---------------- */
  let sectionCourante = "general";
  function champHTML(f, chemin, valeur, idx) {
    const id = "f-" + chemin.replace(/[^a-z0-9]/gi, "-") + (idx ?? "");
    const aide = f.aide ? `<small>${esc(f.aide)}</small>` : "";
    switch (f.t) {
      case "zone": return `<label class="ch" for="${id}"><span>${esc(f.l)}</span><textarea id="${id}" data-chemin="${esc(chemin)}">${esc(valeur)}</textarea>${aide}</label>`;
      case "nombre": return `<label class="ch" for="${id}"><span>${esc(f.l)}</span><input id="${id}" type="number" min="0" max="100" data-chemin="${esc(chemin)}" data-type="nombre" value="${esc(valeur)}"></label>`;
      case "case": return `<label class="ch ch--case"><input type="checkbox" data-chemin="${esc(chemin)}" data-type="case" ${valeur ? "checked" : ""}><span>${esc(f.l)}</span></label>`;
      case "select": return `<label class="ch" for="${id}"><span>${esc(f.l)}</span><select id="${id}" data-chemin="${esc(chemin)}">${f.options.map((o) => `<option ${o === valeur ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
      case "couleur": return `<div class="ch ch--couleur"><input type="color" aria-label="${esc(f.l)}" data-chemin="${esc(chemin)}" data-type="couleur" value="${esc(valeur || "#000000")}"><span>${esc(f.l)}</span><input type="text" aria-label="${esc(f.l)} (hexadécimal)" data-chemin="${esc(chemin)}" data-type="hex" value="${esc(valeur || "")}"></div>`;
      case "lignes": return `<label class="ch" for="${id}"><span>${esc(f.l)}</span><textarea id="${id}" class="grand" data-chemin="${esc(chemin)}" data-type="lignes">${esc((valeur || []).join("\n"))}</textarea><small>${(valeur || []).length} artistes</small></label>`;
      case "liste": {
        const items = Array.isArray(valeur) ? valeur : [];
        return `<div class="ch"><span>${esc(f.l)}</span><div class="liste-admin">${items.map((it, i) => `
          <div class="item"><div class="item__tete"><strong>${esc(f.nom)} ${i + 1}</strong><div class="item__outils">
            <button type="button" data-liste="${esc(chemin)}" data-action="haut" data-i="${i}" aria-label="Monter" ${i === 0 ? "disabled" : ""}>↑</button>
            <button type="button" data-liste="${esc(chemin)}" data-action="bas" data-i="${i}" aria-label="Descendre" ${i === items.length - 1 ? "disabled" : ""}>↓</button>
            <button type="button" data-liste="${esc(chemin)}" data-action="suppr" data-i="${i}" aria-label="Supprimer">✕</button>
          </div></div><div class="item__champs">${f.champs.map((sf) => champHTML(sf, `${chemin}.${i}.${sf.c}`, it[sf.c], i)).join("")}</div></div>`).join("")}
          <button class="btn btn--secondaire ajouter" type="button" data-liste="${esc(chemin)}" data-action="ajout">Ajouter : ${esc(f.nom.toLowerCase())}</button></div></div>`;
      }
      default: return `<label class="ch" for="${id}"><span>${esc(f.l)}</span><input id="${id}" type="text" data-chemin="${esc(chemin)}" value="${esc(valeur)}">${aide}</label>`;
    }
  }
  const trouverChamp = (chemin) => { for (const s of SECTIONS) for (const g of s.groupes || []) for (const f of g.champs) if (f.c === chemin) return f; return null; };

  function rendreSection(id) {
    sectionCourante = id;
    const s = SECTIONS.find((x) => x.id === id);
    $("[data-titre-section]").textContent = s.titre;
    $$("[data-sections] button").forEach((b) => b.setAttribute("aria-current", String(b.dataset.id === id)));
    const zone = $("[data-formulaire]");
    if (s.special === "acces") return rendreAcces(zone);
    if (s.special === "publier") return rendrePublier(zone);
    zone.innerHTML = (s.intro ? `<p class="admin-intro">${esc(s.intro)}</p>` : "") + s.groupes.map((g) => `<div class="groupe"><h2 class="t-bloc">${esc(g.titre)}</h2>${g.champs.map((f) => champHTML(f, f.c, lire(f.c))).join("")}</div>`).join("");
  }

  // Saisie : délégation
  $("[data-formulaire]").addEventListener("input", (e) => {
    const el = e.target; const chemin = el.dataset && el.dataset.chemin; if (!chemin) return;
    let v = el.value;
    if (el.dataset.type === "nombre") v = el.value === "" ? "" : Number(el.value);
    if (el.dataset.type === "case") v = el.checked;
    if (el.dataset.type === "lignes") { v = el.value.split("\n").map((x) => x.trim()).filter(Boolean); const small = el.parentElement.querySelector("small"); if (small) small.textContent = v.length + " artistes"; }
    if (el.dataset.type === "couleur" || el.dataset.type === "hex") {
      if (el.dataset.type === "hex" && !/^#[0-9a-f]{6}$/i.test(v)) return;
      $$(`[data-chemin="${CSS.escape(chemin)}"]`).forEach((x) => { if (x !== el) x.value = v; });
    }
    ecrireChemin(chemin, v); sauver();
  });
  $("[data-formulaire]").addEventListener("change", (e) => { if (e.target.dataset && e.target.dataset.type === "case") e.target.dispatchEvent(new Event("input", { bubbles: true })); });
  $("[data-formulaire]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-liste]"); if (!b) return;
    const chemin = b.dataset.liste, i = Number(b.dataset.i); const liste = (lire(chemin) || []).slice();
    const def = trouverChamp(chemin);
    if (b.dataset.action === "ajout") liste.push(copie(def ? def.nouveau : {}));
    if (b.dataset.action === "suppr") { if (!confirm("Supprimer cet élément ?")) return; liste.splice(i, 1); }
    if (b.dataset.action === "haut" && i > 0) [liste[i - 1], liste[i]] = [liste[i], liste[i - 1]];
    if (b.dataset.action === "bas" && i < liste.length - 1) [liste[i + 1], liste[i]] = [liste[i], liste[i + 1]];
    ecrireChemin(chemin, liste); sauver(); rendreSection(sectionCourante);
    if (b.dataset.action === "ajout") { const items = $$(".item", $("[data-formulaire]")); const der = items[items.length - 1]; der && der.querySelector("input, textarea") && der.querySelector("input, textarea").focus(); }
  });

  /* ---------------- Téléchargements ---------------- */
  function telecharger(nom, texte) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([texte], { type: "text/javascript;charset=utf-8" })); a.download = nom;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const fichierContenu = () => `/* Voxe — contenu publié du site.\n * Fichier généré par le panel admin (admin/) le ${new Date().toLocaleString("fr-FR")}.\n * Pour publier : remplace assets/js/contenu.js par ce fichier, puis commit.\n */\nwindow.VOXE_CONTENU = ${JSON.stringify(brouillon, null, 2)};\n`;
  $("[data-publier]").addEventListener("click", () => telecharger("contenu.js", fichierContenu()));

  /* ---------------- Section Publier ---------------- */
  function rendrePublier(zone) {
    zone.innerHTML = `
      <p class="alerte">Le site est statique : le panel ne peut pas modifier le site en ligne tout seul. Tes changements restent en brouillon dans ce navigateur jusqu'à ce que tu remplaces le fichier de contenu dans le dépôt.</p>
      <div class="groupe"><h2 class="t-bloc">Mettre en ligne</h2><div class="publier-grille">
        <div class="etape"><b>1</b><div><strong>Télécharge contenu.js</strong><p class="t-petit">Il contient tout le brouillon.</p><div class="boutons" style="margin-top:10px"><button class="btn btn--principal" type="button" data-p="telecharger">Télécharger contenu.js</button></div></div></div>
        <div class="etape"><b>2</b><div><strong>Remplace <code>assets/js/contenu.js</code></strong><p class="t-petit">Dans le dossier du site (ou ton dépôt GitHub).</p></div></div>
        <div class="etape"><b>3</b><div><strong>Commit et push</strong><p class="t-petit"><code>git add assets/js/contenu.js && git commit -m "Contenu" && git push</code> : Vercel redéploie tout seul.</p></div></div>
      </div></div>
      <div class="groupe"><h2 class="t-bloc">Autres actions</h2><div class="boutons">
        <button class="btn btn--secondaire" type="button" data-p="importer">Importer un contenu.js ou .json</button>
        <button class="btn btn--secondaire" type="button" data-p="json">Copier le JSON</button>
        <button class="btn btn--secondaire" type="button" data-p="annuler">Annuler toutes les modifications</button>
      </div><input type="file" accept=".js,.json" data-p-fichier hidden></div>`;
    zone.querySelector('[data-p="telecharger"]').onclick = () => telecharger("contenu.js", fichierContenu());
    zone.querySelector('[data-p="json"]').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(brouillon, null, 2)); Voxe.toast("JSON copié."); } catch (e) { Voxe.toast("Copie impossible dans ce navigateur."); } };
    zone.querySelector('[data-p="annuler"]').onclick = () => { if (!confirm("Revenir au contenu publié ? Le brouillon sera perdu.")) return; brouillon = copie(PUBLIE); sauver(); Voxe.toast("Brouillon remis à zéro."); };
    const fichier = zone.querySelector("[data-p-fichier]");
    zone.querySelector('[data-p="importer"]').onclick = () => fichier.click();
    fichier.onchange = async () => {
      const f = fichier.files[0]; if (!f) return;
      const txt = await f.text(); const a = txt.indexOf("{"), z = txt.lastIndexOf("}");
      try { const obj = JSON.parse(txt.slice(a, z + 1)); if (!obj || typeof obj !== "object" || !obj.hero) throw new Error(); brouillon = obj; sauver(); Voxe.toast("Contenu importé dans le brouillon."); }
      catch (e) { Voxe.toast("Fichier illisible : il faut un contenu.js ou un JSON exporté par le panel."); }
    };
  }

  /* ---------------- Section Accès ---------------- */
  function rendreAcces(zone) {
    zone.innerHTML = `
      <p class="alerte alerte--forte">Sur un site statique, cette connexion est un verrou de confort, pas une vraie sécurité : quelqu'un de motivé peut lire le code. Avant d'ouvrir le site au public, remplace-la par une authentification côté serveur.</p>
      <form class="groupe" data-acces novalidate>
        <h2 class="t-bloc">Changer l'email ou le mot de passe</h2>
        <label class="ch"><span>Email</span><input type="email" name="email" value="${esc(ACCES ? ACCES.email : "")}" required></label>
        <label class="ch"><span>Nouveau mot de passe</span><input type="password" name="mdp" autocomplete="new-password" minlength="10" required><small>10 caractères minimum. Évite un mot de passe que tu utilises ailleurs.</small></label>
        <label class="ch"><span>Confirmer</span><input type="password" name="mdp2" autocomplete="new-password" required></label>
        <p class="champ__erreur" data-acces-erreur role="alert"></p>
        <div class="boutons"><button class="btn btn--principal" type="submit">Générer admin-acces.js</button></div>
        <p class="t-petit">Remplace ensuite <code>assets/js/admin-acces.js</code> par le fichier téléchargé, puis commit. L'ancien mot de passe reste valable jusque-là.</p>
      </form>`;
    zone.querySelector("[data-acces]").addEventListener("submit", async (e) => {
      e.preventDefault(); const f = e.target; const err = zone.querySelector("[data-acces-erreur]");
      const email = f.email.value.trim(), mdp = f.mdp.value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Email invalide."; return; }
      if (mdp.length < 10) { err.textContent = "10 caractères minimum."; return; }
      if (mdp !== f.mdp2.value) { err.textContent = "Les deux mots de passe ne correspondent pas."; return; }
      err.textContent = "";
      const sel = b64(crypto.getRandomValues(new Uint8Array(16))); const iterations = 150000;
      const h = await empreinte(mdp, sel, iterations);
      telecharger("admin-acces.js", `/* Voxe — accès au panel admin (généré le ${new Date().toLocaleString("fr-FR")}).\n * Le mot de passe n'est pas stocké, seulement son empreinte PBKDF2-SHA256.\n * Attention : sur un site statique, ce verrou est contournable. À remplacer par une vraie authentification serveur avant la production.\n */\nwindow.VOXE_ADMIN = ${JSON.stringify({ email: email.toLowerCase(), sel, iterations, empreinte: h }, null, 2)};\n`);
      f.reset(); f.email.value = email; Voxe.toast("admin-acces.js téléchargé.");
    });
  }

  /* ---------------- Démarrage ---------------- */
  function demarrerPanel() {
    vue("panel");
    $("[data-sections]").innerHTML = SECTIONS.map((s) => `<li><button class="section" type="button" data-id="${s.id}">${esc(s.titre)}</button></li>`).join("");
    $$("[data-sections] button").forEach((b) => b.addEventListener("click", () => { rendreSection(b.dataset.id); history.replaceState(null, "", "#" + b.dataset.id); window.scrollTo(0, 0); }));
    const apercu = $("[data-apercu]"); apercu.checked = ls.lire(CLE_APERCU) === "1";
    apercu.onchange = () => { ls.ecrire(CLE_APERCU, apercu.checked ? "1" : null); Voxe.toast(apercu.checked ? "Aperçu activé : ouvre le site dans ce navigateur pour voir le brouillon." : "Aperçu désactivé."); };
    const depart = location.hash.slice(1); rendreSection(SECTIONS.some((s) => s.id === depart) ? depart : "general"); sauver();
  }
  if (session()) demarrerPanel(); else { vue("login"); $("#a-email").focus(); }
})();
