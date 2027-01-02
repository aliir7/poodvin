"use client";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Category, Locale } from "@/commerce/contracts";
import { t } from "@/lib/i18n";
const slides = [
  {slug:"women", image:"hero-women", fa:"استایل، به روایت تو",en:"Style, in your own words",dFa:"کالکشن جدید پوشاک زنانه",dEn:"Discover the women's collection"},
  {slug:"men",image:"hero-men",fa:"وقار در هر برش",en:"Quiet confidence",dFa:"پوشاک مردانه با دوخت دقیق",dEn:"Explore considered menswear"},
  {slug:"accessories",image:"hero-accessories",fa:"جزئیات، امضای تو",en:"Details make the difference",dFa:"اکسسوری‌های منتخب",dEn:"Discover the accessories edit"},
];
export function FashionSlider({lang,categories,demo}:{lang:Locale;categories:Category[];demo:boolean}) {
 const [index,setIndex]=useState(0);
 const start=useRef<number|null>(null);
 const slide=slides[index];
 const move=(delta:number)=>setIndex(i=>(i+delta+slides.length)%slides.length);
 const category=categories.find(c=>c.slug===slide.slug);
 const Previous=lang==="fa"?ChevronRight:ChevronLeft;
 const Next=lang==="fa"?ChevronLeft:ChevronRight;
 return <section className="fashion-hero" aria-label={t(lang,"کالکشن‌ها","Collections")}
  onTouchStart={e=>{start.current=e.touches[0]?.clientX??null}} onTouchEnd={e=>{const x=e.changedTouches[0]?.clientX;if(start.current!==null&&x!==undefined&&Math.abs(x-start.current)>50)move((x-start.current>0? -1:1)*(lang==="fa"?-1:1));start.current=null;}}>
   <div className="fashion-hero-copy">
    <div aria-live="polite"><h1>{t(lang,slide.fa,slide.en)}</h1><p>{t(lang,slide.dFa,slide.dEn)}</p></div>
    <Link className="fashion-cta" href={"/"+lang+(category?"/category/"+category.slug:"/shop")}>{t(lang,"مشاهده کالکشن","View collection")} <ArrowUpRight size={20}/></Link>
    <div className="fashion-dots" role="group" aria-label={t(lang,"انتخاب اسلاید","Choose slide")}>
     {slides.map((s,i)=><button key={s.slug} type="button" aria-label={t(lang,s.dFa,s.dEn)} aria-current={index===i?"true":undefined} onClick={()=>setIndex(i)}><span/></button>)}
    </div>
   </div>
   <div className="fashion-hero-art"><img key={slide.slug} src={demo?"/images/fashion/"+slide.image+".webp":category?.image??"/images/fashion/"+slide.image+".webp"} alt={t(lang,slide.dFa,slide.dEn)} width={512} height={512} fetchPriority="high"/></div>
   <button type="button" className="fashion-slide-prev" aria-label={t(lang,"اسلاید قبلی","Previous slide")} onClick={()=>move(-1)}><Previous/></button>
   <button type="button" className="fashion-slide-next" aria-label={t(lang,"اسلاید بعدی","Next slide")} onClick={()=>move(1)}><Next/></button>
 </section>;
}
