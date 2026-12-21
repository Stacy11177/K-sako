import type { NextConfig } from "next";

// L'adresse suit le dépôt : https://<compte>.github.io/<dépôt>/, ou la racine si le
// dépôt s'appelle <compte>.github.io. En développement, le basePath reste vide.
const depot = process.env.GITHUB_REPOSITORY ?? "kezako-anime/kezako-anime.github.io";
const [compte, nom] = depot.split("/");
const hote = `${compte.toLowerCase()}.github.io`;
const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === "production" && nom.toLowerCase() !== hote ? `/${nom}` : "");

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_DEPOT: depot, NEXT_PUBLIC_ORIGINE: `https://${hote}` },
};

export default nextConfig;
