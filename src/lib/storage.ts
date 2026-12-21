import type { ModeId, Niveau } from "./types.ts";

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
/** Le niveau moyen garde les clés d'avant les niveaux : rien n'est perdu. */
export const prefixeNiveau = (niveau: Niveau) => (niveau === "moyen" ? "" : `${niveau}:`);
export const clePartie = (mode: ModeId, numero: number, niveau: Niveau) => `partie:${prefixeNiveau(niveau)}${mode}:${numero}`;

export function lirePartie(mode: ModeId, numero: number, niveau: Niveau): EtatPartie {
  const p = lireLocal<Partial<EtatPartie> | null>(clePartie(mode, numero, niveau), null);
  if (!p || !Array.isArray(p.essais)) return PARTIE_VIDE;
  return { essais: p.essais.filter((x) => typeof x === "string"), fin: p.fin === "gagne" || p.fin === "perdu" ? p.fin : null };
}

/** Les cinq parties d'un même jour. */
export const lireJournee = (numero: number, niveau: Niveau): Record<ModeId, EtatPartie> => ({
  classique: lirePartie("classique", numero, niveau),
  personnage: lirePartie("personnage", numero, niveau),
  emoji: lirePartie("emoji", numero, niveau),
  citation: lirePartie("citation", numero, niveau),
  manga: lirePartie("manga", numero, niveau),
});
