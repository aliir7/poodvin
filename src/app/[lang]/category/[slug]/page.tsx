import { commerce } from "@/commerce";
import { Catalog } from "@/features/products/catalog";
import { notFound } from "next/navigation";
export const dynamicParams = false;
export async function generateStaticParams() {
  return (await commerce.categories()).map((c) => ({ slug: c.slug }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = (await commerce.categories()).find((c) => c.slug === slug);
  if (!category) notFound();
  return <Catalog category={category} />;
}
