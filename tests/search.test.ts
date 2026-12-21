import { describe, expect, it } from "vitest";
import { chercher, indexer, normaliser } from "@/lib/search";

const index = indexer([
  { id: "snk", titre: "L'Attaque des Titans", alias: ["Shingeki no Kyojin", "Attack on Titan", "SNK", "進撃の巨人"] },
  { id: "db", titre: "Dragon Ball", alias: [] },
  { id: "dbz", titre: "Dragon Ball Z", alias: ["DBZ"] },
  { id: "chat", titre: "Le Royaume des chats", alias: [] },
  { id: "bobobo", titre: "Pokémon", alias: ["Pocket Monsters"] },
]);
const ids = (q: string, exclus?: Set<string>) => chercher(index, q, exclus).map((x) => x.id);

describe("recherche tolérante", () => {
  it("ignore accents, casse et ponctuation", () => {
    expect(normaliser("  L’Élu : Shōnen!! ")).toBe("lelu shonen");
    expect(ids("pokemon")).toEqual(["bobobo"]);
    expect(ids("l attaque")).toEqual(["snk"]);
  });
  it.each(["L'Attaque des Titans", "shingeki", "attack on titan", "snk", "進撃"])("trouve SNK via « %s »", (q) =>
    expect(ids(q)[0]).toBe("snk"));
  it("ignore les espaces et place le titre exact en tête", () => expect(ids("dragonball")).toEqual(["db", "dbz"]));
  it("accepte toutes les écritures des voyelles longues", () => {
    expect(ids("shingeki no kyoujin")[0]).toBe("snk");
    expect(ids("Shingeki no Kyōjin")[0]).toBe("snk");
  });
  it("tolère une faute de frappe", () => {
    expect(ids("dargon ball")).toContain("db");
    expect(ids("shingheki")).toContain("snk");
  });
  it("exclut les propositions déjà faites", () => expect(ids("dragon", new Set(["db"]))).toEqual(["dbz"]));
  it("ne renvoie rien pour une recherche vide ou inconnue", () => {
    expect(ids("  !")).toEqual([]);
    expect(ids("zzzzzz")).toEqual([]);
  });
});
