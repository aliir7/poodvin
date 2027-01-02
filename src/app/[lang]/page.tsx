import { isFashion } from "@/config/theme";
import { FashionHome } from "@/themes/fashion/home";
import { publicMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { commerce } from "@/commerce";
import type { Locale } from "@/commerce/contracts";
import { t } from "@/lib/i18n";
import { ProductCard } from "@/features/products/card";
import { SectionTitle } from "@/components/ui/section-title";
export default async function Home({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const [products, categories] = await Promise.all([
    commerce.products(),
    commerce.categories(),
  ]);
  if (isFashion) return <FashionHome lang={lang} products={products} categories={categories} demo={commerce.provider==="demo"}/>;
  const base = "/" + lang;
  const physical = products.filter((p) => p.kind === "physical").slice(0, 8);
  const digital = products.filter((p) => p.kind === "digital").slice(0, 8);
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">
              <span /> {t(lang, "فروشگاه گیمینگ پودوین", "POODVIN GAMING")}
            </div>
            <h1>
              {t(lang, "بازی را", "Play")}
              <br />
              <em>{t(lang, "از نو تعریف کن.", "beyond limits.")}</em>
            </h1>
            <p>
              {t(
                lang,
                "از کیبورد و هدست تا بازی‌های دیجیتال، هر چیزی که برای ستاپ بعدی‌ات می‌خواهی اینجاست.",
                "Performance gear, digital games and everything you need to elevate your setup.",
              )}
            </p>
            <div className="hero-actions">
              <Link href={base + "/shop"} className="button">
                {t(lang, "ورود به فروشگاه", "Explore the store")}
                <ArrowUpRight size={20} />
              </Link>
              <Link
                href={base + "/shop?kind=digital"}
                className="secondary-button"
              >
                {t(lang, "بازی‌های دیجیتال", "Digital games")}
                <ChevronLeft size={17} />
              </Link>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-frame" aria-hidden="true" />
            <img
              src="/images/hero.webp"
              srcSet="/images/hero-mobile.webp 640w, /images/hero.webp 1250w"
              sizes="(max-width: 700px) 100vw, (max-width: 1100px) 60vw, 680px"
              alt={t(
                lang,
                "دسته بازی با نور آبی",
                "Gaming controller with blue lighting",
              )}
              width={1250}
              height={833}
              fetchPriority="high"
            />
          </div>
        </div>
        <div className="hero-cut" aria-hidden="true" />
      </section>
      {categories.length > 0 && (
        <section className="container category-section">
          <SectionTitle fa="دسته‌بندی‌ها" en="Categories" href="/shop" />
          <div className="category-grid">
            {categories.map((c) => (
              <Link
                className="category-card"
                key={c.slug}
                href={base + "/category/" + c.slug}
                prefetch={false}
              >
                <img
                  src={c.image}
                  alt=""
                  width={300}
                  height={220}
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <span>{c.name[lang]}</span>
                  <ArrowUpRight size={19} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {physical.length > 0 && (
        <section className="container product-section">
          <SectionTitle
            fa="تجهیزات گیمینگ"
            en="Gaming gear"
            href="/shop?kind=physical"
          />
          <div className="product-grid">
            {physical.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
      {digital.length > 0 && (
        <section className="digital-band">
          <div className="container digital-section">
            <SectionTitle
              fa="بازی‌های دیجیتال"
              en="Digital games"
              href="/shop?kind=digital"
            />
            <div className="product-grid">
              {digital.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
      {commerce.provider === "demo" && (
        <section className="container campaign-section">
          <div className="campaign">
            <div>
              <span className="eyebrow">
                {t(lang, "هدست بی‌سیم نوا", "NOVA WIRELESS")}
              </span>
              <h2>{t(lang, "صدای هر قدم را بشنو.", "Hear every step.")}</h2>
              <Link className="button" href={base + "/product/nova-headset"}>
                {t(lang, "مشاهده هدست نوا", "Explore Nova")}
                <ArrowUpRight size={18} />
              </Link>
            </div>
            <img
              src="/images/headset.webp"
              alt={t(lang, "هدست گیمینگ", "Gaming headset")}
              width={440}
              height={360}
              loading="lazy"
            />
          </div>
        </section>
      )}
    </>
  );
}

export const generateMetadata = publicMetadata("");
