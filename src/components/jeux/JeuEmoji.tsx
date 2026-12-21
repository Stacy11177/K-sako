"use client";
import type { PropsJeu } from "../Jeu";
import { Partie } from "../Partie";
import { animes, animesCherchables, reponseAnime, propositionsFaciles, reponseDe, useReponse } from "./commun";

const avecEmojis = animes.filter((a) => a.emojis.length === 4);

const faciles = propositionsFaciles("classique", animesCherchables);

export default function JeuEmoji({ contexte }: PropsJeu) {
  const r = useReponse("emoji", contexte, avecEmojis);
  return (
    <Partie
      mode="emoji"
      contexte={contexte}
      propositions={contexte.niveau === "facile" ? faciles : undefined}
      items={animesCherchables}
      bonneReponse={r.id}
      libelle="Quel anime se cache derrière ?"
      enTete={(essais, fini) => {
        const visibles = fini ? 4 : Math.min(4, essais + (contexte.niveau === "facile" ? 2 : 1));
        return (
          <ul className="grid grid-cols-4 gap-2 sm:gap-3" aria-label="Emojis">
            {r.emojis.map((e, i) => (
              <li key={i} className={`grid aspect-square rounded-[1.25rem] sm:aspect-[4/3] place-items-center text-4xl sm:text-6xl ${i < visibles ? "vignette surgir" : "border border-dashed border-trait"}`}>
                {i < visibles ? e : <span className="font-titre text-2xl text-doux" aria-label="Emoji caché">?</span>}
              </li>
            ))}
          </ul>
        );
      }}
      reponse={reponseAnime(r)}
      titreDuJour={(n) => reponseDe("emoji", n, contexte.niveau, avecEmojis).titre}
    />
  );
}
