"use client";
import { useSyncExternalStore } from "react";
import { NIVEAU_DEFAUT, NIVEAUX } from "@/lib/niveaux";
import { ecrireLocal, lireLocal } from "@/lib/storage";
import type { Niveau } from "@/lib/types";

const abonnes = new Set<() => void>();
let choisi: Niveau | null = null; // Garde le choix même si le stockage est bloqué.
const lire = (): Niveau => {
  const n = choisi ?? lireLocal<string>("niveau", NIVEAU_DEFAUT);
  return NIVEAUX.find((x) => x.id === n)?.id ?? NIVEAU_DEFAUT;
};
const abonner = (f: () => void) => { abonnes.add(f); return () => void abonnes.delete(f); };

export const useNiveau = () => useSyncExternalStore(abonner, lire, () => NIVEAU_DEFAUT);

/** Sélecteur commun à toutes les pages ; le choix est retenu. */
export function ChoixNiveau({ className = "" }: { className?: string }) {
  const niveau = useNiveau();
  return (
    <div className={className}>
      <div role="group" aria-label="Difficulté" className="grid grid-cols-3 gap-1 rounded-full border border-trait bg-papier p-1">
        {NIVEAUX.map((n) => (
          <button
            key={n.id} type="button" aria-pressed={n.id === niveau}
            className={`min-h-11 cursor-pointer rounded-full px-2 font-medium ${n.id === niveau ? "bouton-plein" : "text-doux hover:text-encre"}`}
            onClick={() => { choisi = n.id; ecrireLocal("niveau", n.id); abonnes.forEach((f) => f()); }}
          >
            {n.nom}
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-sm text-doux">{NIVEAUX.find((n) => n.id === niveau)!.aide}</p>
    </div>
  );
}
