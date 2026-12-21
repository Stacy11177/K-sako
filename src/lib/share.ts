import type { Statut } from "./compare.ts";

const CARRES: Record<Statut, string> = { vert: "🟩", jaune: "🟨", rouge: "🟥" };
const MAX_LIGNES = 10;

type Resultat = {
  nomMode: string;
  nomNiveau: string;
  /** Numéro du jour ; absent en mode illimité. */
  numero?: number;
  gagne: boolean;
  essais: number;
  maxEssais?: number;
  /** Une ligne de statuts par essai, dans l'ordre joué. */
  grille: Statut[][];
  url: string;
};

/** Texte à copier : aucun titre, donc aucun risque de divulgâcher la réponse. */
export function texteResultat(r: Resultat): string {
  const titre = `Kézako ${r.nomMode}${r.numero ? ` n° ${r.numero}` : " (illimité)"} · ${r.nomNiveau}`;
  const score = r.maxEssais
    ? `${r.gagne ? r.essais : "X"}/${r.maxEssais}`
    : r.gagne ? `${r.essais} essai${r.essais > 1 ? "s" : ""}` : "abandon";
  const lignes = r.grille.map((l) => l.map((s) => CARRES[s]).join(""));
  // Cases uniques (Emoji, Citation) : tout tient sur une ligne.
  const grille = r.grille.every((l) => l.length === 1) ? (lignes.length ? [lignes.join("")] : []) : lignes;
  const coupee = grille.length > MAX_LIGNES
    ? [`… ${grille.length - MAX_LIGNES} essai${grille.length - MAX_LIGNES > 1 ? "s" : ""} avant`, ...grille.slice(-MAX_LIGNES)]
    : grille;
  return [`${titre} · ${score}`, ...coupee, r.url].join("\n");
}
