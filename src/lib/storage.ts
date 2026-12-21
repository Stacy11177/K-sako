import type { ModeId } from "./types.ts";

const PREFIXE = "kezako:v1:";

export function lireLocal<T>(cle: string, defaut: T): T {
  try {
    const brut = localStorage.getItem(PREFIXE + cle);
    return brut === null ? defaut : (JSON.parse(brut) as T);
  } catch {
    return defaut; // Stockage bloqué, plein ou corrompu : on joue sans mémoire.
  }
}

export function ecrireLocal(cle: string, valeur: unknown): void {
  try {
    localStorage.setItem(PREFIXE + cle, JSON.stringify(valeur));
  } catch {
    // Navigation privée ou stockage plein : la partie continue sans être enregistrée.
  }
}

export function effacerTout(): void {
  try {
    for (const cle of Object.keys(localStorage)) if (cle.startsWith(PREFIXE)) localStorage.removeItem(cle);
  } catch {
    // Rien à effacer si le stockage est inaccessible.
  }
}

export type EtatPartie = { essais: string[]; fin: "gagne" | "perdu" | null };
export const PARTIE_VIDE: EtatPartie = { essais: [], fin: null };
export const clePartie = (mode: ModeId, numero: number) => `partie:${mode}:${numero}`;

export function lirePartie(mode: ModeId, numero: number): EtatPartie {
  const p = lireLocal<Partial<EtatPartie> | null>(clePartie(mode, numero), null);
  if (!p || !Array.isArray(p.essais)) return PARTIE_VIDE;
  return { essais: p.essais.filter((x) => typeof x === "string"), fin: p.fin === "gagne" || p.fin === "perdu" ? p.fin : null };
}

/** Les cinq parties d'un même jour. */
export const lireJournee = (numero: number): Record<ModeId, EtatPartie> => ({
  classique: lirePartie("classique", numero),
  personnage: lirePartie("personnage", numero),
  emoji: lirePartie("emoji", numero),
  citation: lirePartie("citation", numero),
  manga: lirePartie("manga", numero),
});
