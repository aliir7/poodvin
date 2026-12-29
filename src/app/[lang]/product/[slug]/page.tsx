import { commerce } from "@/commerce";
import { notFound } from "next/navigation";
import { Detail } from "@/features/products/detail";
import type { Locale } from "@/commerce/contracts";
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
  return p ? { title: p.name[lang], description: p.description[lang] } : {};
}
export default async function Product({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const p = await commerce.product((await params).slug);
  if (!p) notFound();
  return <Detail product={p} />;
}
