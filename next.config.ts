import type { NextConfig } from "next";

// Le site est servi sous https://<compte>.github.io/K-sako/ : le basePath doit
// reprendre le nom exact du dépôt. En développement, il reste vide.
const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH ?? (process.env.NODE_ENV === "production" ? "/K-sako" : "");

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
