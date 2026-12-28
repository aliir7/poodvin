import Link from "next/link";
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
      <h1>{t(lang, "راهنمای خرید آزمایشی", "Shopping guide")}</h1>
      <div className="form-panel">
        <p>
          {t(
            lang,
            "برای خرید آزمایشی، محصول و نسخه را انتخاب کن. اگر در سبدت تجهیزات داری، نشانی نمونه وارد کن. کد POOD10 ده درصد از قیمت کالاها کم می‌کند. در درگاه، نتیجهٔ پرداخت را خودت انتخاب می‌کنی. پس از پرداخت موفق، کد بازی در سفارش‌ها نمایش داده می‌شود. هیچ مبلغی جابه‌جا نمی‌شود.",
            "Choose a product and edition. Enter a sample address for physical gear. POOD10 takes 10% off items before shipping. Choose success or failure at checkout. After success, find your sample codes in Orders. No money changes hands.",
          )}
        </p>
        <Link className="back" href={"/" + lang + "/orders"}>
          {t(lang, "مشاهدهٔ سفارش‌ها", "View orders")}
        </Link>
      </div>
    </div>
  );
}
