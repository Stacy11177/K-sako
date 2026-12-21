import type { MetadataRoute } from "next";
import { BASE_PATH, config } from "@/config";

export const dynamic = "force-static";

/** Permet d'ajouter le site à l'écran d'accueil et de l'ouvrir en plein écran. */
export default function manifest(): MetadataRoute.Manifest {
  const icone = (fichier: string) => `${BASE_PATH}/icones/${fichier}`;
  return {
    id: `${BASE_PATH}/`,
    name: `${config.nom} : ${config.accroche.toLowerCase()}`,
    short_name: config.nom,
    description: "Cinq énigmes anime et manga par jour, en français.",
    lang: "fr",
    start_url: `${BASE_PATH}/`,
    scope: `${BASE_PATH}/`,
    display: "standalone",
    background_color: "#07070d",
    theme_color: "#07070d",
    icons: [
      { src: icone("192.png"), sizes: "192x192", type: "image/png" },
      { src: icone("512.png"), sizes: "512x512", type: "image/png" },
      { src: icone("512-masque.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
