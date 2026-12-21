import { describe, expect, it } from "vitest";
import animesJson from "@/data/animes.json";
import mangasJson from "@/data/mangas.json";
import { type Case, comparerAnimes, comparerAnnees, comparerMangas, comparerQuantites } from "@/lib/compare";
import { deduire } from "@/lib/deductions";
import type { Anime, Manga } from "@/lib/types";

const annee = (p: number, r: number): Case[] => [{ label: "Année", valeur: String(p), ...comparerAnnees(p, r) }];
const tomes = (p: number | null, r: number | null): Case[] => [
  { label: "Tomes", valeur: p === null ? "Pas de fin" : String(p), ...comparerQuantites(p, r) },
];
const genres = (valeur: string, statut: Case["statut"]): Case[] => [{ label: "Genres", valeur, statut }];
const texte = (lignes: Case[][]) => deduire(lignes)[0]?.texte;

describe("deduire", () => {
  it("est vide sans essai", () => expect(deduire([])).toEqual([]));
  it("resserre l'année des deux côtés", () => {
    expect(texte([annee(2000, 2008)])).toBe("2004 ou plus");
    expect(texte([annee(2000, 2008), annee(2020, 2008)])).toBe("entre 2004 et 2016");
    expect(texte([annee(2000, 2008), annee(2010, 2008)])).toBe("entre 2007 et 2009");
  });
  it("garde la valeur exacte", () =>
    expect(deduire([annee(2000, 2008), annee(2008, 2008)])).toEqual([{ label: "Année", texte: "2008", sur: true }]));
  it("n'oublie pas qu'une série peut être sans fin", () => {
    expect(texte([tomes(10, null)])).toBe("11 ou plus, ou sans fin");
    expect(texte([tomes(10, 40), tomes(null, 40)])).toBe("11 ou plus");
    expect(texte([tomes(100, 40), tomes(10, 40)])).toBe("entre 11 et 99");
  });
  it("compte un film pour un épisode", () =>
    expect(texte([[{ label: "Épisodes", valeur: "1 (film)", statut: "rouge", fleche: "haut" }]])).toBe("2 ou plus, ou sans fin"));
  it("élimine les valeurs fausses des cases jaunes", () => {
    expect(texte([genres("Action, Drame", "jaune")])).toBe("Action ou Drame");
    expect(texte([genres("Action, Drame", "jaune"), genres("Action", "rouge")])).toBe("avec Drame");
  });
  it("ne dit rien d'un champ seulement faux", () => expect(deduire([genres("Action", "rouge")])).toEqual([]));

  it("n'exclut jamais la vraie réponse, sur toute la base", () => {
    const verifier = <T>(base: T[], comparer: (p: T, r: T) => Case[], nombres: Record<string, (r: T) => number | null>) =>
      base.forEach((r, i) => {
        const essais = [7, 31, 58, 90, 133].map((k) => base[(i + k) % base.length]);
        for (const { label, texte: t, sur } of deduire(essais.map((p) => comparer(p, r)))) {
          if (sur || !nombres[label]) continue;
          const vrai = nombres[label](r);
          const [a, b] = (t.match(/\d+/g) ?? []).map(Number);
          const juste = vrai === null ? t.endsWith("sans fin")
            : t.startsWith("entre") ? a <= vrai && vrai <= b
            : t.includes("ou plus") ? vrai >= a
            : t.includes("ou moins") ? vrai <= a : vrai === a;
          expect(juste, `${label} : ${t}, réponse ${vrai}`).toBe(true);
        }
      });
    verifier(animesJson as Anime[], comparerAnimes, { Année: (r) => r.annee, Épisodes: (r) => r.episodes });
    verifier(mangasJson as Manga[], comparerMangas, { Année: (r) => r.annee, Tomes: (r) => r.tomes });
  });
});
