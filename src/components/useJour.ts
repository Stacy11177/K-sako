"use client";
import { useEffect, useState } from "react";
import calendrier from "@/data/calendrier.json";
import { dateParis, numeroDuJour } from "@/lib/calendar";

export const numeroAujourdhui = () => Math.max(1, numeroDuJour(calendrier.debut, dateParis()));

/** Numéro du jour, fixé à l'ouverture de la page. `null` pendant le rendu statique. */
export function useNumeroDuJour(): number | null {
  const [numero, setNumero] = useState<number | null>(null);
  useEffect(() => setNumero(numeroAujourdhui()), []);
  return numero;
}
