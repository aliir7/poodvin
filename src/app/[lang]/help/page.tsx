import { publicMetadata } from "@/lib/seo/metadata";
import { commerce } from "@/commerce";
import type { Locale } from "@/commerce/contracts";
import { Faq } from "@/features/information/faq";
export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  return <div className="container page information-page"><Faq lang={lang} demo={commerce.provider === "demo"}/></div>;
}
export const generateMetadata = publicMetadata("help");
