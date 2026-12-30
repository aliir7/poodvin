import { publicMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { commerce } from "@/commerce";
import { t } from "@/lib/i18n";
import type { Locale } from "@/commerce/contracts";
export default async function Page({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  return (
    <div className="container page">
      <h1>{t(lang, "درباره پودوین", "About Poodvin")}</h1>
      <div className="form-panel">
        <p>
          {commerce.provider === "demo"
            ? t(
                lang,
                "پودوین یک قالب فروشگاهی دو‌زبانه است. در این دمو می‌توانی تجهیزات را کنار بازی‌های دیجیتال در یک سبد بگذاری و مسیر خرید را تا دریافت کد نمونه امتحان کنی. سفارش‌ها فقط در همین مرورگر ذخیره می‌شوند.",
                "Poodvin is a bilingual storefront template. Try ordering gear and games together, then find your sample game codes in Orders. Demo orders stay in this browser.",
              )
            : t(
                lang,
                "پودوین یک قالب فروشگاهی دو‌زبانه با کاتالوگ متصل به فروشگاه شماست.",
                "Poodvin is a bilingual storefront with a connected catalog.",
              )}
        </p>
        <Link className="back" href={"/" + lang + "/shop"}>
          {t(lang, "ورود به فروشگاه", "Browse the store")}
        </Link>
      </div>
    </div>
  );
}

export const generateMetadata = publicMetadata("about");
