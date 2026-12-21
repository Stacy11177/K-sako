// AniList ne donne pas le magazine de prépublication : on le demande à Kitsu.
// À lancer rarement, après data:anilist : npm run data:magazines
import { chemin, ecrireListe } from "./fichiers.ts";
import { mkdirSync } from "node:fs";

const CIBLE = 1600;
const PAR_PAGE = 20;
const PAUSE_MS = 700;

type Reponse = {
  data: { id: string; attributes: { serialization: string | null; volumeCount: number | null }; relationships: { mappings: { data?: { id: string }[] } } }[];
  included?: { id: string; type: string; attributes: { externalSite?: string; externalId?: string } }[];
};
export type Magazine = { idAniList?: number; idMal?: number; magazine: string };

async function page(decalage: number): Promise<Reponse> {
  const url = new URL("https://kitsu.io/api/edge/manga");
  url.searchParams.set("page[limit]", String(PAR_PAGE));
  url.searchParams.set("page[offset]", String(decalage));
  url.searchParams.set("sort", "popularityRank");
  url.searchParams.set("include", "mappings");
  url.searchParams.set("fields[manga]", "serialization,volumeCount,mappings");
  for (let essai = 1; ; essai++) {
    await new Promise((r) => setTimeout(r, PAUSE_MS * essai));
    const rep = await fetch(url, { headers: { Accept: "application/vnd.api+json" }, signal: AbortSignal.timeout(30_000) }).catch(() => null);
    if (rep?.ok) return rep.json() as Promise<Reponse>;
    console.log(`  ${decalage} : ${rep?.status ?? "pas de réponse"}, essai ${essai}`);
    if (essai >= 5) throw new Error("Kitsu injoignable : cache inchangé.");
  }
}

const liste: Magazine[] = [];
for (let decalage = 0; decalage < CIBLE; decalage += PAR_PAGE) {
  const { data, included = [] } = await page(decalage);
  const liens = new Map(included.map((x) => [x.id, x.attributes]));
  for (const m of data) {
    const magazine = m.attributes.serialization?.trim();
    if (!magazine) continue;
    const ids = (m.relationships.mappings.data ?? []).flatMap((x) => liens.get(x.id) ?? []);
    const id = (site: string) => Number(ids.find((x) => x.externalSite === site)?.externalId) || undefined;
    const [idAniList, idMal] = [id("anilist/manga"), id("myanimelist/manga")];
    if (idAniList || idMal) liste.push({ idAniList, idMal, magazine });
  }
  if (decalage % 200 === 0) console.log(`  ${decalage + data.length} mangas lus, ${liste.length} magazines`);
  if (data.length === 0) break;
}
mkdirSync(chemin("data/anilist-cache"), { recursive: true });
ecrireListe("data/anilist-cache/magazines.json", liste);
console.log(`${liste.length} magazines enregistrés`);
