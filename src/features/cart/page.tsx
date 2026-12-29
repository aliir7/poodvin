"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useStore } from "@/commerce/store-provider";
import { CartLines } from "./lines";
import { Empty } from "@/components/ui/empty";
import { t } from "@/lib/i18n";
import { Summary } from "./summary";

export function CartPage() {
  const { cart, lang, capabilities } = useStore();
  return (
    <div className="container page">
      <h1>{t(lang, "سبد خرید", "Shopping cart")}</h1>
      {cart.length ? (
        <div className="split">
          <CartLines />
          <Summary>
            {capabilities.checkout && (
              <Link className="button" href={"/" + lang + "/checkout"}>
                {t(lang, "تسویه حساب", "Checkout")}
                <ArrowUpRight size={19} />
              </Link>
            )}
          </Summary>
        </div>
      ) : (
        <Empty fa="سبد خرید خالی است" en="Your cart is empty" />
      )}
    </div>
  );
}
