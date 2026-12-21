"use client";
import { MODES } from "@/lib/modes";
import type { ModeId } from "@/lib/types";

export function ChoixMode({ mode, onChoisir }: { mode: ModeId | null; onChoisir: (m: ModeId) => void }) {
  return (
    <div role="group" aria-label="Choisir un mode" className="my-5 flex flex-wrap gap-2">
      {MODES.map((m) => (
        <button key={m.id} type="button" aria-pressed={m.id === mode} onClick={() => onChoisir(m.id)} className={`bouton ${m.id === mode ? "bouton-plein" : ""}`}>
          {m.nom}
        </button>
      ))}
    </div>
  );
}
