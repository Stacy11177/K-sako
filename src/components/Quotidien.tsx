"use client";
import calendrier from "@/data/calendrier.json";
import { dateDuNumero } from "@/lib/calendar";
import type { ModeId } from "@/lib/types";
import { useNiveau } from "./ChoixNiveau";
import { Decompte } from "./Decompte";
import { Jeu } from "./Jeu";
import { useNumeroDuJour } from "./useJour";

export const dateLisible = (numero: number, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat("fr-FR", { ...options, timeZone: "UTC" }).format(new Date(dateDuNumero(calendrier.debut, numero)));

export function Quotidien({ mode }: { mode: ModeId }) {
  const numero = useNumeroDuJour();
  const niveau = useNiveau();
  if (numero === null) return <p className="vignette p-6 text-doux">Chargement du puzzle…</p>;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1">
        <p className="text-sm text-doux"><strong className="text-encre">N<sup>o</sup>&nbsp;{numero}</strong> · {dateLisible(numero)}</p>
        <Decompte numero={numero} />
      </div>
      <Jeu key={niveau} mode={mode} contexte={{ type: "quotidien", numero, niveau }} />
    </>
  );
}
