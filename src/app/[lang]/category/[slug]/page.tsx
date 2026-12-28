import { commerce } from "@/commerce";
import { Catalog } from "@/components/pages";
import { notFound } from "next/navigation";
export async function generateStaticParams() {
  return (await commerce.categories()).map((c) => ({ slug: c.slug }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!(await commerce.categories()).some((c) => c.slug === slug)) notFound();
  return <Catalog category={slug} />;
}
