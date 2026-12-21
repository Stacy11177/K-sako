import type { Case } from "@/lib/compare";
import { deduire } from "@/lib/deductions";

/** Rappel de ce que les essais précédents ont appris. */
export function Deductions({ lignes }: { lignes: Case[][] }) {
  const deductions = deduire(lignes);
  if (deductions.length === 0) return null;
  return (
    <section aria-label="Ce que tu sais" className="vignette px-4 py-3">
      <h3 className="mb-2 text-sm text-doux">Ce que tu sais</h3>
      <ul className="flex flex-wrap gap-1.5 text-sm">
        {deductions.map(({ label, texte, sur }) => (
          <li key={label} className={`rounded-xl px-3 py-1.5 ${sur ? "case-vert" : "bg-creux"}`}>
            {label}&nbsp;: <span className="font-medium">{texte}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
