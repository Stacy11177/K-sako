import type { Case, Statut } from "@/lib/compare";

const STYLES: Record<Statut, string> = {
  vert: "case-vert",
  jaune: "case-jaune",
  rouge: "case-rouge",
};
// Un signe double la couleur, pour les personnes daltoniennes.
const SIGNES: Record<Statut, string> = { vert: "✓", jaune: "≈", rouge: "✕" };
const LUS: Record<Statut, string> = { vert: "identique", jaune: "proche ou en partie", rouge: "faux" };

/** Écart entre deux cases qui se retournent, en millisecondes. */
export const DECALAGE = 130;

/** Un mot long passe en plus petit, plutôt que d'être coupé au milieu. */
const motLong = (valeur: string) => valeur.split(/[\s-]/).some((m) => m.length > 10);

export function LigneCases({ titre, cases, animer }: { titre: string; cases: Case[]; animer: boolean }) {
  const colonnes = { 5: "sm:grid-cols-5", 6: "sm:grid-cols-6", 7: "md:grid-cols-7" }[cases.length];
  return (
    <li className="vignette p-2.5 sm:p-3.5">
      <h3 className="mb-2 px-1 text-lg leading-tight font-medium">{titre}</h3>
      <ul className={`grid grid-cols-6 gap-1.5 [perspective:600px] ${colonnes}`}>
        {cases.map((c, i) => (
          <li
            key={c.label}
            style={animer ? { animationDelay: `${i * DECALAGE}ms` } : undefined}
            className={`relative flex min-h-18 rounded-xl flex-col justify-center px-1 pt-3.5 pb-2 text-center ${cases.length === 7 ? "md:col-span-1!" : "sm:col-span-1!"} ${largeur(cases.length, i)} ${STYLES[c.statut]} ${animer ? "case-retournee" : ""}`}
          >
            <span className="text-[0.6875rem] leading-tight">{c.label}</span>
            <span className={`leading-tight font-medium wrap-break-word ${motLong(c.valeur) ? "text-[0.6875rem]" : "text-[0.8125rem]"}`}>
              {c.valeur}
              {c.fleche && <span aria-hidden="true"> {c.fleche === "haut" ? "↑" : "↓"}</span>}
            </span>
            <span aria-hidden="true" className="absolute top-1 right-1.5 text-[0.625rem]">{SIGNES[c.statut]}</span>
            <span className="sr-only">
              : {LUS[c.statut]}
              {c.fleche && (c.fleche === "haut" ? ", la réponse est plus grande" : ", la réponse est plus petite")}
            </span>
          </li>
        ))}
      </ul>
    </li>
  );
}

/** Sur mobile, grille de 6 colonnes : cases réparties sur 2 lignes pleines. */
function largeur(total: number, i: number): string {
  if (total === 6) return "col-span-2";
  if (total === 5) return i < 2 ? "col-span-3" : "col-span-2";
  // 7 cases : 3 sur la première ligne, puis 2 + 2.
  return i < 3 ? "col-span-2" : "col-span-3";
}
