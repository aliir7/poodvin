import { commerce } from "@/commerce";
import { notFound } from "next/navigation";
import { Detail } from "@/features/products/detail";
import type { Locale } from "@/commerce/contracts";
import { pageMetadata } from "@/lib/seo/metadata";
import { absolutePath, localPath, seoSettings } from "@/lib/seo/site";
import { Breadcrumbs, JsonLd } from "@/components/ui/breadcrumbs";
import { t } from "@/lib/i18n";
export const dynamicParams = false;
export async function generateStaticParams() {
  return (await commerce.products()).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale; slug: string }>;
}) {
  const { lang, slug } = await params;
  const p = await commerce.product(slug);
  if (!p) notFound();
  return pageMetadata(
    lang,
    "product/" + encodeURIComponent(p.slug),
    p.name[lang],
    p.description[lang],
    { image: p.image },
  );
}
export default async function Product({
  params,
}: {
  params: Promise<{ lang: Locale; slug: string }>;
}) {
  const { lang, slug } = await params;
  const [p, categories] = await Promise.all([
    commerce.product(slug),
    commerce.categories(),
  ]);
  if (!p) notFound();
  const route = "product/" + encodeURIComponent(p.slug);
  const category = categories.find((c) => c.slug === p.category);
  const { origin } = seoSettings();
  const url = absolutePath(localPath(lang, route));
  const crumbs = [
    { label: t(lang, "فروشگاه", "Shop"), route: "shop" },
    ...(category
      ? [
          {
            label: category.name[lang],
            route: "category/" + encodeURIComponent(category.slug),
          },
        ]
      : []),
    { label: p.name[lang], route },
  ];
  return (
    <>
      <Breadcrumbs lang={lang} items={crumbs} />
      {origin && url && (
        <JsonLd
          value={{
            "@context": "https://schema.org",
            "@type": "Product",
            "@id": url + "#product",
            url,
            name: p.name[lang],
            description: p.description[lang],
            image: new URL(p.image, origin).href,
            ...(category ? { category: category.name[lang] } : {}),
          }}
        />
      )}
      <Detail product={p} />
    </>
  );
}
