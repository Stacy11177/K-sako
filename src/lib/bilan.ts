import { MODES } from "./modes.ts";
import type { EtatPartie } from "./storage.ts";
import { nomNiveau, reglage } from "./niveaux.ts";
import type { ModeId, Niveau } from "./types.ts";

export type Journee = Record<ModeId, EtatPartie>;

export const modesFinis = (j: Journee) => MODES.filter((m) => j[m.id].fin !== null);
export const journeeFinie = (j: Journee) => modesFinis(j).length === MODES.length;

/** Prochain mode du jour à jouer, en partant de `mode` et en bouclant. */
export function modeSuivant(j: Journee, mode: ModeId) {
  const i = MODES.findIndex((m) => m.id === mode);
  return [...MODES.slice(i + 1), ...MODES.slice(0, i)].find((m) => j[m.id].fin === null);
}

/** Message unique pour les cinq modes : aucun titre, donc rien n'est divulgâché. */
export function texteBilan(j: Journee, numero: number, url: string, niveau: Niveau): string {
  const gagnes = MODES.filter((m) => j[m.id].fin === "gagne").length;
  const lignes = MODES.map((m) => {
    const { fin, essais } = j[m.id];
    const n = essais.length;
    const { maxEssais } = reglage(m.id, niveau);
    const score = fin === "gagne"
      ? (maxEssais ? `${n}/${maxEssais}` : `${n} essai${n > 1 ? "s" : ""}`)
      : (maxEssais ? `X/${maxEssais}` : "abandon");
    return `${fin === "gagne" ? "🟩" : "🟥"} ${m.nom} · ${score}`;
  });
  return [`Kézako n° ${numero} · ${nomNiveau(niveau)} · ${gagnes}/${MODES.length} trouvés`, ...lignes, url].join("\n");
}
