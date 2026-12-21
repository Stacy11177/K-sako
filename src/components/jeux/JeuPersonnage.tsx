"use client";
import personnagesJson from "@/data/personnages.json";
import { comparerPersonnages } from "@/lib/compare";
import type { Personnage } from "@/lib/types";
import { Indices } from "../Indices";
import type { PropsJeu } from "../Jeu";
import { Partie } from "../Partie";
import { reponseDe, useReponse } from "./commun";

const personnages: Personnage[] = personnagesJson;
const cherchables = personnages.map((p) => ({ ...p, titre: p.nom, detail: p.animeTitre }));

export default function JeuPersonnage({ contexte }: PropsJeu) {
  const r = useReponse("personnage", contexte, personnages);
  return (
    <Partie
      mode="personnage"
      contexte={contexte}
      items={cherchables}
      bonneReponse={r.id}
      libelle="Qui est ce personnage ?"
      exemple="Nom ou surnom…"
      comparer={(p) => comparerPersonnages(p, r)}
      enTete={(essais, fini) => !fini && <Indices essais={essais} indices={[{ nom: "Première lettre", apres: 6, contenu: r.nom[0].toUpperCase() }]} />}
      reponse={{ titre: r.nom, sousTitre: r.animeTitre }}
      titreDuJour={(n) => reponseDe("personnage", n, personnages).nom}
    />
  );
}
