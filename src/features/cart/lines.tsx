"use client";
import Link from "next/link";
import { Plus, Minus, Trash2 } from "lucide-react";
import { money, t } from "@/lib/i18n";
import { useStore } from "@/commerce/store-provider";
export function CartLines() {
  const { cart, products, lang, qty, ready, busy, provider } = useStore();
  return (
    <div className="cart-lines">
      {cart.map((l) => {
        const p = products.find((x) => x.id === l.productId);
        const v = p?.variants.find((x) => x.id === l.variantId);

        return (
          <article
            className="cart-line"
            key={JSON.stringify([l.productId, l.variantId])}
          >
            <img
              src={p?.image ?? "/images/product-placeholder.svg"}
              alt={p?.name[lang] ?? l.productId}
              width={112}
              height={100}
            />
            <div className="line-info">
              {p ? (
                <Link href={"/" + lang + "/product/" + p.slug}>
                  {p.name[lang]}
                </Link>
              ) : (
                <span>{l.productId}</span>
              )}
              <small>
                {v?.label[lang] ?? l.variantId} ·{" "}
                {t(
                  lang,
                  p?.kind === "digital" ? "دیجیتال" : "فیزیکی",
                  p?.kind ?? "",
                )}
              </small>
              {provider === "demo" && v && (
                <strong>{money(lang, v.price * l.quantity)}</strong>
              )}
            </div>
            <div className="quantity">
              <button
                aria-label={t(lang, "کاهش تعداد", "Decrease quantity")}
                disabled={!ready || busy}
                onClick={() => qty(l.productId, l.variantId, l.quantity - 1)}
              >
                <Minus size={16} />
              </button>
              <span>{l.quantity.toLocaleString(lang)}</span>
              <button
                aria-label={t(lang, "افزایش تعداد", "Increase quantity")}
                disabled={
                  !ready ||
                  busy ||
                  (provider === "demo"
                    ? l.quantity >= (v?.stock ?? 0)
                    : l.quantity >= 9999)
                }
                onClick={() => qty(l.productId, l.variantId, l.quantity + 1)}
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              className="icon-btn"
              aria-label={t(lang, "حذف", "Remove")}
              disabled={!ready || busy}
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
