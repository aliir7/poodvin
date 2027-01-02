import { isFashion, themeHero, themeAccountImage } from "@/config/theme";
import { publicMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { Shirt, ShoppingBag, ArrowUpRight, Gamepad2, KeyRound, ShieldCheck, Layers3, Monitor, Globe2 } from "lucide-react";
import { commerce } from "@/commerce";
import { t } from "@/lib/i18n";
import type { Locale } from "@/commerce/contracts";
export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const demo = commerce.provider === "demo";
  return <div className="container page information-page">
    <div className="info-breadcrumb"><Link href={"/"+lang}>{t(lang,"خانه","Home")}</Link><span>/</span><span>{t(lang,"درباره ما","About")}</span></div>
    <section className="about-hero info-geometric">
      <div className="about-copy">
        <h1>{t(lang,"درباره پودوین","About Poodvin")}</h1>
        <p>{isFashion ? t(lang,"هندسه دوخت، روایت استایل شما؛ پوشاک و اکسسوری با برش‌های مدرن و پالت گرم.","The geometry of tailoring. Discover considered clothing and accessories in a warm palette.") : demo ? t(lang,"تجربه‌ای فراتر از بازی؛ تجهیزات و بازی‌های دیجیتال را در یک فروشگاه مدرن و دوزبانه کشف کنید.","Beyond the game. Discover gaming gear and digital titles in a modern bilingual storefront.")
          : t(lang,"پودوین بستری منعطف برای فروش آنلاین با کاتالوگ متصل به فروشگاه شماست.","Poodvin is a flexible online storefront connected to your store catalog.")}</p>
        <Link className="button" href={"/"+lang+"/shop"}>{t(lang,"مشاهده فروشگاه","Browse store")}<ArrowUpRight size={19}/></Link>
      </div>
      <div className="about-visual"><img src={themeHero} alt="" width={750} height={500}/></div>
    </section>
    <div className="info-cards">
      {(demo && isFashion ? [[Shirt,"پوشاک زنانه و مردانه","Women and men","برش و دوخت دقیق","Considered tailoring"],[ShoppingBag,"اکسسوری","Accessories","جزئیات استایل","Finishing details"],[ShieldCheck,"پرداخت آزمایشی","Demo purchase","بدون پرداخت واقعی","No real payment"]] : demo ? [[Gamepad2,"تجهیزات گیمینگ","Gaming gear","کنسول، هدست و لوازم بازی","Consoles, headsets and gaming accessories"],
        [KeyRound,"محصول دیجیتال","Digital products","کدهای نمونه پس از خرید آزمایشی","Sample codes after a demo purchase"],
        [ShieldCheck,"پرداخت آزمایشی","Demo purchase","بدون جابه‌جایی وجه واقعی","No real money changes hands"]]
        : [[Layers3,"فروشگاه قابل تنظیم","Customizable storefront","کاتالوگ متصل","Connected catalog"],
        [Monitor,"طراحی واکنش‌گرا","Responsive design","مناسب موبایل و دسکتاپ","Mobile and desktop"],
        [Globe2,"دو زبان","Two languages","فارسی و انگلیسی","Persian and English"]]).map(([Icon,fa,en,dfa,den]) => {
          const I = Icon as typeof Gamepad2; return <article className="info-card" key={String(fa)}><I size={30}/><div><h2>{t(lang,String(fa),String(en))}</h2><p>{t(lang,String(dfa),String(den))}</p></div></article>;
        })}
    </div>
    <section className="info-about-detail"><h2>{t(lang,"از انتخاب تا تحویل","From selection to delivery")}</h2><p>{isFashion&&demo ? t(lang,"در این دمو سایز و رنگ را انتخاب کنید و فرایند سفارش و پرداخت آزمایشی را تجربه کنید.","Choose a size and color and try the simulated checkout.") : demo ? t(lang,"در این دمو می‌توانید تجهیزات فیزیکی و بازی‌های دیجیتال را در یک سبد قرار دهید. سفارش‌های آزمایشی و کدهای نمونه در همین مرورگر قابل مشاهده‌اند. پودوین قالبی مستقل از بک‌اند برای صنایع مختلف است.","Try physical gear and digital games in one cart. Demo order history and sample codes stay in this browser. Poodvin is a backend-independent template for different industries.")
      : t(lang,"اطلاعات کالا در کاتالوگ متصل نمایش داده می‌شود. امکانات خرید و خدمات به قابلیت‌های فروشگاه بستگی دارند.","Product details come from the connected catalog. Shopping and services depend on the store's capabilities.")}</p>
      <Link className="secondary-button" href={"/"+lang+"/help"}>{t(lang,"سوالات متداول","Frequently asked questions")}</Link></section>
  </div>;
}
export const generateMetadata = publicMetadata("about");
