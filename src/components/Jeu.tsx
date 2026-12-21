"use client";
import dynamic from "next/dynamic";
import type { ModeId } from "@/lib/types";
import type { Contexte } from "./Partie";

/** Un jeu reçoit la réponse à trouver ; `null` = tirage au hasard (mode illimité). */
export type PropsJeu = { contexte: Contexte };

const attente = () => <p className="vignette trame p-6 text-doux">Chargement du puzzle…</p>;

// Chaque mode ne charge que ses propres données.
const JEUX: Record<ModeId, React.ComponentType<PropsJeu>> = {
  classique: dynamic(() => import("./jeux/JeuClassique"), { loading: attente, ssr: false }),
  personnage: dynamic(() => import("./jeux/JeuPersonnage"), { loading: attente, ssr: false }),
  emoji: dynamic(() => import("./jeux/JeuEmoji"), { loading: attente, ssr: false }),
  citation: dynamic(() => import("./jeux/JeuCitation"), { loading: attente, ssr: false }),
  manga: dynamic(() => import("./jeux/JeuManga"), { loading: attente, ssr: false }),
};

export function Jeu({ mode, contexte }: { mode: ModeId; contexte: Contexte }) {
  const Composant = JEUX[mode];
  return <Composant contexte={contexte} />;
}
