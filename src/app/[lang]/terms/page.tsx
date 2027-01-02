import Link from "next/link";
import { FileText, ShoppingBag, Truck, KeyRound, ShieldCheck } from "lucide-react";
import { publicMetadata } from "@/lib/seo/metadata";
import { commerce } from "@/commerce";
import { t } from "@/lib/i18n";
import type { Locale } from "@/commerce/contracts";
export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const demo = commerce.provider === "demo";
  const sections = [
    { id:"usage", Icon:FileText, title:t(lang,"شرایط استفاده","Terms of use"), text:demo
      ? t(lang,"این محیط یک دموی فروشگاهی است. قیمت‌ها، سفارش‌ها و حساب‌ها آزمایشی هستند. از اطلاعات شخصی واقعی استفاده نکنید.","This is a storefront demo. Prices, orders and accounts are simulated. Do not enter real personal data.")
      : t(lang,"شرایط استفاده و هویت فروشنده باید پیش از انتشار توسط فروشنده تکمیل شود.","The merchant must complete the terms of use and business identity before publication.") },
    { id:"payment", Icon:ShoppingBag, title:t(lang,"ثبت سفارش و پرداخت","Orders and payment"), text:demo
      ? t(lang,"درگاه آزمایشی صرفاً نتیجه موفق یا ناموفق را شبیه‌سازی می‌کند. مبلغی از حساب بانکی شما کسر نمی‌شود.","The test gateway simulates success or failure. No funds are deducted from your bank account.")
      : t(lang,"شرایط سفارش و پرداخت توسط فروشنده تعیین می‌شود. نتیجه پرداخت فقط با تأیید سرور فروشگاه معتبر است.","The merchant determines order and payment terms. Payment is valid only after backend verification.") },
    { id:"shipping", Icon:Truck, title:t(lang,"ارسال، لغو و بازگشت","Shipping, cancellation and returns"), text:t(lang,"شرایط و هزینه‌های واقعی ارسال، لغو و مرجوعی باید توسط فروشنده درج شود. در دمو هیچ کالایی واقعاً ارسال نمی‌شود.","The merchant must specify actual shipping, cancellation and return policies and costs. Demo items are not shipped.") },
    { id:"digital", Icon:KeyRound, title:t(lang,"محصولات دیجیتال","Digital products"), text:demo
      ? t(lang,"کدهای DEMO صرفاً نمونه و غیرقابل استفاده در سرویس‌های واقعی هستند.","DEMO codes are samples and cannot be redeemed in real services.")
      : t(lang,"شرایط تحویل و استفاده از محصولات دیجیتال باید توسط ارائه‌دهنده محصول مشخص شود.","Digital delivery and usage terms must be specified by the product provider.") },
    { id:"privacy", Icon:ShieldCheck, title:t(lang,"حریم خصوصی","Privacy"), text:demo
      ? t(lang,"تاریخچه آزمایشی در مرورگر ذخیره می‌شود. پروفایل و نشانی نمونه بر اساس شماره واردشده نگهداری می‌شوند. با پاک کردن داده‌های سایت می‌توانید آن‌ها را حذف کنید. فرم تماس پیامی ارسال نمی‌کند.","Demo history stays in this browser. Sample profiles and addresses are stored per entered number. Clear site data to remove them. The sample contact form does not send a message.")
      : t(lang,"سیاست حفظ و پردازش داده‌های مشتری باید توسط فروشنده و ارائه‌دهنده بک‌اند اعلام شود. این متن جایگزین سیاست تجاری واقعی نیست.","The merchant and backend provider must publish their customer data policy. This text is not a substitute for actual commercial terms.") },
  ].filter(s=>s.id!=="digital"||commerce.capabilities.digitalDelivery);
  return <div className="container page information-page">
    <div className="info-breadcrumb"><Link href={"/"+lang}>{t(lang,"خانه","Home")}</Link><span>/</span><span>{t(lang,"قوانین و مقررات","Terms")}</span></div>
    <section className="info-heading"><h1>{t(lang,"قوانین و مقررات","Terms and conditions")}</h1><p>{t(lang,"پیش‌نویس نمونه برای قالب؛ لازم است فروشنده پیش از عرضه واقعی آن را تکمیل و بررسی کند.","Sample template draft. The merchant must complete and review it before a commercial launch.")}</p></section>
    <div className="terms-layout"><aside className="form-panel terms-index"><h2>{t(lang,"فهرست مطالب","Contents")}</h2><nav aria-label={t(lang,"فهرست قوانین","Terms contents")}>{sections.map(({id,title}) => <a href={"#"+id} key={id}>{title}</a>)}</nav></aside>
      <article className="form-panel terms-body">{sections.map(({id,Icon,title,text}) => <section key={id} id={id}><h2><Icon size={24}/>{title}</h2><p>{text}</p></section>)}</article>
    </div>
  </div>;
}
export const generateMetadata = publicMetadata("terms");
