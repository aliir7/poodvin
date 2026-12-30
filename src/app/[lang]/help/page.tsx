import { publicMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { commerce, storefrontSession } from "@/commerce";
import { t } from "@/lib/i18n";
import type { Locale } from "@/commerce/contracts";
export default async function Page({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const { capabilities } = await storefrontSession();
  return (
    <div className="container page">
      <h1>
        {t(
          lang,
          commerce.provider === "demo"
            ? "راهنمای خرید آزمایشی"
            : "راهنمای خرید",
          "Shopping guide",
        )}
      </h1>
      <div className="form-panel">
        <p>
          {commerce.provider === "demo"
            ? t(
                lang,
                "برای خرید آزمایشی، محصول و نسخه را انتخاب کن. اگر در سبدت تجهیزات داری، نشانی نمونه وارد کن. کد POOD10 ده درصد از قیمت کالاها کم می‌کند. در درگاه، نتیجهٔ پرداخت را خودت انتخاب می‌کنی. پس از پرداخت موفق، کد بازی در سفارش‌ها نمایش داده می‌شود. هیچ مبلغی جابه‌جا نمی‌شود.",
                "Choose a product and edition. Enter a sample address for physical gear. POOD10 takes 10% off items before shipping. Choose success or failure at checkout. After success, find your sample codes in Orders. No money changes hands.",
              )
            : capabilities.checkout
              ? t(
                  lang,
                  "قیمت و موجودی کاتالوگ اولیه است. مبلغ نهایی در تسویه حساب از فروشگاه دریافت می‌شود. نتیجه پرداخت پس از تأیید فروشگاه نمایش داده می‌شود.",
                  "Catalog prices are snapshots. The store supplies the final checkout quote and confirms payment status.",
                )
              : t(
                  lang,
                  "قیمت و موجودی در زمان ساخت کاتالوگ دریافت شده‌اند. برای خرید و اطلاعات به‌روز به فروشگاه اصلی مراجعه کنید.",
                  "Prices and availability reflect the catalog build. Visit the original store for purchase and current information.",
                )}
        </p>
        {commerce.provider === "demo" && (
          <Link className="back" href={"/" + lang + "/orders"}>
            {t(lang, "مشاهدهٔ سفارش‌ها", "View orders")}
          </Link>
        )}
      </div>
    </div>
  );
}

export const generateMetadata = publicMetadata("help");
