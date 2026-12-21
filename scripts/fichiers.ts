import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const chemin = (relatif: string) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
export const lire = <T>(relatif: string): T => JSON.parse(readFileSync(chemin(relatif), "utf8")) as T;
export const lireSiPresent = <T>(relatif: string, defaut: T): T =>
  existsSync(chemin(relatif)) ? lire<T>(relatif) : defaut;

/** Une entrée par ligne : fichiers compacts et différences lisibles dans git. */
export function ecrireListe(relatif: string, liste: unknown[]) {
  writeFileSync(chemin(relatif), `[\n${liste.map((x) => `  ${JSON.stringify(x)}`).join(",\n")}\n]\n`);
}
