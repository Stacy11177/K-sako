import type { MetadataRoute } from "next";
import { urlDuSite } from "@/config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: urlDuSite("/sitemap.xml") };
}
