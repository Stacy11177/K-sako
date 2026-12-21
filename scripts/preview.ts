// Sert le dossier out/ sous /K-sako/, comme GitHub Pages : npm run preview
// (BASE="" pour un site construit à la racine).
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { chemin } from "./fichiers.ts";

const BASE = process.env.BASE ?? "/K-sako";
const RACINE = chemin("out");
const PORT = Number(process.env.PORT) || 4173;
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8",
};

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  if (BASE && (pathname === "/" || pathname === BASE)) return void res.writeHead(302, { Location: `${BASE}/` }).end();
  let fichier = normalize(join(RACINE, decodeURIComponent(pathname.slice(BASE.length))));
  if (existsSync(fichier) && statSync(fichier).isDirectory()) fichier = join(fichier, "index.html");
  const ok = pathname.startsWith(`${BASE}/`) && fichier.startsWith(RACINE + sep) && existsSync(fichier);
  const servi = ok ? fichier : join(RACINE, "404.html");
  res.writeHead(ok ? 200 : 404, { "Content-Type": TYPES[extname(servi)] ?? "application/octet-stream" });
  createReadStream(servi).pipe(res);
}).listen(PORT, () => console.log(`http://localhost:${PORT}${BASE}/`));
