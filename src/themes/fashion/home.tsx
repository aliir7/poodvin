import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category, Locale, Product } from "@/commerce/contracts";
import { t } from "@/lib/i18n";
import { ProductCard } from "@/features/products/card";
import { FashionSlider } from "./slider";
import { SectionTitle } from "@/components/ui/section-title";
export function FashionHome({lang, products, categories, demo}: {lang:Locale; products:Product[]; categories:Category[]; demo:boolean}) {
  const base = "/" + lang;
  const picks = products.slice(4, 8);
  return <>
    <FashionSlider lang={lang} categories={categories} demo={demo}/>
    <section className="container fashion-collections">
      <div className="fashion-category-grid">
        {categories.slice(0, 3).map(c => <Link key={c.slug} className="couture-frame fashion-category" href={base+"/category/"+c.slug}>
          <img src={c.image} alt="" width={512} height={512} loading="lazy"/>
          <span>{c.name[lang]} <ArrowUpRight size={18}/></span>
        </Link>)}
      </div>
      {demo && <Link href={base+"/shop"} className="fashion-season couture-frame"><img src="/images/fashion/campaign.webp" alt="" width={512} height={512} loading="lazy"/><div><h2>{t(lang,"کالکشن پاییز و زمستان","Autumn / Winter")}</h2><span>{t(lang,"مشاهده کالکشن","Explore collection")} <ArrowUpRight size={18}/></span></div></Link>}
    </section>
    <section className="container product-section fashion-products"><SectionTitle fa="تازه‌ترین‌ها" en="New arrivals" href="/shop"/><div className="product-grid">{products.slice(0,4).map(p=><ProductCard key={p.id} product={p}/>)}</div></section>
    <section className="container fashion-story">
      <Link href={base+"/about"} className="fashion-story-banner couture-frame"><div><h2>{t(lang,"هندسه دوخت، امضای استایل پودوین","The geometry of tailoring")}</h2><span className="secondary-button">{t(lang,"داستان پودوین","Our story")} <ArrowUpRight size={18}/></span></div><img src="/images/fashion/fabric.webp" alt="" loading="lazy" width={512} height={512}/></Link>
    </section>
    {picks.length>0 && <section className="container product-section fashion-products"><SectionTitle fa="منتخب پودوین" en="The Poodvin edit" href="/shop"/><div className="product-grid">{picks.map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}
  </>;
}
