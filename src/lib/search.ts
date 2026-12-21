export type Cherchable = { id: string; titre: string; alias: string[]; detail?: string };

/** Minuscules, sans accents ni ponctuation, espaces simplifiés. */
export function normaliser(texte: string): string {
  return texte
    .replace(/[œŒ]/g, "oe")
    .replace(/[æÆ]/g, "ae")
    .replace(/[×✕]/g, "x")
    .normalize("NFKD")
    // Uniquement les diacritiques latins : les dakuten japonais (が) sont conservés.
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’`´]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * Sans espaces non plus : « dragonball » trouve « Dragon Ball ». Les voyelles
 * longues sont réduites, car ō s'écrit aussi « ou » ou « oo » (Kyōjin, Kyoujin).
 */
export const compacter = (texte: string) =>
  normaliser(texte).replaceAll(" ", "").replace(/o[ou]+/g, "o").replace(/uu+/g, "u");

export type Index<T extends Cherchable> = { item: T; formes: { mots: string; compact: string }[] }[];

export function indexer<T extends Cherchable>(items: T[]): Index<T> {
  return items.map((item) => ({
    item,
    formes: [item.titre, ...item.alias]
      .map((f) => ({ mots: normaliser(f), compact: compacter(f) }))
      .filter((f) => f.compact !== ""),
  }));
}

/** Vrai si a et b diffèrent d'une seule faute (ajout, oubli, remplacement ou inversion). */
function uneFaute(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.slice(i + 1) === b.slice(i + 1)) return true;
  if (a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1)) return true;
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}

function score(requete: string, compacte: string, forme: { mots: string; compact: string }): number {
  if (forme.compact === compacte) return 0;
  if (forme.compact.startsWith(compacte)) return 1;
  if (` ${forme.mots}`.includes(` ${requete}`)) return 2;
  if (compacte.length >= 3 && forme.compact.includes(compacte)) return 3;
  // Tolérance aux fautes de frappe, sur le début du titre.
  if (compacte.length >= 5) {
    for (const n of [compacte.length - 1, compacte.length, compacte.length + 1]) {
      if (uneFaute(compacte, forme.compact.slice(0, n))) return 4;
    }
  }
  return Infinity;
}

export function chercher<T extends Cherchable>(
  index: Index<T>,
  requete: string,
  exclus: ReadonlySet<string> = new Set(),
  limite = 8,
): T[] {
  const mots = normaliser(requete);
  const compact = compacter(requete);
  if (!compact) return [];
  return index
    .filter(({ item }) => !exclus.has(item.id))
    // À qualité égale, le titre français passe avant les alias (+ 0,5).
    .map(({ item, formes }, rang) => ({
      item,
      rang,
      score: Math.min(...formes.map((f, i) => score(mots, compact, f) + (i ? 0.5 : 0))),
    }))
    .filter((r) => r.score < Infinity)
    .sort((a, b) => a.score - b.score || a.rang - b.rang)
    .slice(0, limite)
    .map((r) => r.item);
}

/** Premier alias en lettres latines : un titre japonais n'aide pas à reconnaître l'œuvre. */
export const aliasLisible = (alias: string[]) => alias.find((a) => /^[\p{Script=Latin}\p{N}\p{P}\p{S}\p{Z}\p{M}]+$/u.test(a));
