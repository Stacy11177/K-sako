import type { MetadataRoute } from "next";
import { urlDuSite } from "@/config";
import { MODES } from "@/lib/modes";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const jeux = MODES.map((m) => `/${m.id}/`);
  return [
    ...["/", ...jeux].map((c) => ({ url: urlDuSite(c), changeFrequency: "daily" as const, priority: c === "/" ? 1 : 0.9 })),
    ...["/illimite/", "/archives/"].map((c) => ({ url: urlDuSite(c), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...["/a-propos/", "/contact/", "/mentions-legales/", "/confidentialite/"].map((c) => ({
      url: urlDuSite(c), changeFrequency: "yearly" as const, priority: 0.2,
    })),
  ];
}
