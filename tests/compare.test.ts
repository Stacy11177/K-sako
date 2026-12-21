import { describe, expect, it } from "vitest";
import {
  comparerAnimes, comparerAnnees, comparerEnsembles, comparerMangas, comparerPersonnages, comparerQuantites,
} from "@/lib/compare";
import type { Anime, Manga, Personnage } from "@/lib/types";

const snk: Anime = {
  id: "snk", titre: "L'Attaque des Titans", alias: [], annee: 2013, studios: ["Wit Studio"],
  genres: ["Action", "Drame"], public: "Shōnen", source: "Manga", cadre: ["Post-apo", "Fantasy"],
  episodes: 25, emojis: [], heros: "Eren Jäger",
};

describe("comparerEnsembles", () => {
  it("est vert à l'identique, même dans un autre ordre", () =>
    expect(comparerEnsembles(["A", "B"], ["B", "A"])).toBe("vert"));
  it("est jaune avec un seul élément commun", () => expect(comparerEnsembles(["A", "B"], ["B"])).toBe("jaune"));
  it("est jaune si la proposition est incluse dans la réponse", () =>
    expect(comparerEnsembles(["A"], ["A", "B"])).toBe("jaune"));
  it("est rouge sans élément commun", () => expect(comparerEnsembles(["A"], ["B"])).toBe("rouge"));
});

describe("comparerAnnees", () => {
  it("est vert sans flèche si égal", () => expect(comparerAnnees(2013, 2013)).toEqual({ statut: "vert" }));
  it("est jaune à 3 ans d'écart, dans les deux sens", () => {
    expect(comparerAnnees(2010, 2013)).toEqual({ statut: "jaune", fleche: "haut" });
    expect(comparerAnnees(2016, 2013)).toEqual({ statut: "jaune", fleche: "bas" });
  });
  it("est rouge à 4 ans d'écart", () =>
    expect(comparerAnnees(2009, 2013)).toEqual({ statut: "rouge", fleche: "haut" }));
});

describe("comparerQuantites", () => {
  it("est jaune jusqu'à 20 % de la réponse incluse", () => {
    expect(comparerQuantites(12, 10)).toEqual({ statut: "jaune", fleche: "bas" });
    expect(comparerQuantites(80, 100)).toEqual({ statut: "jaune", fleche: "haut" });
  });
  it("est rouge au-delà de 20 %", () => {
    expect(comparerQuantites(13, 10)).toEqual({ statut: "rouge", fleche: "bas" });
    expect(comparerQuantites(79, 100)).toEqual({ statut: "rouge", fleche: "haut" });
  });
  it("traite une série en cours comme la plus longue", () => {
    expect(comparerQuantites(null, null)).toEqual({ statut: "vert" });
    expect(comparerQuantites(500, null)).toEqual({ statut: "rouge", fleche: "haut" });
    expect(comparerQuantites(null, 12)).toEqual({ statut: "rouge", fleche: "bas" });
  });
});

describe("comparaisons complètes", () => {
  it("met toutes les cases au vert pour la bonne réponse", () =>
    expect(comparerAnimes(snk, snk).every((c) => c.statut === "vert" && !c.fleche)).toBe(true));

  it("compare les 7 critères d'un anime et affiche la proposition", () => {
    const autre: Anime = {
      ...snk, id: "x", annee: 2015, studios: ["Wit Studio", "MAPPA"], genres: ["Comédie"], public: "Seinen",
      cadre: ["Fantasy"], episodes: 12,
    };
    const cases = comparerAnimes(autre, snk);
    expect(cases.map((c) => [c.label, c.statut, c.fleche])).toEqual([
      ["Année", "jaune", "bas"], ["Épisodes", "rouge", "haut"], ["Studio", "jaune", undefined],
      ["Genres", "rouge", undefined], ["Public", "rouge", undefined], ["Source", "vert", undefined],
      ["Cadre", "jaune", undefined],
    ]);
    expect(cases[0].valeur).toBe("2015");
  });

  it("compare un personnage", () => {
    const a: Personnage = {
      id: "a", nom: "A", alias: [], genre: "Homme", cheveux: ["Blond"], role: "Protagoniste", anime: "naruto",
      animeTitre: "Naruto", affiliation: ["Konoha", "Équipe 7"], annee: 1999,
    };
    const b = { ...a, id: "b", cheveux: ["Noir"], role: "Rival", affiliation: ["Konoha"], annee: 2000 };
    expect(comparerPersonnages(b, a).map((c) => c.statut)).toEqual([
      "vert", "rouge", "rouge", "vert", "jaune", "jaune",
    ]);
  });

  it("compare un manga", () => {
    const a: Manga = {
      id: "a", titre: "A", alias: [], auteurs: ["X"], magazine: "Weekly Shōnen Jump", annee: 1997, tomes: null,
      statut: "En cours",
    };
    const b: Manga = { ...a, id: "b", auteurs: ["Y"], annee: 1999, tomes: 72, statut: "Terminé" };
    expect(comparerMangas(b, a).map((c) => c.statut)).toEqual(["rouge", "vert", "jaune", "rouge", "rouge"]);
  });
});
