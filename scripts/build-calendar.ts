// Pré-génère le calendrier : au moins 365 jours d'avance pour chaque mode.
// Les jours passés, le jour même et le lendemain ne sont jamais modifiés.
import { writeFileSync } from "node:fs";
import { dateParis, genererJours, numeroDuJour } from "../src/lib/calendar.ts";
import { reserve } from "../src/lib/niveaux.ts";
import type { Anime, Calendrier, Citation, Manga, ModeId, Niveau, Personnage } from "../src/lib/types.ts";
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
const facile = {} as Calendrier["modes"];
const difficile = {} as Calendrier["modes"];
const faciles = lire<Record<ModeId, string[]>>("src/data/faciles.json");

for (const [i, mode] of (Object.keys(ids) as ModeId[]).entries()) {
  const passe = ancien?.modes[mode].slice(0, aujourdhui + 1) ?? [];
  const disparus = passe.filter((id) => !ids[mode].includes(id));
  if (disparus.length) throw new Error(`${mode} : déjà joués mais absents de la base : ${disparus.join(", ")}`);
  const choix = (niveau: Niveau) => reserve(mode, niveau, ids[mode].map((id) => ({ id })), faciles[mode]).map((x) => x.id);
  modes[mode] = genererJours(choix("moyen"), aujourdhui + HORIZON, 1000 * (i + 1), passe, ids[mode].length);
  // Jamais la même réponse à deux niveaux le même jour.
  facile[mode] = genererJours(choix("facile"), aujourdhui + HORIZON, 1000 * (i + 1) + 1, ancien?.facile?.[mode].slice(0, aujourdhui + 1), ids[mode].length, [modes[mode]]);
  difficile[mode] = genererJours(choix("difficile"), aujourdhui + HORIZON, 1000 * (i + 1) + 2, ancien?.difficile?.[mode].slice(0, aujourdhui + 1), ids[mode].length, [modes[mode], facile[mode]]);
  console.log(`  facile ${choix("facile").length}, difficile ${choix("difficile").length} réponses`);
  const n = choix("moyen").length;
  console.log(`${mode} : ${modes[mode].length} jours, ${n} réponses${n < HORIZON ? ` → première répétition après ${n} jours` : ", aucune répétition sur 365 jours"}`);
}

const bloc = (x: Calendrier["modes"]) => `{\n${Object.entries(x).map(([m, j]) => `    "${m}": ${JSON.stringify(j)}`).join(",\n")}\n  }`;
writeFileSync(chemin(FICHIER), `{\n  "debut": "${debut}",\n  "modes": ${bloc(modes)},\n  "facile": ${bloc(facile)},\n  "difficile": ${bloc(difficile)}\n}\n`);
