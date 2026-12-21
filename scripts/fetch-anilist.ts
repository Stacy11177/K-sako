// Récupère depuis AniList uniquement ce que le jeu utilise, et le met en cache
// dans data/anilist-cache/. À lancer à la main, rarement : npm run data:anilist
//
//   --refresh          refait toutes les requêtes même si le cache existe
//   --refresh=mangas   refait seulement cette liste (animes, films, mangas, personnages)
//
// Conditions d'AniList respectées : requêtes espacées, volume limité aux cibles
// ci-dessous, réponses conservées dans le dépôt, aucune image téléchargée.
import { existsSync, mkdirSync } from "node:fs";
import { type MediaAniList, type PersonnageAniList, trouverMedia } from "./anilist.ts";
import { chemin, ecrireListe, lire } from "./fichiers.ts";

const CIBLES = { animes: 1100, films: 150, personnages: 800, mangas: 1000 };
const PAUSE_MS = 2200; // moins de 30 requêtes par minute
const API = "https://graphql.anilist.co";
const refaire = (nom: string) => process.argv.includes("--refresh") || process.argv.includes(`--refresh=${nom}`);
const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

let derniere = 0;
async function interroger<T>(query: string, variables: object = {}): Promise<T> {
  for (let essai = 1; ; essai++) {
    await attendre(Math.max(0, derniere + PAUSE_MS - Date.now()));
    derniere = Date.now();
    let rep: Response | undefined;
    try {
      rep = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(30_000),
      });
    } catch (e) {
      console.log(`  Pas de réponse (${(e as Error).message}), essai ${essai}`);
      if (essai >= 4) throw new Error(`AniList injoignable (${(e as Error).message}). Vérifiez l'accès à ${API}.`);
    }
    if (rep) {
      const corps = (await rep.json().catch(() => null)) as { data?: T; errors?: { message: string }[] } | null;
      // Une recherche groupée sans résultat renvoie 404 avec des données partielles.
      if (corps?.data && (rep.ok || rep.status === 404)) return corps.data;
      if (rep.status !== 429 && rep.status < 500)
        throw new Error(`AniList ${rep.status} : ${corps?.errors?.[0]?.message ?? "réponse inattendue"}`);
      if (essai >= 6) throw new Error(`AniList répond ${rep.status} après ${essai} essais`);
      const pause = Number(rep.headers.get("retry-after")) || 10 * essai;
      console.log(`  AniList demande une pause (${rep.status}) : ${pause} s`);
      await attendre(pause * 1000);
    }
  }
}

const COMMUN = `id idMal format countryOfOrigin title{romaji english native} synonyms startDate{year} status popularity genres coverImage{medium}
  relations{edges{relationType node{type format}}}`;
const ANIME = `${COMMUN} episodes source studios(isMain:true){nodes{name}} tags{name rank}
  characters(role:MAIN,sort:FAVOURITES_DESC,perPage:1){nodes{name{full}}}`;
const MANGA = `${COMMUN} volumes staff(perPage:6){edges{role node{name{full}}}}`;

type Brut = MediaAniList & {
  relations: { edges: { relationType: string; node: { type: string; format: string } }[] };
  characters?: { nodes: { name: { full: string } }[] };
  staff?: { edges: { role: string; node: { name: { full: string } } }[] };
};

/** Ne garde que les champs utilisés par le jeu. */
function alleger({ relations, characters, staff, tags, ...m }: Brut): MediaAniList {
  const utiles = new Set(["Shounen", "Seinen", "Shoujo", "Josei", "Isekai", "Post-Apocalyptic", "Historical"]);
  return {
    ...m,
    suite: relations.edges.some((e) => ["PREQUEL", "PARENT"].includes(e.relationType) && !["MANGA", "NOVEL", "ONE_SHOT"].includes(e.node.format)),
    ...(tags && { tags: tags.filter((t) => utiles.has(t.name)) }),
    ...(characters && { heros: characters.nodes[0]?.name.full ?? null }),
    ...(staff && {
      auteurs: staff.edges.filter((e) => /^(story|art|original creator|story & art)\b/i.test(e.role)).map((e) => e.node.name.full),
    }),
  };
}

async function medias(type: "ANIME" | "MANGA", cible: number, champs: string, formats: string): Promise<MediaAniList[]> {
  const liste: MediaAniList[] = [];
  for (let page = 1; liste.filter((m) => !m.suite).length < cible; page++) {
    const d = await interroger<{ Page: { pageInfo: { hasNextPage: boolean }; media: Brut[] } }>(
      `query($page:Int){Page(page:$page,perPage:50){pageInfo{hasNextPage}
        media(type:${type},sort:POPULARITY_DESC,isAdult:false,format_in:${formats}){${champs}}}}`,
      { page },
    );
    liste.push(...d.Page.media.map(alleger));
    console.log(`  ${type} page ${page} : ${liste.length}`);
    if (!d.Page.pageInfo.hasNextPage) break;
  }
  return liste;
}

/** AniList écrit les voyelles longues en toutes lettres : ō → ou, ū → uu. */
const requete = (t: { fr: string; alias: string[] }) =>
  (t.alias[0] ?? t.fr).replace(/ō/gi, "ou").replace(/ū/gi, "uu");

/** Œuvres choisies à la main mais absentes du haut du classement (classiques surtout). */
async function completer(
  liste: MediaAniList[],
  type: "ANIME" | "MANGA",
  champs: string,
  voulues: { id: string; annee: number }[],
  titres: Record<string, { fr: string; alias: string[] }>,
) {
  const absentes = voulues.filter(
    (v) => titres[v.id] && !trouverMedia(liste, [titres[v.id].fr, ...titres[v.id].alias], v.annee),
  );
  console.log(`  ${type} : ${absentes.length} œuvres à chercher par titre`);
  for (let i = 0; i < absentes.length; i += 8) {
    const lot = absentes.slice(i, i + 8);
    const variables = Object.fromEntries(lot.map((v, j) => [`t${j}`, requete(titres[v.id])]));
    console.log(`  ${type} : recherche ${i + 1} à ${i + lot.length}`);
    const d = await interroger<Record<string, { media: Brut[] }>>(
      `query(${lot.map((_, j) => `$t${j}:String`).join(",")}){${lot
        .map(
          (v, j) =>
            `r${j}:Page(perPage:3){media(type:${type},search:$t${j},startDate_greater:${v.annee - 2}1231,startDate_lesser:${v.annee + 2}0101){${champs}}}`,
        )
        .join("\n")}}`,
      variables,
    );
    for (const r of Object.values(d))
      for (const m of r?.media ?? []) if (!liste.some((x) => x.id === m.id)) liste.push(alleger(m));
  }
}

async function personnages(cible: number): Promise<PersonnageAniList[]> {
  type P = {
    id: number; name: { full: string }; gender: string | null; favourites: number;
    media: { nodes: { title: { romaji: string }; startDate: { year: number | null } }[] };
  };
  const liste: PersonnageAniList[] = [];
  for (let page = 1; liste.length < cible; page++) {
    const d = await interroger<{ Page: { characters: P[] } }>(
      `query($page:Int){Page(page:$page,perPage:50){characters(sort:FAVOURITES_DESC){
        id name{full} gender favourites media(sort:START_DATE,perPage:1){nodes{title{romaji} startDate{year}}}}}}`,
      { page },
    );
    if (d.Page.characters.length === 0) break;
    liste.push(
      ...d.Page.characters.map((c) => ({
        id: c.id, nom: c.name.full, genre: c.gender, favoris: c.favourites,
        oeuvre: c.media.nodes[0]?.title.romaji ?? null, annee: c.media.nodes[0]?.startDate.year ?? null,
      })),
    );
    console.log(`  personnages page ${page} : ${liste.length}`);
  }
  return liste.slice(0, cible);
}

async function etape(nom: string, recuperer: () => Promise<unknown[]>, ajouter?: (liste: any[]) => Promise<void>) {
  const fichier = `data/anilist-cache/${nom}.json`;
  const enCache = !refaire(nom) && existsSync(chemin(fichier));
  console.log(`${nom} :${enCache ? " déjà en cache (--refresh pour actualiser)" : ""}`);
  const liste = enCache ? lire<unknown[]>(fichier) : await recuperer();
  if (!enCache) ecrireListe(fichier, liste);
  // Même avec un cache, on va chercher les fiches ajoutées à la main depuis.
  await ajouter?.(liste as any[]);
  ecrireListe(fichier, liste);
  console.log(`${nom} : ${liste.length} entrées enregistrées`);
}

mkdirSync(chemin("data/anilist-cache"), { recursive: true });
type Titres = Record<string, { fr: string; alias: string[] }>;
const titres = lire<{ animes: Titres; mangas: Titres }>("data/titres-fr.json");
/** Classiques trop peu populaires sur AniList pour être dans le haut du classement. */
const recherches = lire<{ recherches: { titre: string; annee: number }[] }>("data/inclusions.json").recherches;
const parTitre: Titres = Object.fromEntries(recherches.map((r) => [r.titre, { fr: r.titre, alias: [] }]));
const choisis = (f: string) => lire<{ id: string; annee: number }[]>(`data/sources/${f}.json`);

try {
  await etape("animes", () => medias("ANIME", CIBLES.animes, ANIME, "[TV,ONA,TV_SHORT]"),
    async (l) => {
      await completer(l, "ANIME", ANIME, choisis("animes"), titres.animes);
      await completer(l, "ANIME", ANIME, recherches.map((r) => ({ id: r.titre, annee: r.annee })), parTitre);
    });
  await etape("films", () => medias("ANIME", CIBLES.films, ANIME, "[MOVIE]"));
  await etape("mangas", () => medias("MANGA", CIBLES.mangas, MANGA, "[MANGA]"),
    (l) => completer(l, "MANGA", MANGA, choisis("mangas"), { ...titres.animes, ...titres.mangas }));
  await etape("personnages", () => personnages(CIBLES.personnages));
  console.log("\nTerminé. Lancez maintenant : npm run data");
} catch (e) {
  console.error(`\n${(e as Error).message}\nLe cache existant n'a pas été modifié pour cette étape.`);
  process.exitCode = 1;
}
