import { theme } from "@/config/theme";
import { ThemeInit } from "@/themes/fashion/init";
import { seoSettings } from "@/lib/seo/site";
import "@fontsource-variable/space-grotesk";
import "../globals.css";
import { notFound } from "next/navigation";
import { locales } from "@/lib/i18n";
import type { Locale } from "@/commerce/contracts";
import { StoreProvider } from "@/commerce/store-provider";
import { Shell } from "@/components/layout/shell";
import { commerce, storefrontSession } from "@/commerce";
export function generateMetadata() {
  const { indexable } = seoSettings();
  return { robots: { index: indexable, follow: true } };
}
export const dynamicParams = false;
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
    <html data-theme={theme} data-mode={theme==="fashion"?"light":undefined} suppressHydrationWarning lang={lang} dir={lang === "fa" ? "rtl" : "ltr"}>
      <body><ThemeInit/>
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
