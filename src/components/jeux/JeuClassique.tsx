"use client";
import { comparerAnimes } from "@/lib/compare";
import { Indices } from "../Indices";
import type { PropsJeu } from "../Jeu";
import { Partie } from "../Partie";
import { animes, animesCherchables, reponseAnime, reponseDe, useReponse } from "./commun";

export default function JeuClassique({ contexte }: PropsJeu) {
  const r = useReponse("classique", contexte, animes, 500);
  const indices = [
    r.emojis.length
      ? { nom: "Emojis", apres: 4, contenu: <span className="text-xl whitespace-nowrap">{r.emojis.join("")}</span> }
      : { nom: "Première lettre", apres: 4, contenu: r.titre[0].toUpperCase() },
    r.heros
      ? { nom: "Personnage principal", apres: 7, contenu: r.heros }
      : { nom: "Studio", apres: 7, contenu: r.studios.join(", ") },
  ];
  return (
    <Partie
      mode="classique"
      contexte={contexte}
      items={animesCherchables}
      bonneReponse={r.id}
      libelle="Quel est cet anime ?"
      comparer={(p) => comparerAnimes(p, r)}
      enTete={(essais, fini) => !fini && <Indices indices={indices} essais={essais} />}
      reponse={reponseAnime(r)}
      titreDuJour={(n) => reponseDe("classique", n, animes).titre}
    />
  );
}
