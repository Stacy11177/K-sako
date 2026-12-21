"use client";
import mangasJson from "@/data/mangas.json";
import { comparerMangas } from "@/lib/compare";
import { aliasLisible } from "@/lib/search";
import type { Manga } from "@/lib/types";
import { Indices } from "../Indices";
import { reglage } from "@/lib/niveaux";
import type { PropsJeu } from "../Jeu";
import { Partie } from "../Partie";
import { propositionsFaciles, reponseDe, useReponse } from "./commun";

const mangas: Manga[] = mangasJson;
const cherchables = mangas.map((m) => ({ ...m, detail: [aliasLisible(m.alias), m.auteurs.join(", ")].filter(Boolean).join(" · ") }));

const faciles = propositionsFaciles("manga", cherchables);

export default function JeuManga({ contexte }: PropsJeu) {
  const r = useReponse("manga", contexte, mangas);
  const { indices: paliers } = reglage("manga", contexte.niveau);
  return (
    <Partie
      mode="manga"
      contexte={contexte}
      propositions={contexte.niveau === "facile" ? faciles : undefined}
      items={cherchables}
      bonneReponse={r.id}
      libelle="Quel est ce manga ?"
      comparer={(p) => comparerMangas(p, r)}
      enTete={(essais, fini) => !fini && <Indices essais={essais} indices={[{ nom: "Première lettre", apres: paliers[0], contenu: r.titre[0].toUpperCase() }]} />}
      reponse={{ titre: r.titre, sousTitre: `${r.auteurs.join(", ")} · ${r.annee}`, jaquette: r.jaquette }}
      titreDuJour={(n) => reponseDe("manga", n, contexte.niveau, mangas).titre}
    />
  );
}
