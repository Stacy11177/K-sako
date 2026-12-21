"use client";
import { useState } from "react";
import type { ModeId } from "@/lib/types";
import { ChoixMode } from "./ChoixMode";
import { Jeu } from "./Jeu";

export function Illimite() {
  const [mode, setMode] = useState<ModeId>("classique");
  const [partie, setPartie] = useState(1);
  return (
    <>
      <ChoixMode mode={mode} onChoisir={(m) => { setMode(m); setPartie(partie + 1); }} />
      {/* La clé change à chaque partie : nouveau tirage, grille vide. */}
      <div data-mode={mode}><Jeu key={partie} mode={mode} contexte={{ type: "illimite", suivante: () => setPartie(partie + 1) }} /></div>
    </>
  );
}
