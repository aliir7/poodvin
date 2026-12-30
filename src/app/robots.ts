import type { MetadataRoute } from "next";
import { seoSettings } from "@/lib/seo/site";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  const { origin, indexable } = seoSettings();
  // Allow fetching noindex pages so the directive is visible to crawlers.
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(origin && indexable ? { sitemap: origin + "/sitemap.xml" } : {}),
  };
}
