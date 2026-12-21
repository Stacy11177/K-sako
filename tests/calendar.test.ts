import { describe, expect, it } from "vitest";
import {
  dateDuNumero, dateParis, genererJours, numeroDuJour, prochainMinuitParis, reponseDuJour,
} from "@/lib/calendar";
import type { Calendrier } from "@/lib/types";

const t = (iso: string) => Date.parse(iso);
const ids = (n: number) => Array.from({ length: n }, (_, i) => `a${i}`);

describe("jour à Paris", () => {
  it("change à minuit heure de Paris, en hiver comme en été", () => {
    expect(dateParis(t("2026-12-21T22:59:59Z"))).toBe("2026-12-21");
    expect(dateParis(t("2026-12-21T23:00:00Z"))).toBe("2026-12-22");
    expect(dateParis(t("2027-07-01T21:59:59Z"))).toBe("2027-07-01");
    expect(dateParis(t("2027-07-01T22:00:00Z"))).toBe("2027-07-02");
  });
  it("numérote les jours, y compris autour des changements d'heure", () => {
    expect(numeroDuJour("2026-12-01", "2026-12-01")).toBe(1);
    expect(numeroDuJour("2027-03-27", "2027-03-29")).toBe(3);
    expect(dateDuNumero("2026-12-01", 32)).toBe("2027-01-01");
  });
  it("calcule le prochain minuit, même les jours de 23 h et de 25 h", () => {
    const minuit = (iso: string) => new Date(prochainMinuitParis(t(iso))).toISOString();
    expect(minuit("2026-12-21T12:00:00Z")).toBe("2026-12-21T23:00:00.000Z");
    // Passage à l'heure d'été le 28 mars 2027.
    expect(minuit("2027-03-27T23:00:00Z")).toBe("2027-03-28T22:00:00.000Z");
    // Retour à l'heure d'hiver le 31 octobre 2027.
    expect(minuit("2027-10-30T22:00:00Z")).toBe("2027-10-31T23:00:00.000Z");
  });
});

describe("genererJours", () => {
  it("ne répète rien sur 365 jours si la base suffit", () =>
    expect(new Set(genererJours(ids(500), 365, 1)).size).toBe(365));
  it("est déterministe pour une graine donnée", () => {
    expect(genererJours(ids(50), 50, 7)).toEqual(genererJours(ids(50), 50, 7));
    expect(genererJours(ids(50), 50, 7)).not.toEqual(genererJours(ids(50), 50, 8));
  });
  it("commence par les plus populaires", () => {
    const rangs = genererJours(ids(500), 30, 3).map((id) => Number(id.slice(1)));
    expect(Math.max(...rangs)).toBeLessThan(30 + 25);
  });
  it("épuise toute la base avant de répéter", () => {
    const jours = genererJours(ids(40), 100, 5);
    expect(new Set(jours.slice(0, 40)).size).toBe(40);
    expect(new Set(jours.slice(40, 80)).size).toBe(40);
    for (let i = 1; i < jours.length; i++) expect(jours.slice(Math.max(0, i - 10), i)).not.toContain(jours[i]);
  });
  it("conserve les jours passés quand la base change", () => {
    const avant = genererJours(ids(60), 60, 5);
    const passe = avant.slice(0, 20);
    const apres = genererJours([...ids(60), "nouveau"], 61, 5, passe);
    expect(apres.slice(0, 20)).toEqual(passe);
    expect(new Set(apres).size).toBe(61);
  });
});

describe("reponseDuJour", () => {
  const cal = { debut: "2026-12-01", modes: { classique: ["a", "b", "c"] } } as unknown as Calendrier;
  it("lit le bon jour et boucle au-delà du calendrier", () => {
    expect([1, 3, 4].map((n) => reponseDuJour(cal, "classique", n))).toEqual(["a", "c", "a"]);
  });
});
