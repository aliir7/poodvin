"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useStore } from "@/commerce/store-provider";
import { CartLines } from "./lines";
import { Empty } from "@/components/ui/empty";
import { t } from "@/lib/i18n";
import { Summary } from "./summary";
import { CouponField } from "./coupon";
import { useQuote } from "@/commerce/use-quote";

export function CartPage() {
  const { cart, lang, capabilities, ready, sessionError, coupon, busy } = useStore();
  const [couponDirty,setCouponDirty] = useState(false);
  const quoteState = useQuote(capabilities.coupon ? coupon : "", "", cart.length > 0);
  if (!capabilities.cart)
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
  if (!ready && sessionError) return null;
  if (!ready)
    return (
      <div className="container page">
        <p role="status">
          {t(lang, "در حال اتصال به فروشگاه…", "Connecting to the store…")}
        </p>
      </div>
    );
  return (
    <div className="container page cart-page">
      <h1>{t(lang, "سبد خرید", "Shopping cart")}</h1>
      {cart.length ? (
        <div className="split">
          <CartLines />
          <Summary quoteState={quoteState} couponField={<CouponField quoteState={quoteState} disabled={busy} onDirtyChange={setCouponDirty} />}>
            {capabilities.checkout && (couponDirty || (quoteState.result?.ok && quoteState.result.value.couponStatus === "invalid")
              ? <button type="button" className="button" disabled>{t(lang,"تسویه حساب","Checkout")}<ArrowUpRight size={19}/></button>
              : <Link className="button" href={"/"+lang+"/checkout"}>{t(lang,"تسویه حساب","Checkout")}<ArrowUpRight size={19}/></Link>) }
          </Summary>
        </div>
      ) : (
        <Empty fa="سبد خرید خالی است" en="Your cart is empty" />
      )}
    </div>
  );
}
