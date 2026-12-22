"use client";
import { config } from "@/config";
import { compter } from "@/lib/audience";

/** Lien vers la page de dons ; rien ne s'affiche tant que `config.don` est vide. */
export function BoutonDon({ lieu, className = "" }: { lieu: "pied" | "resultat"; className?: string }) {
  if (!config.don) return null;
  return (
    <div className={className}>
      <a href={config.don} target="_blank" rel="noopener noreferrer" className="bouton" onClick={() => compter(`clic-don/${lieu}`, true)}>
        <span aria-hidden="true" className="mr-2">💜</span> Soutenir Kézako
        <span className="sr-only"> (nouvel onglet)</span>
      </a>
      <p className="mt-2 text-sm text-doux">Le jeu reste gratuit pour tout le monde. Un don aide à le faire vivre.</p>
    </div>
  );
}
