import { isFashion } from "@/config/theme";
import { publicMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { commerce } from "@/commerce";
import { t } from "@/lib/i18n";
import type { Locale } from "@/commerce/contracts";
import { ContactForm } from "@/features/information/contact-form";
import { Headphones, CircleHelp, Package, Mail } from "lucide-react";
export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const base = "/" + lang;
  const demo = commerce.provider === "demo";
  return <div className="container page information-page">
    <div className="info-breadcrumb"><Link href={base}>{t(lang,"خانه","Home")}</Link><span>/</span><span>{t(lang,"تماس با ما","Contact")}</span></div>
    <section className="info-heading"><h1>{t(lang,"تماس با ما","Contact us")}</h1><p>{demo&&isFashion?t(lang,"برای خرید آزمایشی، سایز و سفارش‌ها راهنمایی بگیرید.","Find help with demo orders and sizing."):demo ? t(lang,"برای خرید آزمایشی، سفارش‌ها و کدهای دیجیتال راهنمایی بگیرید.","Find help with demo orders and digital codes.") : t(lang,"برای خدمات واقعی و پیگیری سفارش با فروشگاه اصلی تماس بگیرید.","Contact the original merchant for real service and order support.")}</p></section>
    <div className="contact-layout">
      <div className="contact-links">
        {demo && <div className="info-card"><Mail size={28}/><div><h2>{t(lang,"ایمیل نمونه","Sample email")}</h2><p dir="ltr">support@poodvin.example</p><small>{t(lang,"صرفاً نمایشی؛ قابل ارسال نیست","Placeholder only; not a live inbox")}</small></div></div>}
        <Link className="info-card" href={base+"/help"}><CircleHelp size={28}/><div><h2>{t(lang,"سوالات متداول","FAQ")}</h2><p>{t(lang,"راهنمای انتخاب و خرید محصول","Shopping guidance")}</p></div></Link>
        {demo && <Link className="info-card" href={base+"/orders"}><Package size={28}/><div><h2>{t(lang,"پیگیری سفارش آزمایشی","Demo order history")}</h2><p>{t(lang,"مشاهده سفارش‌ها و کدهای نمونه","View orders and sample codes")}</p></div></Link>}
        <div className="info-card"><Headphones size={28}/><div><h2>{t(lang,"پشتیبانی","Support")}</h2><p>{demo ? t(lang,"این محیط پشتیبانی زنده ندارد.","This demo has no live support.") : t(lang,"اطلاعات تماس باید توسط فروشنده تنظیم شود.","Contact details must be configured by the merchant.")}</p></div></div>
      </div>
      {demo ? <ContactForm lang={lang}/> : <section className="form-panel"><h2>{t(lang,"اطلاعات تماس فروشنده","Merchant contact")}</h2><p>{t(lang,"در این قالب سرویس ارسال پیام مستقل پیاده‌سازی نشده است. لطفاً از کانال‌های فروشگاه متصل استفاده کنید.","This template does not have an independent messaging service. Use the connected merchant's support channels.")}</p><Link className="button" href={base+"/help"}>{t(lang,"راهنمای خرید","Shopping guide")}</Link></section>}
    </div>
  </div>;
}
export const generateMetadata = publicMetadata("contact");
