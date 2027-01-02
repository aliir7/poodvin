"use client";
import { useState } from "react";
import Link from "next/link";
import { Package, CheckCircle2, Copy, ChevronDown, KeyRound, ShoppingBag } from "lucide-react";
import { useStore } from "@/commerce/store-provider";
import type { Order } from "@/commerce/contracts";
import { money, t } from "@/lib/i18n";

export function DigitalCode({ code, name }: { code: string; name: string }) {
  const { lang, notify } = useStore();
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      notify({ title: t(lang, "کد کپی شد", "Code copied") });
    } catch {
      notify({ title: t(lang, "امکان کپی خودکار نیست؛ کد را انتخاب و کپی کنید.", "Automatic copy unavailable. Select the code to copy it."), error: true });
    }
  }
  return <div className="digital-code"><KeyRound size={21} aria-hidden="true"/>
    <div><strong>{name}</strong><code dir="ltr">{code}</code></div>
    <button type="button" className="secondary-button" onClick={copy}
      aria-label={t(lang, "کپی کد", "Copy code") + " · " + name}><Copy size={17}/></button>
  </div>;
}

export function OrderCard({ order, compact = false, headingLevel = 3 }: { order: Order; compact?: boolean; headingLevel?: 2 | 3 }) {
  const { lang, products, capabilities } = useStore();
  const [expanded, setExpanded] = useState(!compact);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <article className="form-panel order account-order">
    <div className="order-head">
      <div className="order-id"><Package size={22} aria-hidden="true"/>
        <div><Heading dir="ltr">{order.id}</Heading><time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleDateString(lang, { dateStyle: "medium" })}</time></div>
      </div>
      <span className="order-status"><CheckCircle2 size={17}/>{t(lang, "پرداخت آزمایشی موفق", "Simulated payment successful")}</span>
    </div>
    {(expanded ? order.lines : order.lines.slice(0, 2)).map((line) => {
      const p = products.find((item) => item.id === line.productId);
      const v = p?.variants.find((item) => item.id === line.variantId);
      return <div className="order-product" key={JSON.stringify([line.productId, line.variantId])}>
        <img src={p?.image ?? "/images/product-placeholder.svg"} alt="" width={60} height={56} loading="lazy"/>
        <div>{p ? <Link href={"/" + lang + "/product/" + p.slug}>{p.name[lang]}</Link> : line.productId}
          <small>{v?.label[lang] ?? line.variantId}</small></div>
        <b>× {line.quantity.toLocaleString(lang)}</b>
      </div>;
    })}
    <div className="order-total"><span>{t(lang, "مبلغ سفارش", "Order total")}</span><strong>{money(lang, order.total)}</strong></div>
    {expanded && capabilities.digitalDelivery && order.codes.map((c) => <DigitalCode name={c.name} code={c.code} key={c.code}/>)}
    <button type="button" className="secondary-button order-expand" aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)}>{t(lang, expanded ? "بستن جزئیات" : "جزئیات سفارش", expanded ? "Hide details" : "Order details")}
      <ChevronDown size={18} aria-hidden="true"/></button>
  </article>;
}
export function OrderList({ compact = false, headingLevel = 3 }: { compact?: boolean; headingLevel?: 2 | 3 }) {
  const { lang, orders, capabilities } = useStore();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return orders.length ? <div className="order-list">{(compact ? orders.slice(0,1) : orders)
    .map((order) => <OrderCard order={order} compact={compact} headingLevel={headingLevel} key={order.id}/>)}</div>
    : <div className="account-empty"><ShoppingBag size={38} aria-hidden="true"/><Heading>{t(lang, "هنوز سفارشی ثبت نشده", "No orders yet")}</Heading>
      <p>{capabilities.digitalDelivery?t(lang, "با خرید آزمایشی، سفارش‌ها و کدهای دیجیتال اینجا نمایش داده می‌شوند.", "Place a demo order to see it and its digital codes here."):t(lang,"سفارش‌های آزمایشی اینجا نمایش داده می‌شوند.","Your demo orders appear here.")}</p>
      <Link className="button" href={"/" + lang + "/shop"}>{t(lang, "مشاهده فروشگاه", "Browse store")}</Link></div>;
}
