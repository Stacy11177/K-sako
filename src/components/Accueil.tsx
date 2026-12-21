"use client";
import Link from "next/link";
import { MODES } from "@/lib/modes";
import { lireStats, serieActuelle } from "@/lib/stats";
import { lirePartie } from "@/lib/storage";
import type { ModeId } from "@/lib/types";
import { Icone } from "./Icone";
import { Decompte } from "./Decompte";
import { useNumeroDuJour } from "./useJour";

function etatDuJour(mode: ModeId, numero: number) {
  const { essais, fin } = lirePartie(mode, numero);
  const n = `${essais.length} essai${essais.length > 1 ? "s" : ""}`;
  if (fin === "gagne") return { texte: `✓ Trouvé en ${n}`, style: "case-vert" };
  if (fin === "perdu") return { texte: "✕ Raté", style: "case-rouge" };
  if (essais.length) return { texte: `En cours, ${n}`, style: "case-jaune" };
  return { texte: "À jouer", style: "bg-creux" };
}

/** Mosaïque des modes : une tuile de couleur par jeu. */
export function Accueil() {
  const numero = useNumeroDuJour();
  return (
    <>
      <div className="mt-5 mb-8 flex min-h-11 justify-center">
        {numero && <div className="flex items-center rounded-full border border-trait bg-papier px-4 py-2"><Decompte numero={numero} /></div>}
      </div>
      <ul className="grid gap-3 sm:grid-cols-6 sm:gap-4">
        {MODES.map((m, i) => {
          const etat = numero === null ? null : etatDuJour(m.id, numero);
          const serie = numero === null ? 0 : serieActuelle(lireStats(m.id), numero);
          return (
            <li key={m.id} data-mode={m.id} className={i < 2 ? "sm:col-span-3" : "sm:col-span-2"}>
              <Link href={`/${m.id}/`} className="vignette lueur flex h-full gap-4 p-4 sm:min-h-56 sm:flex-col sm:p-6">
                <Icone mode={m.id} className="size-12" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <h2 className="font-titre text-2xl leading-tight sm:text-3xl">{m.nom}</h2>
                  <p className="mt-0.5 text-doux">{m.accroche}</p>
                  <p className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-sm font-medium">
                    <span className={`rounded-full px-3 py-1.5 ${etat?.style ?? "bg-creux"}`}>{etat?.texte ?? "À jouer"}</span>
                    {serie > 1 && <span className="rounded-full bg-creux px-3 py-1.5">Série de {serie}</span>}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <ul className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-4">
        {[
          ["/illimite/", "Illimité", "Des parties au hasard, sans attendre minuit."],
          ["/archives/", "Archives", "Rattrape les jours que tu as manqués."],
        ].map(([href, nom, texte]) => (
          <li key={href}>
            <Link href={href} className="vignette block p-5 transition-colors hover:border-lien! sm:p-6">
              <span className="font-titre text-2xl">{nom}</span>
              <span className="block text-doux">{texte}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
