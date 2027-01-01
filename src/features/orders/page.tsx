"use client";
import { useStore } from "@/commerce/store-provider";
import { OrderList } from "./order-list";
import { t } from "@/lib/i18n";
import Link from "next/link";

export function OrdersPage() {
  const { lang, capabilities, ready, phone } = useStore();
  if (!capabilities.otpDemo) return <div className="container page"><p>{t(lang, "این قابلیت در فروشگاه متصل فعال نیست.", "This feature is not available for the connected store.")}</p></div>;
  return <div className="container page order-page">
    <div className="section-heading"><h1>{t(lang, "سفارش‌های آزمایشی", "Demo orders")}</h1>
      {phone && <Link className="secondary-button" href={"/" + lang + "/account#orders"}>{t(lang, "حساب کاربری", "My account")}</Link>}</div>
    <p className="demo-note">{t(lang, "این سفارش‌ها فقط تاریخچه آزمایشی همین مرورگر هستند؛ هیچ پرداخت واقعی انجام نشده است.", "These orders are the demo history of this browser, not real payments.")}</p>
    {ready ? <OrderList headingLevel={2}/> : <p role="status">{t(lang, "در حال بارگذاری…", "Loading…")}</p>}
  </div>;
}
