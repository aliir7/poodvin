"use client";
import { useStore } from "@/commerce/store-provider";
import { commerceErrorText } from "@/commerce/errors";
import { money, t } from "@/lib/i18n";

export function Summary({
  coupon = "",
  children,
}: {
  coupon?: string;
  children: React.ReactNode;
}) {
  const { quote, lang } = useStore();
  const result = quote(coupon);
  if (!result.ok)
    return <p role="alert">{commerceErrorText(lang, result.code)}</p>;
  const s = result.value;
  return (
    <aside className="summary">
      <h2>{t(lang, "خلاصه سفارش", "Order summary")}</h2>
      {[
        [t(lang, "مجموع", "Subtotal"), s.subtotal],
        [t(lang, "ارسال", "Shipping"), s.shipping],
        [t(lang, "تخفیف", "Discount"), s.discount],
      ].map(([k, v]) => (
        <div key={String(k)}>
          <span>{k}</span>
          <strong>{money(lang, Number(v))}</strong>
        </div>
      ))}
      <div className="total">
        <span>{t(lang, "مبلغ نهایی", "Total")}</span>
        <strong>{money(lang, s.total)}</strong>
      </div>
      {children}
    </aside>
  );
}
