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
      <h1>{t(lang, "پودوین", "Poodvin")} · contact</h1>
      <div className="form-panel">
        <p>
          {t(
            lang,
            "پودوین یک فروشگاه نمایشی برای تجربه خرید تجهیزات و بازی‌های دیجیتال است. هیچ سفارش، پرداخت یا خدمات واقعی ارائه نمی‌شود.",
            "Poodvin is a demo storefront for gaming gear and digital games. No real orders, payments or services are provided.",
          )}
        </p>
      </div>
    </div>
  );
}
