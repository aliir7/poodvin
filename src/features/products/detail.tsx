"use client";
import { useState } from "react";
import { ShoppingBag, Heart } from "lucide-react";
import type { Product } from "@/commerce/contracts";
import { useStore } from "@/commerce/store-provider";
import { ProductCard } from "./card";
import { money, t } from "@/lib/i18n";

export function Detail({ product: p }: { product: Product }) {
  const {
    lang,
    add,
    toggle,
    favorite,
    products,
    ready,
    capabilities,
    busy,
    provider,
  } = useStore();
  const [id, setId] = useState(p.variants[0].id);
  const variant = p.variants.find((v) => v.id === id)!;
  const related = products
    .filter((x) => x.id !== p.id && x.kind === p.kind)
    .slice(0, 4);
  return (
    <div className="container page detail-page">
      <div className="detail">
        <div
          className="detail-image"
          data-kind={p.kind}
          data-edition={p.edition}
        >
          <img
            src={p.image}
            alt={p.name[lang]}
            width={640}
            height={560}
            fetchPriority="high"
          />
        </div>
        <div className="detail-copy">
          <span className="kind-tag static">
            {t(
              lang,
              p.kind === "digital" ? "تحویل دیجیتال" : "ارسال فیزیکی",
              p.kind === "digital" ? "Digital delivery" : "Physical shipping",
            )}
          </span>
          <h1>{p.name[lang]}</h1>
          <p className="muted">{p.platform}</p>
          <p>{p.description[lang]}</p>
          <span id="edition-label">
            {t(lang, "انتخاب نسخه", "Choose edition")}
          </span>
          <div
            className="variants"
            role="group"
            aria-labelledby="edition-label"
          >
            {p.variants.map((v) => (
              <button
                key={v.id}
                aria-pressed={id === v.id}
                className={id === v.id ? "selected" : ""}
                onClick={() => setId(v.id)}
              >
                {v.label[lang]}
              </button>
            ))}
          </div>
          {provider !== "demo" && (
            <p className="muted">
              {t(
                lang,
                "قیمت و موجودی در زمان ساخت کاتالوگ",
                "Price and availability at catalog build time",
              )}
            </p>
          )}
          <p className="stock" data-available={variant.stock > 0}>
            {variant.stock
              ? t(lang, "موجود در انبار", "In stock")
              : t(lang, "ناموجود", "Out of stock")}
          </p>
          <strong className="detail-price">{money(lang, variant.price)}</strong>
          <div className="hero-actions">
            {capabilities.cart && (
              <button
                className="button"
                disabled={
                  !ready || busy || (provider === "demo" && !variant.stock)
                }
                onClick={() => add(p.id, id)}
              >
                <ShoppingBag size={20} />
                {t(lang, "افزودن به سبد", "Add to cart")}
              </button>
            )}
            {!capabilities.cart && p.purchaseUrl && (
              <a className="button" href={p.purchaseUrl} rel="noreferrer">
                <ShoppingBag size={20} />
                {t(lang, "مشاهده در فروشگاه اصلی", "View at original store")}
              </a>
            )}
            {capabilities.wishlist && (
              <button
                className="secondary-button"
                aria-label={t(lang, "علاقه‌مندی", "Wishlist")}
                disabled={!ready || busy}
                aria-pressed={favorite.includes(p.id)}
                onClick={() => toggle(p.id)}
              >
                <Heart
                  size={20}
                  fill={favorite.includes(p.id) ? "currentColor" : "none"}
                />
              </button>
            )}
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <>
          <h2 className="related-title">
            {t(lang, "محصولات مرتبط", "Related products")}
          </h2>
          <div className="product-grid">
            {related.map((x) => (
              <ProductCard key={x.id} product={x} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
