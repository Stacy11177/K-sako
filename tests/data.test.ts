import { describe, expect, it } from "vitest";
import animes from "@/data/animes.json";
import faciles from "@/data/faciles.json";
import calendrier from "@/data/calendrier.json";
import citations from "@/data/citations.json";
import mangas from "@/data/mangas.json";
import personnages from "@/data/personnages.json";
import { chercher, indexer } from "@/lib/search";

const bases = {
  classique: animes, personnage: personnages, emoji: animes.filter((a) => a.emojis.length === 4),
  citation: citations, manga: mangas,
};

describe.each(Object.entries(calendrier.modes))("calendrier publié : %s", (mode, jours) => {
  const ids = new Set<string>(bases[mode as keyof typeof bases].map((x) => x.id));
  it("couvre au moins 365 jours avec des réponses existantes", () => {
    expect(jours.length).toBeGreaterThanOrEqual(365);
    expect(jours.filter((id) => !ids.has(id))).toEqual([]);
  });
  it("ne répète aucune réponse avant d'avoir épuisé la base", () => {
    const n = Math.min(ids.size, 365);
    expect(new Set(jours.slice(0, n)).size).toBe(n);
  });
});

describe("niveaux", () => {
  it.each(["classique", "personnage", "emoji", "citation", "manga"] as const)("%s : réponses valides et différentes chaque jour", (mode) => {
    const ids = new Set<string>(bases[mode].map((x) => x.id));
    const { modes: { [mode]: moyen }, facile: { [mode]: facile }, difficile: { [mode]: difficile } } = calendrier;
    expect(facile.every((id) => (faciles[mode] as string[]).includes(id) && ids.has(id))).toBe(true);
    expect(difficile.every((id) => !(faciles[mode] as string[]).includes(id) && ids.has(id))).toBe(true);
    expect(moyen.filter((id, i) => id === facile[i] || id === difficile[i])).toEqual([]);
  });
});

describe("base", () => {
  it("contient au moins 150 animés", () => expect(animes.length).toBeGreaterThanOrEqual(150));
  it.each([["L'Attaque des Titans", "snk"], ["Shingeki no Kyojin", "snk"], ["attack on titan", "snk"], ["SNK", "snk"],
    ["les chevaliers du zodiaque", "saint-seiya"], ["nicky larson", "city-hunter"], ["CDZ", "saint-seiya"], ["MHA", "my-hero-academia"]])(
    "retrouve « %s »", (q, id) => expect(chercher(indexer(animes), q)[0].id).toBe(id));
  it("place chaque titre exact en première position", () => {
    const index = indexer(animes);
    const rates = animes.filter((a) => chercher(index, a.titre)[0]?.titre !== a.titre).map((a) => a.titre);
    expect(rates).toEqual([]);
  });
});
