"use client";
import calendrier from "@/data/calendrier.json";
import { dateDuNumero } from "@/lib/calendar";
import type { ModeId } from "@/lib/types";
import { Decompte } from "./Decompte";
import { Jeu } from "./Jeu";
import { useNumeroDuJour } from "./useJour";

export const dateLisible = (numero: number, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat("fr-FR", { ...options, timeZone: "UTC" }).format(new Date(dateDuNumero(calendrier.debut, numero)));

export function Quotidien({ mode }: { mode: ModeId }) {
  const numero = useNumeroDuJour();
  if (numero === null) return <p className="vignette trame p-6 text-doux">Chargement du puzzle…</p>;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-y-2 border-trait py-2">
        <p><strong>N<sup>o</sup>&nbsp;{numero}</strong> · {dateLisible(numero)}</p>
        <Decompte numero={numero} />
      </div>
      <Jeu mode={mode} contexte={{ type: "quotidien", numero }} />
    </>
  );
}
