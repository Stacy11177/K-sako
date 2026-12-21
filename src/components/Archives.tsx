"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { estMode, modeParId } from "@/lib/modes";
import { lirePartie } from "@/lib/storage";
import type { ModeId } from "@/lib/types";
import { ChoixMode } from "./ChoixMode";
import { ChoixNiveau, useNiveau } from "./ChoixNiveau";
import { Jeu } from "./Jeu";
import { dateLisible } from "./Quotidien";
import { useNumeroDuJour } from "./useJour";

const STYLES = { gagne: "case-vert", perdu: "case-rouge", encours: "case-jaune", vide: "bg-papier" };
const LUS = { gagne: "trouvé", perdu: "raté", encours: "en cours", vide: "à jouer" };

export function Archives() {
  const router = useRouter();
  const params = useSearchParams();
  const aujourdhui = useNumeroDuJour();
  const niveau = useNiveau();
  const demande = params.get("mode");
  const mode: ModeId = estMode(demande) ? demande : "classique";
  const jour = Number(params.get("jour"));
  const aller = (m: ModeId, j?: number) => router.push(`/archives/?mode=${m}${j ? `&jour=${j}` : ""}`);

  if (aujourdhui === null) return <p className="vignette mt-5 p-6 text-doux">Chargement des archives…</p>;

  // Seuls les jours passés sont jouables : pas de triche sur aujourd'hui ni demain.
  if (Number.isInteger(jour) && jour >= 1 && jour < aujourdhui)
    return (
      <>
        <div className="my-5 flex flex-wrap items-center justify-between gap-3 px-1">
          <p><strong>{modeParId(mode).nom} n<sup>o</sup>&nbsp;{jour}</strong> · {dateLisible(jour)}</p>
          <button type="button" className="bouton" onClick={() => aller(mode)}>Tous les jours</button>
        </div>
        <ChoixNiveau className="mb-5" />
        <div data-mode={mode}><Jeu key={`${niveau}-${mode}-${jour}`} mode={mode} contexte={{ type: "archive", numero: jour, niveau }} /></div>
      </>
    );

  const jours = Array.from({ length: aujourdhui - 1 }, (_, i) => aujourdhui - 1 - i);
  return (
    <>
      <ChoixNiveau className="mt-5" />
      <ChoixMode mode={mode} onChoisir={(m) => aller(m)} />
      {jours.length === 0 && <p>Le premier puzzle vient de sortir : reviens demain pour le retrouver ici.</p>}
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {jours.map((n) => {
          const { essais, fin } = lirePartie(mode, n, niveau);
          const etat = fin ?? (essais.length ? "encours" : "vide");
          return (
            <li key={n}>
              <button type="button" onClick={() => aller(mode, n)} className={`w-full cursor-pointer rounded-2xl border border-trait px-2 py-3.5 transition-transform hover:-translate-y-0.5 ${STYLES[etat]}`}>
                <span className="block font-titre text-2xl">{n}</span>
                <span className="block text-sm">{dateLisible(n, { day: "numeric", month: "short" })}</span>
                <span className="sr-only">, {LUS[etat]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
