"use client";
import Link from "next/link";
import { useState } from "react";
import { lirePartie } from "@/lib/storage";
import type { ModeId, Niveau } from "@/lib/types";

/** Réponse de la veille, cachée tant que le joueur n'a pas terminé ce puzzle. */
export function ReponseHier({ mode, numero, niveau, titre }: { niveau: Niveau; mode: ModeId; numero: number; titre: string }) {
  const [visible, setVisible] = useState(() => lirePartie(mode, numero, niveau).fin !== null);
  return (
    <section aria-label="Réponse d'hier" className="vignette px-5 py-4">
      {visible ? (
        <p>La réponse d'hier était <strong>{titre}</strong>.</p>
      ) : (
        <>
          <p className="mb-3 text-doux">Tu n'as pas fini le puzzle d'hier. Voir la réponse te gâchera la partie dans les archives.</p>
          <div className="flex flex-wrap gap-3">
            <Link href={`/archives/?mode=${mode}&jour=${numero}`} className="bouton">Jouer celui d'hier</Link>
            <button type="button" className="bouton" onClick={() => setVisible(true)}>Voir la réponse d'hier</button>
          </div>
        </>
      )}
    </section>
  );
}
