// Correspondance entre AniList et le vocabulaire du jeu. Fonctions pures, testées.
import { compacter } from "../src/lib/search.ts";

export type MediaAniList = {
  id: number;
  title: { romaji: string | null; english: string | null; native: string | null };
  synonyms: string[];
  startDate: { year: number | null };
  status: string;
  popularity: number;
  genres: string[];
  coverImage: { medium: string | null } | null;
  // Animés
  episodes?: number | null;
  source?: string | null;
  studios?: { nodes: { name: string }[] };
  tags?: { name: string; rank: number }[];
  suite?: boolean;
  heros?: string | null;
  // Mangas
  volumes?: number | null;
  auteurs?: string[];
};

export type PersonnageAniList = {
  id: number;
  nom: string;
  genre: string | null;
  favoris: number;
  oeuvre: string | null;
  annee: number | null;
};

const GENRES: Record<string, string> = {
  Action: "Action", Adventure: "Aventure", Comedy: "Comédie", Drama: "Drame", Ecchi: "Ecchi", Fantasy: "Fantasy",
  Horror: "Horreur", "Mahou Shoujo": "Magical girl", Mecha: "Mecha", Music: "Musique", Mystery: "Mystère",
  Psychological: "Psychologique", Romance: "Romance", "Sci-Fi": "Science-fiction", "Slice of Life": "Tranche de vie",
  Sports: "Sport", Supernatural: "Surnaturel", Thriller: "Thriller",
};

const SOURCES: Record<string, string> = {
  MANGA: "Manga", DOUJINSHI: "Manga", LIGHT_NOVEL: "Light novel", WEB_NOVEL: "Light novel", NOVEL: "Roman",
  ORIGINAL: "Original", VIDEO_GAME: "Jeu vidéo", GAME: "Jeu vidéo", VISUAL_NOVEL: "Visual novel",
};

/** Un seul nom par studio : AniList mélange capitales, anciens noms et variantes. */
const STUDIOS: Record<string, string> = {
  pierrot: "Studio Pierrot", "studio gallop": "Gallop", "tokyo movie shinsha": "TMS Entertainment", "8-bit": "8bit",
  "nippon sunrise": "Sunrise", lidenfilms: "Liden Films", "silver link.": "Silver Link", ajiado: "Ajia-do",
  appp: "A.P.P.P.", "tsuchida productions": "Tsuchida Production", "tatsunoko productions": "Tatsunoko Production",
};
const GRAPHIES = [
  "8bit", "Arms", "Bones", "Brain's Base", "Bug Films", "CloverWorks", "David Production", "Doga Kobo", "Egg Firm", "Gainax", "Gonzo",
  "J.C.Staff", "Lerche", "Madhouse", "Nexus", "P.A.Works", "Shaft", "Studio Deen", "Toei Animation", "Trigger", "White Fox", "Wit Studio",
];
const parNom = new Map(GRAPHIES.map((n) => [n.toLowerCase(), n]));
const nomStudio = (n: string) => STUDIOS[n.toLowerCase()] ?? parNom.get(n.toLowerCase()) ?? n;

export const traduireGenres = (genres: string[]) => genres.flatMap((g) => GENRES[g] ?? []);
export const traduireSource = (source: string | null | undefined) => (source ? SOURCES[source] : undefined);
export const traduireStudios = (noms: string[]) => [...new Set(noms.map(nomStudio))];
export const traduireStatut = (statut: string) =>
  ({ RELEASING: "En cours", HIATUS: "En pause", FINISHED: "Terminé" })[statut];

const rang = (m: MediaAniList, nom: string) => m.tags?.find((t) => t.name === nom)?.rank ?? 0;

export function deduirePublic(m: MediaAniList): string {
  const [nom, valeur] = (
    [["Shōnen", rang(m, "Shounen")], ["Seinen", rang(m, "Seinen")], ["Shōjo", rang(m, "Shoujo")], ["Josei", rang(m, "Josei")]] as const
  ).reduce((a, b) => (b[1] > a[1] ? b : a));
  return valeur >= 50 ? nom : "Non classé";
}

export function deduireCadre(m: MediaAniList): string[] {
  const cadre: string[] = [];
  if (rang(m, "Isekai") >= 60) cadre.push("Isekai");
  if (rang(m, "Post-Apocalyptic") >= 60) cadre.push("Post-apo");
  if (rang(m, "Historical") >= 60) cadre.push("Historique");
  if (m.genres.includes("Sci-Fi")) cadre.push("Science-fiction");
  if (m.genres.includes("Fantasy") && !cadre.includes("Isekai")) cadre.push("Fantasy");
  return cadre.length ? cadre.slice(0, 2) : ["Monde moderne"];
}

const titres = (m: MediaAniList) =>
  [m.title.romaji, m.title.english, m.title.native, ...m.synonyms].filter((t): t is string => !!t);

/** Même œuvre : un titre commun et une année de début à un an près. */
export function trouverMedia(
  liste: MediaAniList[],
  formes: string[],
  annee: number,
): MediaAniList | undefined {
  const connues = new Set(formes.map(compacter));
  const proches = liste.filter((m) => m.startDate.year !== null && Math.abs(m.startDate.year - annee) <= 1);
  const principal = (m: MediaAniList) => [m.title.romaji, m.title.english, m.title.native];
  return (
    proches.find((m) => principal(m).some((t) => t && connues.has(compacter(t)))) ??
    proches.find((m) => titres(m).some((t) => connues.has(compacter(t))))
  );
}

/** Alias utiles à la recherche : titres officiels et synonymes en alphabet latin ou japonais. */
export const aliasDepuis = (m: MediaAniList) =>
  titres(m).filter((t) => /^[\p{Script=Latin}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{N}\p{P}\p{S}\p{Z}ー]+$/u.test(t));
