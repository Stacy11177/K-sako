/** Réglages du site. À modifier ici, sans toucher aux pages. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const config = {
  nom: "Kézako",
  accroche: "Devine l'anime du jour",
  origine: process.env.NEXT_PUBLIC_ORIGINE ?? "https://kezako-anime.github.io",
  depot: `https://github.com/${process.env.NEXT_PUBLIC_DEPOT ?? "kezako-anime/kezako-anime.github.io"}`,

  /** Laisser vide pour rester anonyme (possible seulement pour un site non professionnel). */
  editeur: { nom: "", email: "" },
  derniereMiseAJourLegale: "22 décembre 2026",

  /** Code du site sur goatcounter.com (compteur de visites sans cookie). Vide = désactivé. */
  compteur: "kezako",

  /** Adresse complète de la page de dons (Ko-fi, Tipeee…). Vide = aucun bouton. */
  don: "",

  /**
   * Publicité et consentement : désactivés. Avant d'activer la publicité,
   * renseigner `editeur`, activer `consentement` et relire la page Confidentialité.
   */
  publicite: false,
  consentement: false,
};

export const urlDuSite = (chemin = "/") => `${config.origine}${BASE_PATH}${chemin}`;
