import type { Anime, Manga, Personnage } from "./types.ts";

export type Statut = "vert" | "jaune" | "rouge";
export type Fleche = "haut" | "bas";

export type Case = {
  label: string;
  valeur: string;
  statut: Statut;
  /** « haut » : la réponse est plus grande ou plus récente que la proposition. */
  fleche?: Fleche;
};

export const ECART_ANNEES = 3;
export const TOLERANCE_QUANTITE = 0.2;

export function comparerExact(propose: string, reponse: string): Statut {
  return propose === reponse ? "vert" : "rouge";
}

/** Vert si les deux ensembles sont identiques, jaune s'ils se recoupent. */
export function comparerEnsembles(propose: string[], reponse: string[]): Statut {
  const a = new Set(propose);
  const b = new Set(reponse);
  const communs = [...a].filter((x) => b.has(x)).length;
  if (communs === a.size && communs === b.size) return "vert";
  return communs > 0 ? "jaune" : "rouge";
}

export function comparerAnnees(propose: number, reponse: number): Pick<Case, "statut" | "fleche"> {
  if (propose === reponse) return { statut: "vert" };
  return {
    statut: Math.abs(propose - reponse) <= ECART_ANNEES ? "jaune" : "rouge",
    fleche: reponse > propose ? "haut" : "bas",
  };
}

/**
 * Épisodes ou tomes : jaune à ±20 % de la réponse. `null` désigne une série
 * sans fin connue, considérée comme plus longue que toutes les autres.
 */
export function comparerQuantites(
  propose: number | null,
  reponse: number | null,
): Pick<Case, "statut" | "fleche"> {
  if (propose === reponse) return { statut: "vert" };
  if (reponse === null) return { statut: "rouge", fleche: "haut" };
  if (propose === null) return { statut: "rouge", fleche: "bas" };
  // Comparaison en entiers pour éviter les erreurs d'arrondi (ex. 12 contre 10).
  const proche = Math.abs(propose - reponse) * 100 <= reponse * (TOLERANCE_QUANTITE * 100);
  return { statut: proche ? "jaune" : "rouge", fleche: reponse > propose ? "haut" : "bas" };
}

const liste = (xs: string[]) => xs.join(", ");

export function comparerAnimes(p: Anime, r: Anime): Case[] {
  return [
    { label: "Année", valeur: String(p.annee), ...comparerAnnees(p.annee, r.annee) },
    {
      label: "Épisodes",
      valeur: p.film ? "1 (film)" : p.episodes === null ? "En cours" : String(p.episodes),
      ...comparerQuantites(p.episodes, r.episodes),
    },
    { label: "Studio", valeur: liste(p.studios), statut: comparerEnsembles(p.studios, r.studios) },
    { label: "Genres", valeur: liste(p.genres), statut: comparerEnsembles(p.genres, r.genres) },
    { label: "Public", valeur: p.public, statut: comparerExact(p.public, r.public) },
    { label: "Source", valeur: p.source, statut: comparerExact(p.source, r.source) },
    { label: "Cadre", valeur: liste(p.cadre), statut: comparerEnsembles(p.cadre, r.cadre) },
  ];
}

export function comparerPersonnages(p: Personnage, r: Personnage): Case[] {
  return [
    { label: "Genre", valeur: p.genre, statut: comparerExact(p.genre, r.genre) },
    { label: "Cheveux", valeur: liste(p.cheveux), statut: comparerEnsembles(p.cheveux, r.cheveux) },
    { label: "Rôle", valeur: p.role, statut: comparerExact(p.role, r.role) },
    { label: "Anime", valeur: p.animeTitre, statut: comparerExact(p.anime, r.anime) },
    {
      label: "Affiliation",
      valeur: liste(p.affiliation),
      statut: comparerEnsembles(p.affiliation, r.affiliation),
    },
    { label: "1re apparition", valeur: String(p.annee), ...comparerAnnees(p.annee, r.annee) },
  ];
}

export function comparerMangas(p: Manga, r: Manga): Case[] {
  return [
    { label: "Auteur", valeur: liste(p.auteurs), statut: comparerEnsembles(p.auteurs, r.auteurs) },
    { label: "Magazine", valeur: p.magazine, statut: comparerExact(p.magazine, r.magazine) },
    { label: "Année", valeur: String(p.annee), ...comparerAnnees(p.annee, r.annee) },
    {
      label: "Tomes",
      valeur: p.tomes === null ? "Pas de fin" : String(p.tomes),
      ...comparerQuantites(p.tomes, r.tomes),
    },
    { label: "Statut", valeur: p.statut, statut: comparerExact(p.statut, r.statut) },
  ];
}
