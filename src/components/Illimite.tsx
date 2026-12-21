"use client";
import { useState } from "react";
import type { ModeId } from "@/lib/types";
import { ChoixMode } from "./ChoixMode";
import { ChoixNiveau, useNiveau } from "./ChoixNiveau";
import { Jeu } from "./Jeu";

export function Illimite() {
  const [mode, setMode] = useState<ModeId>("classique");
  const niveau = useNiveau();
  const [partie, setPartie] = useState(1);
  return (
    <>
      <ChoixNiveau className="mt-5" />
      <ChoixMode mode={mode} onChoisir={(m) => { setMode(m); setPartie(partie + 1); }} />
      {/* La clé change à chaque partie : nouveau tirage, grille vide. */}
      <div data-mode={mode}><Jeu key={`${partie}-${niveau}`} mode={mode} contexte={{ type: "illimite", niveau, suivante: () => setPartie(partie + 1) }} /></div>
    </>
  );
}
