import { describe, expect, it } from "vitest";
import {
  deduireCadre, deduirePublic, type MediaAniList, traduireGenres, traduireStudios, trouverMedia, nomMagazine } from "../scripts/anilist";

const media = (m: Partial<MediaAniList>): MediaAniList => ({
  id: 1, title: { romaji: "Shingeki no Kyojin", english: "Attack on Titan", native: "進撃の巨人" }, synonyms: ["SnK"],
  startDate: { year: 2013 }, status: "FINISHED", popularity: 1, genres: ["Action"], coverImage: null, ...m,
});

describe("correspondance AniList", () => {
  it("retrouve une œuvre par alias et par année", () => {
    const suite = media({ id: 2, startDate: { year: 2017 } });
    expect(trouverMedia([suite, media({})], ["L'Attaque des Titans", "shingeki no kyojin"], 2013)?.id).toBe(1);
    expect(trouverMedia([suite], ["Shingeki no Kyojin"], 2013)).toBeUndefined();
  });
  it("préfère un titre principal à un synonyme", () => {
    const parSynonyme = media({ id: 3, title: { romaji: "Autre", english: null, native: null }, synonyms: ["Attack on Titan"] });
    expect(trouverMedia([parSynonyme, media({})], ["Attack on Titan"], 2013)?.id).toBe(1);
  });
  it("traduit genres et studios, sans inventer de genre", () => {
    expect(traduireGenres(["Sci-Fi", "Slice of Life", "Inconnu"])).toEqual(["Science-fiction", "Tranche de vie"]);
    expect(traduireStudios(["MADHOUSE", "Madhouse", "Studio X"])).toEqual(["Madhouse", "Studio X"]);
  });
  it("déduit public et cadre des étiquettes", () => {
    const m = media({ genres: ["Fantasy"], tags: [{ name: "Shounen", rank: 80 }, { name: "Isekai", rank: 95 }] });
    expect(deduirePublic(m)).toBe("Shōnen");
    expect(deduireCadre(m)).toEqual(["Isekai"]);
    expect(deduirePublic(media({ tags: [] }))).toBe("Non classé");
    expect(deduireCadre(media({}))).toEqual(["Monde moderne"]);
  });
});

describe("nomMagazine", () => {
  it("réunit les graphies d'un même magazine", () => {
    for (const n of ["Shounen Jump (Weekly)", "Shuukan Shounen Jump", "Weekly Shounen Jump", "Weekly Shonen Jump"])
      expect(nomMagazine(n)).toBe("Weekly Shōnen Jump");
  });
  it("ne confond pas les magazines proches", () => {
    expect(nomMagazine("Shounen Jump+")).toBe("Shōnen Jump+");
    expect(nomMagazine("Shounen Jump (Monthly)")).toBe("Monthly Shōnen Jump");
    expect(nomMagazine("Shounen Rival")).toBe("Shōnen Rival");
  });
});
