"use client";
import { useStore } from "@/commerce/store-provider";
import { Empty } from "@/components/ui/empty";
import { money, t } from "@/lib/i18n";

export function OrdersPage() {
  const { lang, orders, products, capabilities } = useStore();
  if (!capabilities.otpDemo)
    return (
      <div className="container page">
        <p>
          {t(
            lang,
            "این قابلیت در فروشگاه متصل فعال نیست.",
            "This feature is not available for the connected store.",
          )}
        </p>
      </div>
    );
  return (
    <div className="container page">
      <h1>{t(lang, "سفارش‌های آزمایشی", "Demo orders")}</h1>
      {orders.length ? (
        orders.map((o) => (
          <article key={o.id} className="form-panel order">
            <h2>{o.id}</h2>
            <time dateTime={o.createdAt}>
              {new Date(o.createdAt).toLocaleDateString(lang, {
                dateStyle: "medium",
              })}
            </time>
            <ul>
              {o.lines.map((line) => {
                const product = products.find((p) => p.id === line.productId);
                const variant = product?.variants.find(
                  (v) => v.id === line.variantId,
                );
                return (
                  <li key={JSON.stringify([line.productId, line.variantId])}>
                    <span>
                      {product?.name[lang] ?? line.productId} ·{" "}
                      {variant?.label[lang] ?? line.variantId}
                    </span>
                    <b>× {line.quantity.toLocaleString(lang)}</b>
                  </li>
                );
              })}
            </ul>
            <p>
              {money(lang, o.total)} ·{" "}
              {t(lang, "پرداخت آزمایشی موفق", "Simulated payment successful")}
            </p>
            {o.codes.map((c) => (
              <p key={c.code}>
                {c.name} <code dir="ltr">{c.code}</code>
              </p>
            ))}
          </article>
        ))
      ) : (
        <Empty fa="سفارشی وجود ندارد" en="No orders yet" />
      )}
    </div>
  );
}
