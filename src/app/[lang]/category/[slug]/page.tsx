import { commerce } from "@/commerce";
import { Catalog } from "@/features/products/catalog";
import { notFound } from "next/navigation";
import type { Locale } from "@/commerce/contracts";
import { pageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { t } from "@/lib/i18n";
export const dynamicParams = false;
export async function generateStaticParams() {
  return (await commerce.categories()).map((c) => ({ slug: c.slug }));
}
async function findCategory(slug: string) {
  const category = (await commerce.categories()).find((c) => c.slug === slug);
  if (!category) notFound();
  return category;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale; slug: string }>;
}) {
  const { lang, slug } = await params;
  const c = await findCategory(slug);
  return pageMetadata(
    lang,
    "category/" + encodeURIComponent(c.slug),
    c.name[lang],
    t(
      lang,
      "مشاهده و مقایسه محصولات دسته " + c.name.fa + " در فروشگاه پودوین.",
      "Browse and compare " + c.name.en + " products at Poodvin.",
    ),
    { image: c.image },
  );
}
export default async function Page({
  params,
}: {
  params: Promise<{ lang: Locale; slug: string }>;
}) {
  const { lang, slug } = await params;
  const category = await findCategory(slug);
  return (
    <>
      <Breadcrumbs
        lang={lang}
        items={[
          { label: t(lang, "فروشگاه", "Shop"), route: "shop" },
          {
            label: category.name[lang],
            route: "category/" + encodeURIComponent(category.slug),
          },
        ]}
      />
      <Catalog category={category} />
    </>
  );
}
