"use client";
import citationsJson from "@/data/citations.json";
import type { Citation } from "@/lib/types";
import { Indices } from "../Indices";
import type { PropsJeu } from "../Jeu";
import { Partie } from "../Partie";
import { animeParId, animesCherchables, reponseAnime, reponseDe, useReponse } from "./commun";

const citations: Citation[] = citationsJson;

export default function JeuCitation({ contexte }: PropsJeu) {
  const c = useReponse("citation", contexte, citations);
  const r = animeParId(c.anime);
  return (
    <Partie
      mode="citation"
      contexte={contexte}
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
                { nom: "Année et studio", apres: 2, contenu: `${r.annee}, ${r.studios.join(", ")}` },
                { nom: "Qui parle", apres: 4, contenu: c.personnage },
              ]}
            />
          )}
        </>
      )}
      reponse={reponseAnime(r)}
      titreDuJour={(n) => animeParId(reponseDe("citation", n, citations).anime).titre}
    />
  );
}
