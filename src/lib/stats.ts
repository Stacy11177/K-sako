import { ecrireLocal, lireLocal, prefixeNiveau } from "./storage.ts";
import type { ModeId, Niveau } from "./types.ts";

export type Stats = {
  jouees: number;
  gagnees: number;
  serie: number;
  meilleureSerie: number;
  dernierJour: number;
  dernierGagne: number;
  /** Nombre de victoires par nombre d'essais ; la dernière case regroupe « 8 et plus ». */
  repartition: number[];
};

export const TRANCHES = 8;
export const STATS_VIDES: Stats = {
  jouees: 0, gagnees: 0, serie: 0, meilleureSerie: 0, dernierJour: 0, dernierGagne: 0,
  repartition: Array<number>(TRANCHES).fill(0),
};

/** Ajoute le résultat du jour. Sans effet si ce jour (ou un suivant) est déjà compté. */
export function ajouterResultat(s: Stats, numero: number, gagne: boolean, essais: number): Stats {
  if (numero <= s.dernierJour) return s;
  const serie = gagne ? (s.dernierGagne === numero - 1 ? s.serie + 1 : 1) : 0;
  const tranche = Math.min(essais, TRANCHES) - 1;
  return {
    jouees: s.jouees + 1,
    gagnees: s.gagnees + (gagne ? 1 : 0),
    serie,
    meilleureSerie: Math.max(s.meilleureSerie, serie),
    dernierJour: numero,
    dernierGagne: gagne ? numero : s.dernierGagne,
    repartition: s.repartition.map((n, i) => n + (gagne && i === tranche ? 1 : 0)),
  };
}

/** Une série tient tant que le puzzle d'hier a été gagné ; sinon elle retombe à 0. */
export const serieActuelle = (s: Stats, aujourdhui: number) => (s.dernierGagne >= aujourdhui - 1 ? s.serie : 0);

export function lireStats(mode: ModeId, niveau: Niveau): Stats {
  const s = lireLocal<Partial<Stats> | null>(`stats:${prefixeNiveau(niveau)}${mode}`, null);
  if (!s || typeof s !== "object") return STATS_VIDES;
  const repartition = STATS_VIDES.repartition.map((_, i) => Number(s.repartition?.[i]) || 0);
  return { ...STATS_VIDES, ...s, repartition };
}

export function enregistrerResultat(mode: ModeId, numero: number, gagne: boolean, essais: number, niveau: Niveau): Stats {
  const stats = ajouterResultat(lireStats(mode, niveau), numero, gagne, essais);
  ecrireLocal(`stats:${prefixeNiveau(niveau)}${mode}`, stats);
  return stats;
}
