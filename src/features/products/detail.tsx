"use client";
import { isFashion } from "@/config/theme";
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
  const [galleryIndex,setGalleryIndex]=useState(0);
  const gallery=[...new Set([p.image,...(p.gallery??[])])];
  const colors=[...new Map(p.variants.flatMap(v=>v.color?[[v.color.id,v.color] as const]:[])).values()];
  const sizes=[...new Set(p.variants.flatMap(v=>v.size?[v.size]:[]))];
  const options=isFashion&&sizes.length>0&&colors.length>0;
  const setColor=(color:string)=>{const match=p.variants.find(v=>v.color?.id===color&&v.size===variant.size)??p.variants.find(v=>v.color?.id===color);if(match){setId(match.id);setGalleryIndex(0)}};
  const related = products
    .filter((x) => x.id !== p.id && (isFashion?x.category===p.category:x.kind === p.kind))
    .slice(0, 4);
  return (
    <div className="container page detail-page">
      <div className="detail">
        <div className={isFashion?"fashion-gallery":"gaming-detail-wrapper"}>
        <div
          className="detail-image"
          data-kind={p.kind}
          data-edition={p.edition}
        >
          <img
            src={isFashion?(galleryIndex===0?variant.image??gallery[0]:gallery[galleryIndex]):p.image}
            alt={p.name[lang]}
            width={640}
            height={560}
            fetchPriority="high"
          />
        </div>
        {isFashion&&gallery.length>1&&<div className="fashion-thumbs" role="group" aria-label={t(lang,"گالری تصاویر","Product gallery")}>{gallery.map((src,i)=><button type="button" aria-pressed={galleryIndex===i} aria-label={t(lang,"تصویر ","Image ")+(i+1)} key={src} onClick={()=>setGalleryIndex(i)}><img src={src} alt="" width={74} height={74}/></button>)}</div>}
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
          {!isFashion&&<p className="muted">{p.platform}</p>}
          <p>{p.description[lang]}</p>
          {options ? <>
          <span id="color-label">{t(lang,"رنگ","Color")}</span><div role="group" aria-labelledby="color-label" className="fashion-option-group">{colors.map(c=><button type="button" key={c.id} aria-pressed={variant.color?.id===c.id} onClick={()=>setColor(c.id)}><span className="fashion-color-chip" style={{backgroundColor:c.hex}}/>{c.label[lang]}</button>)}</div>
          <span id="size-label">{t(lang,"سایز","Size")}</span><div role="group" aria-labelledby="size-label" className="fashion-option-group">{sizes.map(size=>{const v=p.variants.find(x=>x.size===size&&x.color?.id===variant.color?.id);return <button type="button" key={size} disabled={!v} aria-pressed={variant.size===size} onClick={()=>v&&setId(v.id)}>{size}{v?.stock===0?" · "+t(lang,"ناموجود","Sold out"):""}</button>})}</div>
          {sizes.some(s=>s!=="One Size")&&<details className="fashion-size-guide"><summary>{t(lang,"راهنمای سایز (نمونه)","Size guide (demo)")}</summary><p>{t(lang,"اندازه‌های نمونه بدن به سانتی‌متر؛ برای کالای واقعی نیازمند اندازه‌گیری فروشنده است.","Illustrative body measurements in cm; verify against the actual merchant sizing.")}</p><table><thead><tr><th>{t(lang,"سایز","Size")}</th><th>{t(lang,"سینه","Chest")}</th><th>{t(lang,"کمر","Waist")}</th></tr></thead><tbody>{["S","M","L","XL"].map((s,i)=><tr key={s}><th scope="row">{s}</th><td>{88+i*6}–{93+i*6}</td><td>{72+i*6}–{77+i*6}</td></tr>)}</tbody></table></details>}
          {p.material&&<p>{t(lang,"جنس: ","Material: ")}{p.material[lang]}</p>}
          </> : <>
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
          </>}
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
