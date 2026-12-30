import type { MetadataRoute } from "next";
import { commerce } from "@/commerce";
import { locales } from "@/lib/i18n";
import { localizedUrls, publicPages, seoSettings } from "@/lib/seo/site";
export const dynamic = "force-static";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!seoSettings().indexable) return [];
  const [products, categories] = await Promise.all([
    commerce.products(),
    commerce.categories(),
  ]);
  const paths = [
    ...publicPages,
    ...products.map((p) => "product/" + encodeURIComponent(p.slug)),
    ...categories.map((c) => "category/" + encodeURIComponent(c.slug)),
  ];
  return [...new Set(paths)].flatMap((route) => {
    const urls = localizedUrls(route);
    return locales.map((lang) => ({
      url: urls[lang]!,
      alternates: {
        languages: { fa: urls.fa!, en: urls.en!, "x-default": urls.fa! },
      },
    }));
  });
}
