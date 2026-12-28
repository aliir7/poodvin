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
      <h1>{t(lang, "تماس و پشتیبانی", "Contact and support")}</h1>
      <div className="form-panel">
        <p>
          {t(
            lang,
            "این نسخه برای آزمایش خرید است و پشتیبانی زنده ندارد. برای دیدن کد تحویل، صفحهٔ سفارش‌ها را در همین مرورگر باز کن. اگر پرداخت آزمایشی ناموفق بود، می‌توانی با همان سبد دوباره امتحان کنی.",
            "This demo has no live support. Open Orders in this browser to retrieve your sample codes. After a failed test payment you can retry with the same cart.",
          )}
        </p>
        <Link className="back" href={"/" + lang + "/help"}>
          {t(lang, "راهنمای خرید", "Shopping guide")}
        </Link>
      </div>
    </div>
  );
}
