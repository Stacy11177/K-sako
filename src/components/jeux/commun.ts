import calendrier from "@/data/calendrier.json";
import animesJson from "@/data/animes.json";
import { reponseDuJour } from "@/lib/calendar";
import type { Anime, ModeId } from "@/lib/types";
import type { Contexte } from "../Partie";
import { useState } from "react";

export const animes: Anime[] = animesJson;
export const animesCherchables = animes.map((a) => ({ ...a, detail: [a.alias[0], a.annee].filter(Boolean).join(" · ") }));

export const animeParId = (id: string) => animes.find((a) => a.id === id)!;

/** Réponse prévue par le calendrier pour un jour donné. */
export const reponseDe = <T extends { id: string }>(mode: ModeId, numero: number, base: T[]): T => {
  const id = reponseDuJour(calendrier, mode, numero);
  return base.find((x) => x.id === id) ?? base[0];
};

/** Réponse du calendrier, ou tirage au hasard en illimité (stable pendant la partie). */
export function useReponse<T extends { id: string }>(mode: ModeId, contexte: Contexte, base: T[]): T {
  const [reponse] = useState(() => {
    if (contexte.type === "illimite") return base[Math.floor(Math.random() * base.length)];
    return reponseDe(mode, contexte.numero, base);
  });
  return reponse;
}

export const reponseAnime = (a: Anime) => ({
  titre: a.titre,
  sousTitre: `${a.annee} · ${a.studios.join(", ")}`,
  jaquette: a.jaquette,
});
