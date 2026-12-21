"use client";
import personnagesJson from "@/data/personnages.json";
import { comparerPersonnages } from "@/lib/compare";
import type { Personnage } from "@/lib/types";
import { Indices } from "../Indices";
import { reglage } from "@/lib/niveaux";
import type { PropsJeu } from "../Jeu";
import { Partie } from "../Partie";
import { propositionsFaciles, reponseDe, useReponse } from "./commun";

const personnages: Personnage[] = personnagesJson;
const cherchables = personnages.map((p) => ({ ...p, titre: p.nom, detail: p.animeTitre }));

const faciles = propositionsFaciles("personnage", cherchables);

export default function JeuPersonnage({ contexte }: PropsJeu) {
  const r = useReponse("personnage", contexte, personnages);
  const { indices: paliers } = reglage("personnage", contexte.niveau);
  return (
    <Partie
      mode="personnage"
      contexte={contexte}
      propositions={contexte.niveau === "facile" ? faciles : undefined}
      items={cherchables}
      bonneReponse={r.id}
      libelle="Qui est ce personnage ?"
      exemple="Nom ou surnom…"
      comparer={(p) => comparerPersonnages(p, r)}
      enTete={(essais, fini) => !fini && <Indices essais={essais} indices={[...(contexte.niveau === "facile" ? [{ nom: "Anime", apres: paliers[0], contenu: r.animeTitre }] : []), { nom: "Première lettre", apres: paliers.at(-1)!, contenu: r.nom[0].toUpperCase() }]} />}
      reponse={{ titre: r.nom, sousTitre: r.animeTitre }}
      titreDuJour={(n) => reponseDe("personnage", n, contexte.niveau, personnages).nom}
    />
  );
}
