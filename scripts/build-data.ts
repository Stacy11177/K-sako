// Fusionne les sources écrites à la main (data/) et le cache AniList s'il existe,
// vérifie la cohérence, puis écrit les fichiers utilisés par le site (src/data/).
import {
  aliasDepuis, deduireCadre, deduirePublic, type MediaAniList, nomMagazine, type PersonnageAniList,
  traduireGenres, traduireSource, traduireStatut, traduireStudios, trouverMedia,
} from "./anilist.ts";
import { writeFileSync } from "node:fs";
import { chemin, ecrireListe, lire, lireSiPresent } from "./fichiers.ts";
import { compacter } from "../src/lib/search.ts";
import type { Anime, Citation, Manga, Personnage } from "../src/lib/types.ts";

const MAX_ANIMES = 1150;
const MAX_FILMS = 140;
const MAX_MANGAS = 1000;
/** Les titres officiels viennent en premier ; au-delà, ce sont surtout des langues peu utiles ici. */
const MAX_ALIAS = 8;
type Titres = Record<string, { fr: string; alias: string[] }>;
const titres = lire<{ animes: Titres; mangas: Titres }>("data/titres-fr.json");
const cache = {
  animes: lireSiPresent<MediaAniList[]>("data/anilist-cache/animes.json", []),
  films: lireSiPresent<MediaAniList[]>("data/anilist-cache/films.json", []),
  magazines: lireSiPresent<{ idAniList?: number; idMal?: number; magazine: string }[]>("data/anilist-cache/magazines.json", []),
  mangas: lireSiPresent<MediaAniList[]>("data/anilist-cache/mangas.json", []),
  personnages: lireSiPresent<PersonnageAniList[]>("data/anilist-cache/personnages.json", []),
};
/** Titre français, emojis et corrections pour les animés venus d'AniList. */
const complements = lire<Record<string, { titre: string } & Partial<SourceAnime>>>("data/sources/complements.json");
const exclus = new Set(lire<{ animes: number[] }>("data/exclusions.json").animes);
const inclusions = lire<{ animes: number[]; films: number[]; mangas: Record<number, string>; recherches: { titre: string; annee: number; fr?: string; studios?: string[] }[] }>("data/inclusions.json");
const inclus = new Set([...inclusions.animes, ...inclusions.films]);
const titreCherche = new Map<number, string>();
/** Studio ajouté à la main quand AniList ne le connaît pas. */
const studioCherche = new Map<number, string[]>();
for (const r of inclusions.recherches) {
  const m = trouverMedia(cache.animes, [r.titre], r.annee);
  if (!m) console.log(`Recherche sans résultat : ${r.titre} (${r.annee})`);
  else {
    inclus.add(m.id);
    if (r.fr) titreCherche.set(m.id, r.fr);
    if (r.studios) studioCherche.set(m.id, r.studios);
  }
}
const erreurs: string[] = [];
const exiger = (ok: unknown, message: string) => { if (!ok) erreurs.push(message); };

/** Supprime les alias en double (à la casse, aux accents et à la ponctuation près). */
function aliasUniques(titre: string, alias: string[]): string[] {
  const vus = new Set([compacter(titre)]);
  return alias.filter((a) => {
    const c = compacter(a);
    if (!c || vus.has(c)) return false;
    vus.add(c);
    return true;
  });
}

// --- Animés -----------------------------------------------------------------
type SourceAnime = Omit<Anime, "titre" | "alias">;
const utilises = new Set<number>();
const popularite = new Map<string, number>();

const animes: Anime[] = lire<SourceAnime[]>("data/sources/animes.json").map((a) => {
  const t = titres.animes[a.id];
  if (!t) throw new Error(`titres-fr.json : titre manquant pour l'anime « ${a.id} »`);
  const m = trouverMedia(cache.animes, [t.fr, ...t.alias], a.annee);
  if (!m) return { ...a, titre: t.fr, alias: aliasUniques(t.fr, t.alias) };
  utilises.add(m.id);
  popularite.set(a.id, m.popularity);
  const genres = traduireGenres(m.genres);
  const studios = traduireStudios(m.studios?.nodes.map((s) => s.name) ?? []);
  return {
    ...a,
    titre: t.fr,
    alias: aliasUniques(t.fr, [...t.alias, ...aliasDepuis(m)]),
    annee: m.startDate.year ?? a.annee,
    genres: genres.length ? genres : a.genres,
    studios: studios.length ? studios : a.studios,
    episodes: m.status === "RELEASING" ? null : (m.episodes ?? a.episodes),
    ...(m.coverImage?.medium && { jaquette: m.coverImage.medium }),
  };
});

const titresPris = new Set(animes.flatMap((a) => [a.titre, ...a.alias].map(compacter)));
let films = 0;
/** Les œuvres choisies d'abord : la limite ne doit pas les évincer. */
const prioritaires = (liste: MediaAniList[]) => [...liste.filter((m) => inclus.has(m.id)), ...liste.filter((m) => !inclus.has(m.id))];
for (const m of [...prioritaires(cache.animes), ...prioritaires(cache.films)]) {
  const film = m.format === "MOVIE";
  if (film ? films >= MAX_FILMS : animes.length >= MAX_ANIMES) continue;
  const studios = studioCherche.get(m.id) ?? traduireStudios(m.studios?.nodes.map((s) => s.name) ?? []);
  const genres = traduireGenres(m.genres);
  const source = traduireSource(m.source);
  const titre = complements[`al-${m.id}`]?.titre ?? titreCherche.get(m.id) ?? m.title.english ?? m.title.romaji;
  const fini = m.status === "FINISHED" && m.episodes;
  const voulu = inclus.has(m.id);
  if ((m.suite && !voulu) || utilises.has(m.id) || !m.startDate.year || !titre || !source || !studios.length || !genres.length) continue;
  // Site tout public ; et pas de seconde adaptation portant le même titre.
  if (exclus.has(m.id) || (m.genres.includes("Ecchi") && !voulu) || titresPris.has(compacter(titre))) continue;
  if (!fini && m.status !== "RELEASING") continue;
  const id = `al-${m.id}`;
  const { titre: _, ...corrections } = complements[id] ?? {};
  popularite.set(id, m.popularity);
  titresPris.add(compacter(titre));
  if (film) films++;
  animes.push({
    id, titre, alias: aliasUniques(titre, aliasDepuis(m)).slice(0, MAX_ALIAS),
    annee: m.startDate.year, studios, genres, public: deduirePublic(m), source, cadre: deduireCadre(m),
    episodes: film ? 1 : fini ? m.episodes! : null, ...(film && { film }), emojis: [], heros: m.heros ?? "",
    ...corrections,
    ...(m.coverImage?.medium && !m.genres.includes("Ecchi") && { jaquette: m.coverImage.medium }),
  });
}
// Du plus au moins populaire ; sans cache, l'ordre du fichier source fait foi.
if (popularite.size) animes.sort((a, b) => (popularite.get(b.id) ?? 0) - (popularite.get(a.id) ?? 0));

// --- Mangas -----------------------------------------------------------------
type SourceManga = Omit<Manga, "titre" | "alias"> & { aVerifier?: string };
const mangasUtilises = new Set<number>();
const populariteMangas = new Map<string, number>();
const nonVerifies: string[] = [];
const mangas: Manga[] = lire<SourceManga[]>("data/sources/mangas.json").flatMap(({ aVerifier, ...s }) => {
  const t = titres.mangas[s.id] ?? titres.animes[s.id];
  if (!t) throw new Error(`titres-fr.json : titre manquant pour le manga « ${s.id} »`);
  const m = trouverMedia(cache.mangas, [t.fr, ...t.alias], s.annee);
  // AniList note « en cours » des séries interrompues depuis des années : notre « En pause » prime.
  const enPause = s.statut === "En pause" && m?.status === "RELEASING";
  const statut = (!enPause && m && traduireStatut(m.status)) || s.statut;
  const tomes = statut === "Terminé" ? (m?.volumes ?? s.tomes) : null;
  if (statut === "Terminé" && tomes === null) {
    nonVerifies.push(`${t.fr} (${aVerifier ?? "tomes"})`);
    return [];
  }
  if (m) {
    populariteMangas.set(s.id, m.popularity);
    mangasUtilises.add(m.id);
  }
  return [{
    ...s, titre: t.fr, alias: aliasUniques(t.fr, [...t.alias, ...(m ? aliasDepuis(m) : [])]), statut, tomes,
    ...(m?.coverImage?.medium && { jaquette: m.coverImage.medium }),
  }];
});

// Le reste vient d'AniList, à condition que Kitsu connaisse le magazine.
const parAniList = new Map(cache.magazines.map((x) => [x.idAniList, x.magazine]));
const parMal = new Map(cache.magazines.map((x) => [x.idMal, x.magazine]));
const mangasPris = new Set(mangas.flatMap((m) => [m.titre, ...m.alias].map(compacter)));
// Même orthographe que les fiches écrites à la main : « Eiichirou Oda » → « Eiichirō Oda ».
const auteursConnus = new Map(mangas.flatMap((m) => m.auteurs).map((a) => [compacter(a), a]));
// Titre français de l'anime du même nom, s'il existe.
const titreAnime = new Map(animes.filter((a) => !a.film).flatMap((a) => [a.titre, ...a.alias].map((x) => [compacter(x), a.titre] as const)));
for (const m of cache.mangas) {
  if (mangas.length >= MAX_MANGAS) break;
  const magazine = parAniList.get(m.id) ?? (m.idMal ? parMal.get(m.idMal) : undefined)
    ?? inclusions.mangas[m.id] ?? (["KR", "CN", "TW"].includes(m.countryOfOrigin ?? "") ? "Webtoon en ligne" : undefined);
  const statut = traduireStatut(m.status);
  const auteurs = [...new Set((m.auteurs ?? []).map((a) => auteursConnus.get(compacter(a)) ?? a))].slice(0, 3);
  const romaji = m.title.romaji ?? "";
  const titre = titres.mangas[`al-${m.id}`]?.fr ?? titreAnime.get(compacter(romaji)) ?? m.title.english ?? romaji;
  if (mangasUtilises.has(m.id) || !magazine || !statut || !auteurs.length || !m.startDate.year || !titre) continue;
  if (statut === "Terminé" && !m.volumes) continue;
  if ((m.genres.includes("Ecchi") && !(m.id in inclusions.mangas)) || /colou?red|full color|anthology/i.test(titre + romaji)) continue;
  if (mangasPris.has(compacter(titre)) || mangasPris.has(compacter(romaji))) continue;
  const id = `al-${m.id}`;
  mangasPris.add(compacter(titre)).add(compacter(romaji));
  populariteMangas.set(id, m.popularity);
  mangas.push({
    id, titre, alias: aliasUniques(titre, aliasDepuis(m)).slice(0, MAX_ALIAS), auteurs, magazine: nomMagazine(magazine), annee: m.startDate.year,
    tomes: statut === "Terminé" ? m.volumes! : null, statut,
    ...(m.coverImage?.medium && !m.genres.includes("Ecchi") && { jaquette: m.coverImage.medium }),
  });
}

if (populariteMangas.size) mangas.sort((a, b) => (populariteMangas.get(b.id) ?? 0) - (populariteMangas.get(a.id) ?? 0));

// --- Personnages et citations -------------------------------------------------
const parId = new Map(animes.map((a) => [a.id, a]));
const personnages: Personnage[] = lire<Omit<Personnage, "animeTitre">[]>("data/sources/personnages.json").map((p) => {
  exiger(parId.has(p.anime), `Personnage « ${p.nom} » : anime inconnu « ${p.anime} »`);
  return { ...p, animeTitre: parId.get(p.anime)?.titre ?? "" };
});
// Ordre de popularité d'AniList (favoris). AniList écrit « Tooru Honda » ou « Luffy Monkey » :
// l'ordre des mots, les voyelles longues et les particules sont donc ignorés.
const cleNom = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/ou|oo/g, "o").replace(/uu/g, "u").replace(/ii/g, "i")
  .split(/[^a-z0-9]+/).filter((m) => m && m !== "d" && m !== "von").sort().join(" ");
const favoris = new Map(cache.personnages.map((p) => [cleNom(p.nom), p.favoris]));
const aime = (p: Personnage) => Math.max(0, ...[p.nom, ...p.alias].map((n) => favoris.get(cleNom(n)) ?? 0));
if (favoris.size) {
  const notes = new Map(personnages.map((p) => [p.id, aime(p)]));
  // Ceux qu'AniList ne classe pas (souvent des classiques connus en France) vont au milieu.
  const connues = [...notes.values()].filter(Boolean).sort((a, b) => a - b);
  const milieu = connues[Math.floor(connues.length / 2)] ?? 0;
  const note = (p: Personnage) => notes.get(p.id) || milieu;
  personnages.sort((a, b) => note(b) - note(a));
}
const citations = lire<Citation[]>("data/sources/citations.json");

// --- Vérifications --------------------------------------------------------------
const uniques = (nom: string, liste: { id: string }[]) =>
  exiger(new Set(liste.map((x) => x.id)).size === liste.length,
    `${nom} : identifiants en double (${liste.map((x) => x.id).filter((x, i, l) => l.indexOf(x) !== i)})`);
uniques("Animés", animes); uniques("Mangas", mangas); uniques("Personnages", personnages); uniques("Citations", citations);

const emojisVus = new Map<string, string>();
for (const a of animes) {
  exiger(a.annee > 1950 && a.studios.length && a.genres.length && a.cadre.length, `Anime incomplet : ${a.id}`);
  exiger(a.emojis.length === 0 || a.emojis.length === 4, `${a.id} : il faut 4 emojis (ou aucun)`);
  const cle = a.emojis.join();
  if (cle) exiger(!emojisVus.has(cle), `Emojis identiques : ${a.id} et ${emojisVus.get(cle)}`);
  emojisVus.set(cle, a.id);
}
for (const p of personnages)
  exiger(p.cheveux.length && p.affiliation.length && p.role && p.annee, `Personnage incomplet : ${p.nom}`);
for (const c of citations) {
  exiger(parId.has(c.anime), `Citation : anime inconnu « ${c.anime} »`);
  exiger(c.texte.length <= 160 && c.personnage, `Citation trop longue ou sans personnage : ${c.id}`);
}
for (const m of mangas) exiger(m.auteurs.length && m.magazine, `Manga incomplet : ${m.titre}`);
const connus = new Set<string>();
for (const t of lire<{ titres: string[] }>("data/faciles.json").titres) {
  const a = animes.find((x) => compacter(x.titre) === compacter(t));
  exiger(a, `faciles.json : titre inconnu « ${t} »`);
  if (a) connus.add(a.id);
}
const titresConnus = new Set(animes.filter((a) => connus.has(a.id) && !a.film).map((a) => compacter(a.titre)));
const ids = (l: { id: string }[]) => l.map((x) => x.id);
const faciles = {
  classique: ids(animes.filter((a) => connus.has(a.id))),
  // Les héros surtout : un second rôle connu des fans n'est pas « facile ».
  personnage: ids(personnages.filter((p, i) => connus.has(p.anime) && (p.role === "Protagoniste" || i < 60))),
  emoji: ids(animes.filter((a) => connus.has(a.id) && a.emojis.length === 4)),
  citation: ids(citations.filter((c) => connus.has(c.anime))),
  manga: ids(mangas.filter((m) => connus.has(m.id) || titresConnus.has(compacter(m.titre)))),
};
if (erreurs.length) {
  console.error(`${erreurs.length} erreur(s) :\n- ${erreurs.join("\n- ")}`);
  process.exit(1);
}

ecrireListe("src/data/animes.json", animes);
ecrireListe("src/data/personnages.json", personnages);
ecrireListe("src/data/mangas.json", mangas);
ecrireListe("src/data/citations.json", citations);
writeFileSync(chemin("src/data/faciles.json"), `${JSON.stringify(faciles, null, 1)}\n`);

// AniList ne fournit ni couleur de cheveux, ni affiliation, ni magazine : on liste
// ce qui reste à compléter à la main plutôt que d'inventer des valeurs.
if (cache.personnages.length || cache.mangas.length) {
  const connus = new Set(personnages.flatMap((p) => [p.nom, ...p.alias].map(cleNom)));
  const connusMangas = new Set(mangas.flatMap((m) => [m.titre, ...m.alias].map(compacter)));
  ecrireListe("data/a-completer.json", [
    ...cache.personnages.filter((p) => !connus.has(cleNom(p.nom)))
      .map((p) => ({ type: "personnage", ...p, manque: ["cheveux", "role", "affiliation"] })),
    ...cache.mangas.filter((m) => !m.suite && m.popularity > 5000 && !aliasDepuis(m).some((t) => connusMangas.has(compacter(t))))
      .map((m) => ({ type: "manga", id: m.id, titre: m.title.english ?? m.title.romaji, auteurs: m.auteurs, annee: m.startDate.year, tomes: m.volumes, statut: m.status, manque: ["magazine"] })),
  ]);
}

console.log(`${animes.length} animés (${animes.filter((a) => a.emojis.length).length} avec emojis, ${animes.filter((a) => a.jaquette).length} avec jaquette), ${personnages.length} personnages, ${mangas.length} mangas, ${citations.length} citations.`);
if (nonVerifies.length) console.log(`Mangas écartés, nombre de tomes à vérifier : ${nonVerifies.join(", ")}`);
