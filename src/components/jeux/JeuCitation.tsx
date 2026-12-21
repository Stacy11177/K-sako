"use client";
import citationsJson from "@/data/citations.json";
import type { Citation } from "@/lib/types";
import { Indices } from "../Indices";
import { reglage } from "@/lib/niveaux";
import type { PropsJeu } from "../Jeu";
import { Partie } from "../Partie";
import { animeParId, animesCherchables, reponseAnime, propositionsFaciles, reponseDe, useReponse } from "./commun";

const citations: Citation[] = citationsJson;

const faciles = propositionsFaciles("classique", animesCherchables);

export default function JeuCitation({ contexte }: PropsJeu) {
  const c = useReponse("citation", contexte, citations);
  const r = animeParId(c.anime);
  const { indices: paliers } = reglage("citation", contexte.niveau);
  return (
    <Partie
      mode="citation"
      contexte={contexte}
      propositions={contexte.niveau === "facile" ? faciles : undefined}
      items={animesCherchables}
      bonneReponse={r.id}
      libelle="De quel anime vient cette réplique ?"
      enTete={(essais, fini) => (
        <>
          <figure className="vignette lueur px-5 py-9 text-center sm:px-10 sm:py-14">
            <blockquote className="font-titre text-2xl leading-tight text-balance sm:text-4xl">«&nbsp;{c.texte}&nbsp;»</blockquote>
            {/* La source est toujours citée, dès qu'elle ne donne plus la réponse. */}
            {fini && <figcaption className="mt-4 text-doux">{c.personnage}, <cite className="font-bold">{r.titre}</cite></figcaption>}
          </figure>
          {!fini && (
            <Indices
              essais={essais}
              indices={[
                { nom: "Année et studio", apres: paliers[0], contenu: `${r.annee}, ${r.studios.join(", ")}` },
                ...(paliers[1] ? [{ nom: "Qui parle", apres: paliers[1], contenu: c.personnage }] : []),
              ]}
            />
          )}
        </>
      )}
      reponse={reponseAnime(r)}
      titreDuJour={(n) => animeParId(reponseDe("citation", n, contexte.niveau, citations).anime).titre}
    />
  );
}
