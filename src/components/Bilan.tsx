"use client";
import { urlDuSite } from "@/config";
import { type Journee, texteBilan } from "@/lib/bilan";
import type { Niveau } from "@/lib/types";
import { Partage } from "./Partage";

/** Affiché une fois les cinq modes du jour terminés. */
export function Bilan({ journee, numero, niveau, className = "" }: { niveau: Niveau; journee: Journee; numero: number; className?: string }) {
  const texte = texteBilan(journee, numero, urlDuSite("/"), niveau);
  return (
    <section aria-label="Bilan du jour" className={`rounded-2xl border border-trait bg-creux p-4 text-left ${className}`}>
      <h3 className="font-titre text-2xl">Journée complète&nbsp;!</h3>
      <p className="my-3 leading-relaxed whitespace-pre-line">{texte.split("\n").slice(0, -1).join("\n")}</p>
      <Partage texte={texte} nom="bilan" />
    </section>
  );
}
