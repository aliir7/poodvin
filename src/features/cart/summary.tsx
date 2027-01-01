"use client";
import { useStore } from "@/commerce/store-provider";
import { commerceErrorText } from "@/commerce/errors";
import { useQuote, type QuoteState } from "@/commerce/use-quote";
import { money, t } from "@/lib/i18n";
export function Summary({quoteState,children,couponField}: {
  quoteState?: QuoteState; children: React.ReactNode; couponField?: React.ReactNode;
}) {
  const own = useQuote("", "", !quoteState);
  const {result,refresh} = quoteState ?? own;
  const {lang,provider} = useStore();
  const s = result?.ok ? result.value : undefined;
  return <aside className="summary">
    <h2>{t(lang,"خلاصه سفارش","Order summary")}</h2>
    <div className="summary-rows">
      {s ? [
        [t(lang,"مجموع","Subtotal"),s.subtotal],
        [t(lang,"ارسال","Shipping"),s.shipping],
        [t(lang,"تخفیف","Discount"),s.discount],
      ].map(([key,value]) => <div key={String(key)}><span>{key}</span><strong>{money(lang,Number(value))}</strong></div>)
        : !result ? <p role="status">{t(lang,"در حال محاسبه سفارش…","Calculating your order…")}</p>
        : !result.ok && <section role="alert"><p>{commerceErrorText(lang,result.code)}</p><button type="button" className="secondary-button" onClick={refresh}>{t(lang,"تلاش مجدد","Retry quote")}</button></section>}
    </div>
    {couponField}
    {s && <>
      <div className="total"><span>{t(lang,"مبلغ نهایی","Total")}</span><strong>{money(lang,s.total)}</strong></div>
      {provider !== "demo" && !s.checkoutReady && s.shippingRequired && <p className="muted">{t(lang,"برای مبلغ نهایی، نشانی ارسال را وارد کنید.","Enter a shipping address for your final quote.")}</p>}
      {children}
    </>}
  </aside>;
}
