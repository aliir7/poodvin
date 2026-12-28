import Link from "next/link";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { commerce } from "@/commerce";
import type { Locale } from "@/commerce/contracts";
import { t } from "@/lib/i18n";
import { ProductCard, SectionTitle } from "@/components/store";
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
        <div className="hero-shape" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">
              <span /> {t(lang, "نسل بعدی تجربه بازی", "NEXT LEVEL GAMING")}
            </div>
            <h1>
              {t(lang, "بازی را", "Play")}
              <br />
              <em>{t(lang, "از نو تعریف کن.", "beyond limits.")}</em>
            </h1>
            <p>
              {t(
                lang,
                "تجهیزات حرفه‌ای، بازی‌های دیجیتال و هرآنچه برای ساختن تجربه‌ای متفاوت نیاز داری.",
                "Performance gear, digital games and everything you need to elevate your setup.",
              )}
            </p>
            <div className="hero-actions">
              <Link href={base + "/shop"} className="button">
                {t(lang, "کشف فروشگاه", "Explore the store")}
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
              width={960}
              height={680}
              fetchPriority="high"
            />
          </div>
        </div>
      </section>
      <section className="container category-section">
        <SectionTitle
          fa="دنیای بازی خودت را بساز"
          en="Build your world"
          href="/shop"
        />
        <div className="category-grid">
          {categories.map((c, i) => (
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
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
      <section className="container">
        <div className="campaign">
          <div>
            <span className="eyebrow">
              {t(lang, "آماده مرحله بعد؟", "READY FOR THE NEXT LEVEL?")}
            </span>
            <h2>
              {t(
                lang,
                "هر لحظه، یک تجربه تازه.",
                "Every moment, a new experience.",
              )}
            </h2>
            <Link className="button" href={base + "/category/headsets"}>
              {t(lang, "مشاهده هدست‌ها", "Explore headsets")}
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
    </>
  );
}
