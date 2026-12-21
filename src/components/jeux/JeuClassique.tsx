"use client";
import { comparerAnimes } from "@/lib/compare";
import { Indices } from "../Indices";
import { reglage } from "@/lib/niveaux";
import type { PropsJeu } from "../Jeu";
import { Partie } from "../Partie";
import { animes, animesCherchables, reponseAnime, propositionsFaciles, reponseDe, useReponse } from "./commun";

const faciles = propositionsFaciles("classique", animesCherchables);

export default function JeuClassique({ contexte }: PropsJeu) {
  const r = useReponse("classique", contexte, animes);
  const { indices: paliers } = reglage("classique", contexte.niveau);
  const indices = [
    r.emojis.length
      ? { nom: "Emojis", apres: paliers[0], contenu: <span className="text-xl whitespace-nowrap">{r.emojis.join("")}</span> }
      : { nom: "Première lettre", apres: paliers[0], contenu: r.titre[0].toUpperCase() },
    r.heros
      ? { nom: "Personnage principal", apres: paliers[1], contenu: r.heros }
      : { nom: "Studio", apres: paliers[1], contenu: r.studios.join(", ") },
  ];
  return (
    <Partie
      mode="classique"
      contexte={contexte}
      propositions={contexte.niveau === "facile" ? faciles : undefined}
      items={animesCherchables}
      bonneReponse={r.id}
      libelle="Quel est cet anime ?"
      comparer={(p) => comparerAnimes(p, r)}
      enTete={(essais, fini) => !fini && <Indices indices={indices} essais={essais} />}
      reponse={reponseAnime(r)}
      titreDuJour={(n) => reponseDe("classique", n, contexte.niveau, animes).titre}
    />
  );
}
