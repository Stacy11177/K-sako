"use client";
import { useState } from "react";

export type Indice = { nom: string; apres: number; contenu: React.ReactNode };

/** Indices à débloquer : le joueur choisit quand les ouvrir. */
export function Indices({ indices, essais }: { indices: Indice[]; essais: number }) {
  const [ouverts, setOuverts] = useState<string[]>([]);
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Indices">
      {indices.map(({ nom, apres, contenu }) => {
        const manque = apres - essais;
        if (manque > 0)
          return (
            <li key={nom} className="flex-1 basis-32 rounded-2xl border border-dashed border-trait px-4 py-2.5 text-sm text-doux">
              <span className="block font-medium text-encre">{nom}</span>
              dans {manque} essai{manque > 1 ? "s" : ""}
            </li>
          );
        return (
          <li key={nom} className="flex-1 basis-32">
            {ouverts.includes(nom) ? (
              <div className="surgir h-full vignette px-4 py-2.5">
                <span className="block text-sm">{nom}</span>
                <span className="font-medium">{contenu}</span>
              </div>
            ) : (
              <button type="button" className="bouton min-h-14 w-full rounded-2xl!" onClick={() => setOuverts([...ouverts, nom])}>
                Voir l'indice : {nom.toLowerCase()}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
