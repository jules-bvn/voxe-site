/* Voxe — accès au panel admin (généré par le panel : Admin → Accès).
 * Le mot de passe n'est pas stocké, seulement son empreinte PBKDF2-SHA256.
 * Attention : sur un site statique, ce verrou est contournable. À remplacer par une vraie authentification serveur avant la production.
 */
window.VOXE_ADMIN = {
  "email": "admin@voxe.fr",
  "sel": "J0jRxJU6T/lavMzrgZym+Q==",
  "iterations": 150000,
  "empreinte": "fIaOpNmMhQDopQTGDQCQzwiT1Vg4qGA0dbjMe5wJ3Ew="
};
