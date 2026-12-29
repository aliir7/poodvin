"use client";
import { useStore } from "@/commerce/store-provider";
import { ProductCard } from "@/features/products/card";
import { Empty } from "@/components/ui/empty";
import { t } from "@/lib/i18n";

export function WishlistPage() {
  const { lang, products, favorite, capabilities } = useStore();
  if (!capabilities.wishlist)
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
      <h1>{t(lang, "علاقه‌مندی‌ها", "Wishlist")}</h1>
      {favorite.length ? (
        <div className="product-grid">
          {products
            .filter((p) => favorite.includes(p.id))
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      ) : (
        <Empty fa="لیست علاقه‌مندی خالی است" en="Your wishlist is empty" />
      )}
    </div>
  );
}
