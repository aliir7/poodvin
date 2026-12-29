"use client";
import { useStore } from "@/commerce/store-provider";
import { commerceErrorText } from "@/commerce/errors";
import { useQuote, type QuoteState } from "@/commerce/use-quote";
import { money, t } from "@/lib/i18n";
export function Summary({
  quoteState,
  children,
}: {
  quoteState?: QuoteState;
  children: React.ReactNode;
}) {
  // When embedded in checkout, use precisely the same quote as the submit button.
  const own = useQuote("", "", !quoteState);
  const { result, refresh } = quoteState ?? own;
  const { lang, provider } = useStore();
  if (!result)
    return (
      <p role="status">
        {t(lang, "در حال محاسبه سفارش…", "Calculating your order…")}
      </p>
    );
  if (!result.ok)
    return (
      <div role="alert">
        <p>{commerceErrorText(lang, result.code)}</p>
        <button type="button" className="secondary-button" onClick={refresh}>
          {t(lang, "تلاش مجدد", "Retry quote")}
        </button>
      </div>
    );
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
      {provider !== "demo" && !s.checkoutReady && s.shippingRequired && (
        <p className="muted">
          {t(
            lang,
            "برای مبلغ نهایی، نشانی ارسال را وارد کنید.",
            "Enter a shipping address for your final quote.",
          )}
        </p>
      )}
      {children}
    </aside>
  );
}
