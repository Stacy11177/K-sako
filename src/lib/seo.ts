import type { Metadata } from "next";
import { config, urlDuSite } from "@/config";

export function metadonnees(titre: string, description: string, chemin: string): Metadata {
  const complet = chemin === "/" ? titre : `${titre} | ${config.nom}`;
  const url = urlDuSite(chemin);
  const image = { url: urlDuSite("/og.png"), width: 1200, height: 630, alt: `${config.nom}, ${config.accroche.toLowerCase()}` };
  return {
    title: { absolute: complet },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "fr_FR", siteName: config.nom, title: complet, description, url, images: [image] },
    twitter: { card: "summary_large_image", title: complet, description, images: [image.url] },
  };
}
