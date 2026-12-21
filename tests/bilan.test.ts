import { describe, expect, it } from "vitest";
import { type Journee, journeeFinie, modeSuivant, texteBilan } from "@/lib/bilan";
import { type EtatPartie, PARTIE_VIDE } from "@/lib/storage";

const partie = (n: number, fin: EtatPartie["fin"]): EtatPartie => ({ essais: Array.from({ length: n }, (_, i) => `x${i}`), fin });
const vide: Journee = { classique: PARTIE_VIDE, personnage: PARTIE_VIDE, emoji: PARTIE_VIDE, citation: PARTIE_VIDE, manga: PARTIE_VIDE };
const complete: Journee = {
  classique: partie(5, "gagne"), personnage: partie(1, "gagne"), emoji: partie(6, "perdu"),
  citation: partie(2, "gagne"), manga: partie(9, "perdu"),
};

describe("modeSuivant", () => {
  it("prend le mode d'après", () => expect(modeSuivant(vide, "classique")?.id).toBe("personnage"));
  it("saute les modes finis et revient au début", () =>
    expect(modeSuivant({ ...complete, classique: partie(2, null) }, "citation")?.id).toBe("classique"));
  it("ne propose rien si tout est fini", () => expect(modeSuivant(complete, "emoji")).toBeUndefined());
});

describe("texteBilan", () => {
  it("n'est complet que si les cinq modes sont finis", () => {
    expect(journeeFinie(complete)).toBe(true);
    expect(journeeFinie({ ...complete, manga: partie(9, null) })).toBe(false);
  });
  it("regroupe les cinq résultats", () =>
    expect(texteBilan(complete, 21, "https://exemple.fr/", "moyen")).toBe(
      "Kézako n° 21 · Moyen · 3/5 trouvés\n🟩 Classique · 5 essais\n🟩 Personnage · 1 essai\n🟥 Emoji · X/6\n🟩 Citation · 2/6\n🟥 Manga · abandon\nhttps://exemple.fr/"));
});
