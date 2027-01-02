"use client";
import { isFashion } from "@/config/theme";
import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import type { Product } from "@/commerce/contracts";
import { money, t } from "@/lib/i18n";
import { useStore } from "@/commerce/store-provider";
export function ProductCard({
  product: p,
  headingLevel = 3,
}: {
  product: Product;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const { lang, toggle, favorite, add, ready, capabilities, busy, provider } =
    useStore();
  return (
    <article
      className="product-card"
      data-kind={p.kind}
      data-edition={p.edition}
    >
      <Link
        className="product-visual"
        href={"/" + lang + "/product/" + p.slug}
        prefetch={false}
      >
        <img
          src={p.image}
          alt={p.name[lang]}
          decoding="async"
          loading="lazy"
          width={360}
          height={300}
        />
        {!isFashion && <span className="kind-tag">
          {t(
            lang,
            p.kind === "digital" ? "دیجیتال" : "فیزیکی",
            p.kind === "digital" ? "Digital" : "Physical",
          )}
        </span>}
        {p.edition === "deluxe" && <span className="edition-tag">Deluxe</span>}
      </Link>
      {capabilities.wishlist && (
        <button
          className="favorite"
          aria-label={t(lang, "علاقه‌مندی", "Wishlist") + " · " + p.name[lang]}
          aria-pressed={favorite.includes(p.id)}
          disabled={!ready || busy}
          onClick={() => toggle(p.id)}
        >
          <Heart
            size={19}
            fill={favorite.includes(p.id) ? "currentColor" : "none"}
          />
        </button>
      )}
      <div className="product-info">
        {!isFashion && <small dir="ltr">{p.platform}</small>}
        <Link href={"/" + lang + "/product/" + p.slug} prefetch={false}>
          <Heading>{p.name[lang]}</Heading>
        </Link>
        {isFashion && <div className="fashion-swatches" aria-label={t(lang,"رنگ‌ها","Colors")}>{[...new Map(p.variants.flatMap(v=>v.color?[[v.color.id,v.color] as const]:[])).values()].map(c=><span key={c.id} title={c.label[lang]} style={{backgroundColor:c.hex}}/>)}</div>}
        <div className="price-row">
          <strong>{money(lang, p.price)}</strong>
          {capabilities.cart && !isFashion && (
            <button
              className="square-button"
              aria-label={
                t(lang, "افزودن به سبد", "Add to cart") + " · " + p.name[lang]
              }
              onClick={() => add(p.id, p.variants[0].id)}
              disabled={
                !ready || busy || (provider === "demo" && !p.variants[0]?.stock)
              }
            >
              <Plus size={21} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
