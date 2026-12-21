import facilesJson from "@/data/faciles.json";
import calendrier from "@/data/calendrier.json";
import animesJson from "@/data/animes.json";
import { reponseDuJour } from "@/lib/calendar";
import { aliasLisible } from "@/lib/search";
import { reserve } from "@/lib/niveaux";
import type { Anime, ModeId, Niveau } from "@/lib/types";
import type { Contexte } from "../Partie";
import { useState } from "react";

export const animes: Anime[] = animesJson;
export const animesCherchables = animes.map((a) => ({ ...a, detail: [aliasLisible(a.alias), a.film && "Film", a.annee].filter(Boolean).join(" · ") }));

export const animeParId = (id: string) => animes.find((a) => a.id === id)!;

/** Titres connus à montrer sans rien taper, par ordre alphabétique : au niveau facile seulement. */
export const propositionsFaciles = <T extends { id: string; titre: string }>(mode: ModeId, base: T[]): T[] => {
  const connus = new Set(facilesJson[mode]);
  return base.filter((x) => connus.has(x.id)).sort((a, b) => a.titre.localeCompare(b.titre, "fr"));
};

/** Réponse prévue par le calendrier pour un jour donné. */
export const reponseDe = <T extends { id: string }>(mode: ModeId, numero: number, niveau: Niveau, base: T[]): T => {
  const id = reponseDuJour(calendrier, mode, numero, niveau);
  return base.find((x) => x.id === id) ?? base[0];
};

/** Réponse du calendrier, ou tirage au hasard en illimité dans la réserve du niveau (stable pendant la partie). */
export function useReponse<T extends { id: string }>(mode: ModeId, contexte: Contexte, base: T[]): T {
  const [reponse] = useState(() => {
    if (contexte.type === "illimite") {
      const choix = reserve(mode, contexte.niveau, base, facilesJson[mode]);
      return choix[Math.floor(Math.random() * choix.length)];
    }
    return reponseDe(mode, contexte.numero, contexte.niveau, base);
  });
  return reponse;
}

export const reponseAnime = (a: Anime) => ({
  titre: a.titre,
  sousTitre: `${a.annee} · ${a.studios.join(", ")}`,
  jaquette: a.jaquette,
});
