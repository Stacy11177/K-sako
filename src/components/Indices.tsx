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
            <li key={nom} className="flex-1 basis-40 border-2 border-dashed border-trait/50 px-3 py-2 text-sm text-doux">
              <span className="block font-bold">{nom}</span>
              dans {manque} essai{manque > 1 ? "s" : ""}
            </li>
          );
        return (
          <li key={nom} className="flex-1 basis-40">
            {ouverts.includes(nom) ? (
              <div className="vignette surgir h-full px-3 py-2">
                <span className="block text-sm text-doux">{nom}</span>
                <span className="font-bold">{contenu}</span>
              </div>
            ) : (
              <button type="button" className="bouton h-full w-full" onClick={() => setOuverts([...ouverts, nom])}>
                Voir l'indice : {nom.toLowerCase()}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
