import type { Case } from "./compare.ts";
import { ECART_ANNEES, TOLERANCE_QUANTITE } from "./compare.ts";

export type Deduction = { label: string; texte: string; /** Valeur exacte trouvée. */ sur: boolean };

const ANNEES = ["Année", "1re apparition"];
const QUANTITES = ["Épisodes", "Tomes"];
const ENSEMBLES = ["Studio", "Genres", "Cadre", "Cheveux", "Affiliation", "Auteur"];
/** Au-delà, « A, B, C ou D » n'aide plus. */
const MAX_PISTES = 3;

const intervalle = (min: number, max: number): string | null => {
  if (min === max) return String(min);
  if (Number.isFinite(min) && Number.isFinite(max)) return `entre ${min} et ${max}`;
  if (Number.isFinite(min)) return `${min} ou plus`;
  if (Number.isFinite(max)) return `${max} ou moins`;
  return null;
};

function deduireAnnee(cases: Case[]): string | null {
  let min = -Infinity, max = Infinity;
  for (const c of cases) {
    const n = Number(c.valeur);
    const proche = c.statut === "jaune";
    if (c.fleche === "haut") {
      min = Math.max(min, n + (proche ? 1 : ECART_ANNEES + 1));
      if (proche) max = Math.min(max, n + ECART_ANNEES);
    } else {
      max = Math.min(max, n - (proche ? 1 : ECART_ANNEES + 1));
      if (proche) min = Math.max(min, n - ECART_ANNEES);
    }
  }
  return intervalle(min, max);
}

function deduireQuantite(cases: Case[]): string | null {
  let min = -Infinity, max = Infinity;
  // Une réponse sans fin reste possible tant que rien ne la borne par le haut.
  let sansFin = true;
  for (const c of cases) {
    const n = parseInt(c.valeur, 10); // « 1 (film) » compte pour 1
    if (c.fleche === "bas") sansFin = false;
    if (Number.isNaN(n)) continue; // Proposition sans fin : on sait seulement que la réponse en a une.
    const proche = c.statut === "jaune";
    if (proche) sansFin = false;
    if (c.fleche === "haut") {
      min = Math.max(min, n + 1);
      if (proche) max = Math.min(max, Math.floor((n * 100) / (100 - TOLERANCE_QUANTITE * 100)));
    } else {
      max = Math.min(max, n - 1);
      if (proche) min = Math.max(min, Math.ceil((n * 100) / (100 + TOLERANCE_QUANTITE * 100)));
    }
  }
  const texte = intervalle(min, max);
  if (!texte) return null;
  return sansFin ? `${texte}, ou sans fin` : texte;
}

function deduireEnsemble(cases: Case[]): string | null {
  const valeurs = (c: Case) => c.valeur.split(", ");
  const exclus = new Set(cases.filter((c) => c.statut === "rouge").flatMap(valeurs));
  // Une case jaune contient au moins une bonne valeur : on retire celles déjà exclues.
  const pistes = cases.filter((c) => c.statut === "jaune").map((c) => valeurs(c).filter((v) => !exclus.has(v)));
  const certains = [...new Set(pistes.filter((p) => p.length === 1).flat())];
  if (certains.length) return `avec ${certains.join(", ")}`;
  const courte = pistes.filter((p) => p.length <= MAX_PISTES).sort((a, b) => a.length - b.length)[0];
  return courte ? `${courte.slice(0, -1).join(", ")} ou ${courte.at(-1)}` : null;
}

/** Résume ce que les essais ont déjà appris, sans jamais dépasser ce que montrent les cases. */
export function deduire(lignes: Case[][]): Deduction[] {
  if (lignes.length === 0) return [];
  return lignes[0].flatMap(({ label }, i): Deduction[] => {
    const cases = lignes.map((l) => l[i]);
    const exacte = cases.find((c) => c.statut === "vert");
    if (exacte) return [{ label, texte: exacte.valeur, sur: true }];
    const texte = ANNEES.includes(label) ? deduireAnnee(cases)
      : QUANTITES.includes(label) ? deduireQuantite(cases)
      : ENSEMBLES.includes(label) ? deduireEnsemble(cases)
      : null;
    return texte ? [{ label, texte, sur: false }] : [];
  });
}
