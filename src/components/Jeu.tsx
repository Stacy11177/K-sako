"use client";
import dynamic from "next/dynamic";
import type { ModeId } from "@/lib/types";
import type { Contexte } from "./Partie";

/** Un jeu reçoit la réponse à trouver ; `null` = tirage au hasard (mode illimité). */
export type PropsJeu = { contexte: Contexte };

const attente = () => <p className="vignette trame p-6 text-doux">Chargement du puzzle…</p>;

// Chaque mode ne charge que ses propres données.
const JEUX: Partial<Record<ModeId, React.ComponentType<PropsJeu>>> = {
  classique: dynamic(() => import("./jeux/JeuClassique"), { loading: attente, ssr: false }),
};

export function Jeu({ mode, contexte }: { mode: ModeId; contexte: Contexte }) {
  const Composant = JEUX[mode];
  return Composant ? <Composant contexte={contexte} /> : null;
}
