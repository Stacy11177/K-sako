"use client";
import { modeParId } from "@/lib/modes";
import { reglage } from "@/lib/niveaux";
import type { ModeId } from "@/lib/types";
import { useNiveau } from "./ChoixNiveau";

export function Regles({ mode }: { mode: ModeId }) {
  const niveau = useNiveau();
  return (
    <ul className="mt-3 list-disc space-y-2 pl-5">
      {modeParId(mode).regles(reglage(mode, niveau), niveau).map((r) => <li key={r}>{r}</li>)}
    </ul>
  );
}
