"use client";
import mangasJson from "@/data/mangas.json";
import { comparerMangas } from "@/lib/compare";
import { aliasLisible } from "@/lib/search";
import type { Manga } from "@/lib/types";
import { Indices } from "../Indices";
import type { PropsJeu } from "../Jeu";
import { Partie } from "../Partie";
import { reponseDe, useReponse } from "./commun";

const mangas: Manga[] = mangasJson;
const cherchables = mangas.map((m) => ({ ...m, detail: [aliasLisible(m.alias), m.auteurs.join(", ")].filter(Boolean).join(" · ") }));

export default function JeuManga({ contexte }: PropsJeu) {
  const r = useReponse("manga", contexte, mangas, 400);
  return (
    <Partie
      mode="manga"
      contexte={contexte}
      items={cherchables}
      bonneReponse={r.id}
      libelle="Quel est ce manga ?"
      comparer={(p) => comparerMangas(p, r)}
      enTete={(essais, fini) => !fini && <Indices essais={essais} indices={[{ nom: "Première lettre", apres: 6, contenu: r.titre[0].toUpperCase() }]} />}
      reponse={{ titre: r.titre, sousTitre: `${r.auteurs.join(", ")} · ${r.annee}`, jaquette: r.jaquette }}
      titreDuJour={(n) => reponseDe("manga", n, mangas).titre}
    />
  );
}
