import { describe, expect, it } from "vitest";
import { texteResultat } from "@/lib/share";
import { ajouterResultat, serieActuelle, STATS_VIDES } from "@/lib/stats";

describe("statistiques", () => {
  it("prolonge la série sur des jours consécutifs", () => {
    let s = ajouterResultat(STATS_VIDES, 5, true, 3);
    s = ajouterResultat(s, 6, true, 12);
    expect(s).toMatchObject({ jouees: 2, gagnees: 2, serie: 2, meilleureSerie: 2 });
    expect(s.repartition).toEqual([0, 0, 1, 0, 0, 0, 0, 1]);
  });
  it("repart à 1 après un jour manqué et à 0 après une défaite", () => {
    const s = ajouterResultat(ajouterResultat(STATS_VIDES, 1, true, 1), 2, true, 1);
    expect(ajouterResultat(s, 4, true, 1)).toMatchObject({ serie: 1, meilleureSerie: 2 });
    expect(ajouterResultat(s, 3, false, 6)).toMatchObject({ serie: 0, gagnees: 2, jouees: 3 });
  });
  it("ne compte jamais deux fois le même jour", () => {
    const s = ajouterResultat(STATS_VIDES, 5, true, 3);
    expect(ajouterResultat(s, 5, true, 3)).toBe(s);
  });
  it("affiche la série tant que le jour en cours peut encore être joué", () => {
    const s = ajouterResultat(STATS_VIDES, 5, true, 3);
    expect([5, 6, 7].map((n) => serieActuelle(s, n))).toEqual([1, 1, 0]);
  });
});

describe("texte à partager", () => {
  const url = "https://exemple.fr";
  it("dessine une ligne par essai", () =>
    expect(
      texteResultat({ nomMode: "Classique", nomNiveau: "Facile", numero: 21, gagne: true, essais: 2, grille: [["rouge", "jaune"], ["vert", "vert"]], url }),
    ).toBe("Kézako Classique n° 21 · Facile · 2 essais\n🟥🟨\n🟩🟩\nhttps://exemple.fr"));
  it("tient sur une ligne pour les modes à case unique", () =>
    expect(
      texteResultat({ nomMode: "Emoji", nomNiveau: "Moyen", numero: 3, gagne: false, essais: 2, maxEssais: 6, grille: [["rouge"], ["rouge"]], url }),
    ).toBe("Kézako Emoji n° 3 · Moyen · X/6\n🟥🟥\nhttps://exemple.fr"));
  it("raccourcit les longues parties", () => {
    const t = texteResultat({ nomMode: "Manga", nomNiveau: "Moyen", gagne: true, essais: 14, grille: Array.from({ length: 14 }, () => ["rouge", "vert"] as const).map((l) => [...l]), url });
    expect(t.split("\n")).toHaveLength(13);
    expect(t).toContain("… 4 essais avant");
  });
});
