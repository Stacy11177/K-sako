import type { Calendrier, ModeId, Niveau } from "./types.ts";

const JOUR_MS = 86_400_000;
const HEURE_MS = 3_600_000;

const formatParis = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

function lireParis(instant: number): { date: string; heure: number } {
  const p = Object.fromEntries(formatParis.formatToParts(instant).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, heure: Number(p.hour) };
}

/** Date du jour à Paris, au format AAAA-MM-JJ. */
export const dateParis = (instant: number = Date.now()): string => lireParis(instant).date;

const enJours = (date: string) => Date.parse(`${date}T00:00:00Z`) / JOUR_MS;

/** Numéro du puzzle (1 = premier jour). Peut être ≤ 0 avant le lancement. */
export const numeroDuJour = (debut: string, date: string): number => enJours(date) - enJours(debut) + 1;

export const dateDuNumero = (debut: string, numero: number): string =>
  new Date((enJours(debut) + numero - 1) * JOUR_MS).toISOString().slice(0, 10);

/** Instant du prochain minuit à Paris, changements d'heure compris. */
export function prochainMinuitParis(instant: number = Date.now()): number {
  const demain = (enJours(dateParis(instant)) + 1) * JOUR_MS;
  for (const decalage of [2, 1]) {
    const candidat = demain - decalage * HEURE_MS;
    if (lireParis(candidat).heure === 0) return candidat;
  }
  throw new Error("Minuit introuvable à Paris");
}

/** Identifiant de la réponse ; au-delà du calendrier, on repart du début. */
export function reponseDuJour(calendrier: Calendrier, mode: ModeId, numero: number, niveau: Niveau = "moyen"): string {
  const jours = (niveau === "moyen" ? calendrier.modes : calendrier[niveau])[mode];
  const n = jours.length;
  return jours[(((numero - 1) % n) + n) % n];
}

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
export function aleatoire(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Tire `longueur` jours dans `ids`, classés du plus au moins populaire.
 * - `passe` est conservé tel quel : modifier la base ne change jamais les jours déjà joués ;
 * - le tirage se fait parmi les `fenetre` plus populaires restants ;
 * - un identifiant ne revient qu'une fois toute la base épuisée.
 */
export function genererJours(
  ids: string[],
  longueur: number,
  graine: number,
  passe: string[] = [],
  fenetre = 25,
  /** Réponses du même jour à un autre niveau : à éviter. */
  pris: string[][] = [],
): string[] {
  if (ids.length === 0) throw new Error("Aucun élément pour le calendrier");
  const hasard = aleatoire(graine + passe.length);
  const jours = passe.slice(0, longueur);
  const vus = new Map<string, number>(ids.map((id) => [id, 0]));
  for (const id of jours) if (vus.has(id)) vus.set(id, vus.get(id)! + 1);

  while (jours.length < longueur) {
    const minimum = Math.min(...vus.values());
    // À la jonction de deux cycles, on écarte ce qui vient de tomber.
    const recents = new Set(jours.slice(-Math.floor(ids.length / 2)));
    const restants = ids.filter((id) => vus.get(id) === minimum);
    const libre = (id: string) => pris.every((p) => p[jours.length] !== id);
    const candidats = restants.filter((id) => !recents.has(id) && libre(id));
    const choix = (candidats.length ? candidats : restants).slice(0, fenetre);
    const id = choix[Math.floor(hasard() * choix.length)];
    jours.push(id);
    vus.set(id, minimum + 1);
  }
  return jours;
}
