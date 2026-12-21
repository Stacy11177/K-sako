// Pré-génère le calendrier : au moins 365 jours d'avance pour chaque mode.
// Les jours passés, le jour même et le lendemain ne sont jamais modifiés.
import { writeFileSync } from "node:fs";
import { dateParis, genererJours, numeroDuJour } from "../src/lib/calendar.ts";
import type { Anime, Calendrier, Citation, Manga, ModeId, Personnage } from "../src/lib/types.ts";
import { chemin, lire, lireSiPresent } from "./fichiers.ts";

const DEBUT = "2026-12-01";
const HORIZON = 365;
const FICHIER = "src/data/calendrier.json";

const animes = lire<Anime[]>("src/data/animes.json");
const ids: Record<ModeId, string[]> = {
  classique: animes.map((a) => a.id),
  personnage: lire<Personnage[]>("src/data/personnages.json").map((p) => p.id),
  emoji: animes.filter((a) => a.emojis.length === 4).map((a) => a.id),
  citation: lire<Citation[]>("src/data/citations.json").map((c) => c.id),
  manga: lire<Manga[]>("src/data/mangas.json").map((m) => m.id),
};

const refaire = process.argv.includes("--tout-refaire");
const ancien = refaire ? null : lireSiPresent<Calendrier | null>(FICHIER, null);
const debut = ancien?.debut ?? DEBUT;
const aujourdhui = Math.max(0, numeroDuJour(debut, dateParis()));
const modes = {} as Calendrier["modes"];

for (const [i, mode] of (Object.keys(ids) as ModeId[]).entries()) {
  const passe = ancien?.modes[mode].slice(0, aujourdhui + 1) ?? [];
  const disparus = passe.filter((id) => !ids[mode].includes(id));
  if (disparus.length) throw new Error(`${mode} : déjà joués mais absents de la base : ${disparus.join(", ")}`);
  modes[mode] = genererJours(ids[mode], aujourdhui + HORIZON, 1000 * (i + 1), passe);
  const n = ids[mode].length;
  console.log(`${mode} : ${modes[mode].length} jours, ${n} réponses${n < HORIZON ? ` → première répétition après ${n} jours` : ", aucune répétition sur 365 jours"}`);
}

writeFileSync(
  chemin(FICHIER),
  `{\n  "debut": "${debut}",\n  "modes": {\n${Object.entries(modes).map(([m, j]) => `    "${m}": ${JSON.stringify(j)}`).join(",\n")}\n  }\n}\n`,
);
