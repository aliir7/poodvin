import "@fontsource-variable/space-grotesk";
import "../globals.css";
import { notFound } from "next/navigation";
import { locales } from "@/lib/i18n";
import type { Locale } from "@/commerce/contracts";
import { StoreProvider } from "@/commerce/store-provider";
import { Shell } from "@/components/layout/shell";
import { commerce, storefrontSession } from "@/commerce";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return {
    title: {
      default:
        lang === "fa" ? "پودوین | فروشگاه گیمینگ" : "Poodvin | Gaming Store",
      template: "%s | Poodvin",
    },
    description:
      lang === "fa"
        ? "فروشگاه تجهیزات و بازی‌های دیجیتال پودوین"
        : "Poodvin gaming gear and digital games storefront",
  };
}
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!locales.includes(lang as Locale)) notFound();
  const [products, session] = await Promise.all([
    commerce.products(),
    storefrontSession(),
  ]);
  return (
    <html lang={lang} dir={lang === "fa" ? "rtl" : "ltr"}>
      <body>
        <StoreProvider
          capabilities={session.capabilities}
          sessionConfig={session.sessionConfig}
          provider={commerce.provider}
          products={products}
          lang={lang as Locale}
        >
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
