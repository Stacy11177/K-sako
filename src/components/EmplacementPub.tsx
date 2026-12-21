"use client";
import { config } from "@/config";
import { useConsentement } from "./Consentement";

/**
 * Emplacement publicitaire, désactivé par défaut (voir src/config.ts).
 * À ne jamais placer dans la grille de jeu. Une fois activé, il ne s'affiche
 * qu'après acceptation des cookies ; le code de la régie vient à l'intérieur.
 */
export function EmplacementPub({ id }: { id: "accueil" | "sous-jeu" | "pied" }) {
  const choix = useConsentement();
  if (!config.publicite || choix !== "accepte") return null;
  return (
    <aside aria-label="Publicité" data-pub={id} className="my-8 grid min-h-24 place-items-center rounded-3xl border border-dashed border-trait text-xs text-doux">
      Publicité
    </aside>
  );
}
