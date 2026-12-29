"use client";
import Link from "next/link";
import { Plus, Minus, Trash2 } from "lucide-react";
import { money, t } from "@/lib/i18n";
import { useStore } from "@/commerce/store-provider";
export function CartLines() {
  const { cart, products, lang, qty } = useStore();
  return (
    <div className="cart-lines">
      {cart.map((l) => {
        const p = products.find((x) => x.id === l.productId);
        const v = p?.variants.find((x) => x.id === l.variantId);
        if (!p || !v) return null;
        return (
          <article
            className="cart-line"
            key={JSON.stringify([l.productId, l.variantId])}
          >
            <img src={p.image} alt={p.name[lang]} width={112} height={100} />
            <div className="line-info">
              <Link href={"/" + lang + "/product/" + p.slug}>
                {p.name[lang]}
              </Link>
              <small>
                {v.label[lang]} ·{" "}
                {t(lang, p.kind === "digital" ? "دیجیتال" : "فیزیکی", p.kind)}
              </small>
              <strong>{money(lang, v.price * l.quantity)}</strong>
            </div>
            <div className="quantity">
              <button
                aria-label={t(lang, "کاهش تعداد", "Decrease quantity")}
                onClick={() => qty(l.productId, l.variantId, l.quantity - 1)}
              >
                <Minus size={16} />
              </button>
              <span>{l.quantity.toLocaleString(lang)}</span>
              <button
                aria-label={t(lang, "افزایش تعداد", "Increase quantity")}
                disabled={l.quantity >= v.stock}
                onClick={() => qty(l.productId, l.variantId, l.quantity + 1)}
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              className="icon-btn"
              aria-label={t(lang, "حذف", "Remove")}
              onClick={() => qty(l.productId, l.variantId, 0)}
            >
              <Trash2 size={18} />
            </button>
          </article>
        );
      })}
    </div>
  );
}
