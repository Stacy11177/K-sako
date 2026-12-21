"use client";
import { reglage } from "@/lib/niveaux";
import { lireStats, serieActuelle, TRANCHES } from "@/lib/stats";
import type { ModeId, Niveau } from "@/lib/types";

/** À n'afficher qu'après le montage : lit le localStorage pendant le rendu. */
export function ResumeStats({ mode, niveau, aujourdhui }: { mode: ModeId; niveau: Niveau; aujourdhui: number }) {
  const s = lireStats(mode, niveau);
  const { maxEssais } = reglage(mode, niveau);
  const chiffres = [
    ["Parties", s.jouees],
    ["Victoires", s.jouees ? `${Math.round((s.gagnees / s.jouees) * 100)} %` : "–"],
    ["Série", serieActuelle(s, aujourdhui)],
    ["Record", s.meilleureSerie],
  ];
  const barres = s.repartition.slice(0, maxEssais ?? TRANCHES);
  const max = Math.max(1, ...barres);
  return (
    <div>
      <dl className="grid grid-cols-4 gap-2 text-center">
        {chiffres.map(([nom, valeur]) => (
          <div key={nom} className="flex flex-col-reverse">
            <dt className="text-xs text-doux sm:text-sm">{nom}</dt>
            <dd className="font-titre text-2xl whitespace-nowrap sm:text-4xl">{valeur}</dd>
          </div>
        ))}
      </dl>
      {s.gagnees > 0 && (
        <ol className="mt-4 space-y-1 text-sm" aria-label="Victoires par nombre d'essais">
          {barres.map((n, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-6 text-right tabular-nums">{!maxEssais && i === TRANCHES - 1 ? `${i + 1}+` : i + 1}</span>
              <span className="flex-1">
                <span
                  className={`block min-w-6 rounded-md px-1.5 text-right font-bold tabular-nums ${n ? "case-vert" : "bg-creux"}`}
                  style={{ width: `${(n / max) * 100}%` }}
                >
                  {n}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
