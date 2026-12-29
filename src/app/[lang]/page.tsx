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
  const base = "/" + lang;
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
            <img
              src="/images/hero.webp"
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
        <svg
          className="hero-ribbon"
          viewBox="0 0 1440 150"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wave" x1="0" x2="1" y1="0" y2="0.2">
              <stop stopColor="#0d3ca4" />
              <stop offset=".31" stopColor="#1473ff" />
              <stop offset=".61" stopColor="#1730ab" />
              <stop offset=".86" stopColor="#0eb5fc" />
              <stop offset="1" stopColor="#adf42a" />
            </linearGradient>
          </defs>
          <path fill="url(#wave)" d="M0 16 C445 315 878 -59 1440 93 V150 H0Z" />
          <path fill="#102457" d="M0 75 C464 244 950 -51 1440 117 V150 H0Z" />
          <path fill="var(--bg)" d="M0 56 C490 296 950 -15 1440 112 V151 H0Z" />
          <path
            fill="none"
            stroke="url(#wave)"
            strokeWidth="1.5"
            d="M0 112 C545 240 993 8 1440 132"
          />
        </svg>
      </section>
      <section className="container category-section">
        <SectionTitle fa="دسته‌بندی‌ها" en="Categories" href="/shop" />
        <div className="category-grid">
          {categories.map((c) => (
            <Link
              className="category-card"
              key={c.slug}
              href={base + "/category/" + c.slug}
            >
              <img src={c.image} alt="" width={300} height={220} />
              <div>
                <span>{c.name[lang]}</span>
                <ArrowUpRight size={19} />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="container product-section">
        <SectionTitle
          fa="تجهیزات گیمینگ"
          en="Gaming gear"
          href="/shop?kind=physical"
        />
        <div className="product-grid">
          {products
            .filter((p) => p.kind === "physical")
            .slice(0, 8)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
      <section className="container digital-section">
        <SectionTitle
          fa="بازی‌های دیجیتال"
          en="Digital games"
          href="/shop?kind=digital"
        />
        <div className="product-grid">
          {products
            .filter((p) => p.kind === "digital")
            .slice(0, 8)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
      {commerce.provider === "demo" && (
        <section className="container">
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
