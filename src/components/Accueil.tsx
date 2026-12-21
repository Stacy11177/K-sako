"use client";
import Link from "next/link";
import { MODES } from "@/lib/modes";
import { lireStats, serieActuelle } from "@/lib/stats";
import { lirePartie } from "@/lib/storage";
import type { ModeId } from "@/lib/types";
import { Decompte } from "./Decompte";
import { useNumeroDuJour } from "./useJour";

function etatDuJour(mode: ModeId, numero: number) {
  const { essais, fin } = lirePartie(mode, numero);
  const n = `${essais.length} essai${essais.length > 1 ? "s" : ""}`;
  if (fin === "gagne") return { texte: `✓ Trouvé en ${n}`, style: "bg-vert text-white" };
  if (fin === "perdu") return { texte: "✕ Raté", style: "bg-rouge text-white" };
  if (essais.length) return { texte: `En cours, ${n}`, style: "bg-jaune text-[#17141c]" };
  return { texte: "À jouer", style: "bg-encre text-fond" };
}

/** La planche : une vignette par mode, comme les cases d'une page de manga. */
export function Accueil() {
  const numero = useNumeroDuJour();
  return (
    <>
      <div className="my-5 flex min-h-11 items-center">{numero && <Decompte numero={numero} />}</div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        {MODES.map((m, i) => {
          const etat = numero === null ? null : etatDuJour(m.id, numero);
          const serie = numero === null ? 0 : serieActuelle(lireStats(m.id), numero);
          const premier = i === 0;
          return (
            <li key={m.id} className={premier ? "col-span-2 sm:col-span-4" : "sm:col-span-2"}>
              <Link
                href={`/${m.id}/`}
                className={`group flex h-full flex-col border-2 p-4 transition-transform hover:-translate-y-1 motion-reduce:transform-none ${
                  premier ? "lignes-vitesse min-h-48 border-black text-white sm:p-6" : "trame min-h-44 border-trait bg-papier"
                }`}
              >
                <h2 className={`font-titre leading-tight ${premier ? "text-4xl [text-shadow:2px_2px_0_#000] sm:text-5xl" : "text-lg min-[400px]:text-xl sm:text-2xl"}`}>{m.nom}</h2>
                <p className={`mt-1 ${premier ? "font-bold" : "text-sm text-doux"}`}>{m.accroche}</p>
                <p className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-sm font-bold">
                  <span className={`px-2 py-1 ${etat?.style ?? "bg-encre text-fond"} ${premier && (!etat || etat.texte === "À jouer") ? "bg-black! text-white!" : ""}`}>
                    {etat?.texte ?? "À jouer"}
                  </span>
                  {serie > 1 && <span>🔥 {serie} jours</span>}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {[
          ["/illimite/", "Illimité", "Des parties au hasard, sans attendre minuit."],
          ["/archives/", "Archives", "Rattrape les jours que tu as manqués."],
        ].map(([href, nom, texte]) => (
          <li key={href}>
            <Link href={href} className="vignette block p-4 hover:bg-fond">
              <span className="font-titre text-lg">{nom}</span>
              <span className="block text-sm text-doux">{texte}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
