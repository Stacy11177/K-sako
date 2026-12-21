"use client";
import Link from "next/link";
import { useState } from "react";
import { MODES } from "@/lib/modes";
import { lireStats } from "@/lib/stats";
import { effacerTout } from "@/lib/storage";
import { ChoixNiveau, useNiveau } from "./ChoixNiveau";
import { ResumeStats } from "./ResumeStats";
import { useNumeroDuJour } from "./useJour";

export function Statistiques() {
  const numero = useNumeroDuJour();
  const niveau = useNiveau();
  const [version, setVersion] = useState(0);
  if (numero === null) return <p className="vignette mt-5 p-6 text-doux">Chargement des statistiques…</p>;
  const effacer = () => {
    if (!confirm("Effacer toutes tes statistiques, séries et parties enregistrées sur cet appareil ?")) return;
    effacerTout();
    setVersion(version + 1);
  };
  return (
    <div key={version}>
      <ChoixNiveau className="mt-5" />
      <ul className="my-5 grid gap-3 sm:grid-cols-2">
        {MODES.map((m) => (
          <li key={m.id} className="vignette p-5">
            <h2 className="mb-3 font-titre text-2xl">{m.nom}</h2>
            {lireStats(m.id, niveau).jouees ? <ResumeStats niveau={niveau} mode={m.id} aujourdhui={numero} /> : (
              <p className="text-doux">Pas encore de partie. <Link href={`/${m.id}/`} className="font-bold text-lien underline">Jouer celle du jour</Link></p>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className="bouton" onClick={effacer}>Effacer mes données</button>
    </div>
  );
}
