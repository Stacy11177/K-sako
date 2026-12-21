import type { ModeId, Niveau } from "./types.ts";

type Reglage = {
  /** Essais maximum ; absent = illimité. */
  maxEssais?: number;
  /** Nombre d'essais avant chaque indice. */
  indices: number[];
};

export const NIVEAUX: { id: Niveau; nom: string; aide: string }[] = [
  { id: "facile", nom: "Facile", aide: "Des titres très connus, des indices rapides et une liste pour choisir." },
  { id: "moyen", nom: "Moyen", aide: "Un peu de tout, avec quelques indices." },
  { id: "difficile", nom: "Difficile", aide: "Des œuvres moins connues, peu d'indices, pas de résumé." },
];
export const NIVEAU_DEFAUT: Niveau = "moyen";
export const nomNiveau = (n: Niveau) => NIVEAUX.find((x) => x.id === n)!.nom;

const REGLAGES: Record<Niveau, Record<ModeId, Reglage>> = {
  facile: {
    classique: { indices: [2, 4] }, personnage: { indices: [2, 4] }, manga: { indices: [2] },
    emoji: { maxEssais: 8, indices: [] }, citation: { maxEssais: 8, indices: [1, 2] },
  },
  moyen: {
    classique: { indices: [4, 7] }, personnage: { indices: [6] }, manga: { indices: [6] },
    emoji: { maxEssais: 6, indices: [] }, citation: { maxEssais: 6, indices: [2, 4] },
  },
  difficile: {
    classique: { indices: [8, 12] }, personnage: { indices: [12] }, manga: { indices: [12] },
    emoji: { maxEssais: 4, indices: [] }, citation: { maxEssais: 4, indices: [3] },
  },
};
export const reglage = (mode: ModeId, niveau: Niveau) => REGLAGES[niveau][mode];

/** Rangs de popularité (début, fin) où sont tirées les réponses. */
const RANGS: Record<"moyen" | "difficile", Record<ModeId, [number, number]>> = {
  moyen: { classique: [0, 500], personnage: [0, 400], emoji: [0, 400], citation: [0, 400], manga: [0, 450] },
  difficile: { classique: [250, 800], personnage: [120, 600], emoji: [100, 400], citation: [0, 400], manga: [200, 700] },
};

/** Réponses possibles d'un niveau ; `base` est classée de la plus à la moins populaire. */
export function reserve<T extends { id: string }>(mode: ModeId, niveau: Niveau, base: T[], faciles: string[]): T[] {
  const connus = new Set(faciles);
  if (niveau === "facile") return base.filter((x) => connus.has(x.id));
  const tranche = base.slice(...RANGS[niveau][mode]);
  return niveau === "moyen" ? tranche : tranche.filter((x) => !connus.has(x.id));
}
