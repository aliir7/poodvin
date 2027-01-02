"use client";
import { isFashion } from "@/config/theme";
import Link from "next/link";
import { useState } from "react";
import { Search, Plus, Headphones } from "lucide-react";
import { t } from "@/lib/i18n";
import { searchKey } from "@/lib/input";
import type { Locale, Localized } from "@/commerce/contracts";
type FaqItem = { category: string; question: Localized; answer: Localized };
const entry = (category: string, qfa: string, qen: string, afa: string, aen: string): FaqItem => ({category,question:{fa:qfa,en:qen},answer:{fa:afa,en:aen}});
const demoItems = [
  entry("order","چگونه سفارش آزمایشی ثبت کنم؟","How do I place a demo order?","کالا و نسخه را انتخاب کنید؛ در صورت وجود کالای فیزیکی نشانی نمونه وارد کنید. نتیجه درگاه آزمایشی را انتخاب کنید؛ وجهی منتقل نمی‌شود.","Choose a product and edition, provide a sample address for physical gear, and select the simulated gateway outcome. No money changes hands."),
  entry("payment","چگونه از کد تخفیف استفاده کنم؟","How do I apply a discount?","کد POOD10 را در سبد یا تسویه حساب وارد و اعمال کنید؛ ۱۰٪ از قیمت کالاها پیش از هزینه ارسال کم می‌شود.","Enter POOD10 in the cart or checkout and apply it. It takes 10% off items before shipping."),
  entry("payment","اگر پرداخت ناموفق شود چه کنم؟","What if the test payment fails?","سبد خرید باقی می‌ماند. نتیجه درگاه آزمایشی را روی موفق تنظیم کنید و دوباره امتحان کنید.","The cart remains. Set the test gateway outcome to success and retry."),
  entry("delivery","آیا کالا واقعاً ارسال می‌شود؟","Will products actually be shipped?","خیر؛ این محیط فقط خرید و هزینه ارسال نمونه را شبیه‌سازی می‌کند.","No. This storefront simulates the order and shipping cost."),
  entry("delivery","کد دیجیتال را کجا پیدا کنم؟","Where can I find digital codes?","پس از پرداخت آزمایشی موفق، کدهای نمونه در صفحه سفارش‌ها یا کدهای دیجیتال حساب قابل مشاهده و کپی هستند.","After a successful test payment, sample codes can be viewed and copied in Orders or the account's Digital codes section."),
  entry("account","برای ورود پیامک دریافت می‌کنم؟","Will I receive an SMS?","خیر. با شماره نمونه ۰۹۱۲۰۰۰۰۰۰۰ و کد 123456 مسیر ورود را آزمایش کنید.","No. Use sample number 09120000000 and code 123456 to try the sign-in flow."),
  entry("account","اطلاعات حساب و سفارش‌ها کجا ذخیره می‌شود؟","Where are account details and orders saved?","اطلاعات نمونه فقط در مرورگر شما ذخیره می‌شوند. پروفایل و آدرس بر اساس شماره نمونه، سفارش‌ها و علاقه‌مندی‌ها به‌عنوان تاریخچه دمو همین مرورگر نگهداری می‌شوند.","Sample data stays in your browser. Profiles and addresses are per sample number; orders and favorites are browser demo history."),
];
const connectedItems = [
  entry("order","قیمت و موجودی چگونه به‌روز می‌شود؟","How are prices and stock updated?","کاتالوگ در زمان ساخت دریافت می‌شود. برای قیمت و موجودی به‌روز به فروشگاه اصلی مراجعه کنید یا در صورت پشتیبانی، مبلغ نهایی را در تسویه حساب بررسی کنید.","Catalog prices and stock are build-time snapshots. Check the original merchant or the final checkout quote if supported."),
  entry("payment","پرداخت چگونه تأیید می‌شود؟","How is payment confirmed?","در صورت فعال بودن خرید، فروشگاه متصل مبلغ نهایی و وضعیت پرداخت را تأیید می‌کند. پارامترهای مرورگر مدرک پرداخت نیستند.","When checkout is enabled, the connected merchant supplies the final quote and verifies payment. Browser parameters are not proof of payment."),
  entry("delivery","شرایط ارسال و مرجوعی چیست؟","What are the shipping and return conditions?","این شرایط توسط فروشنده تعیین می‌شود. برای جزئیات با فروشگاه اصلی تماس بگیرید.","These conditions are set by the merchant. Contact the original store for details."),
  entry("account","چگونه حساب و سفارش‌ها را مدیریت کنم؟","How do I manage my account and orders?","قابلیت‌های حساب به فروشگاه متصل بستگی دارند. از پنل حساب فروشگاه اصلی استفاده کنید.","Account features depend on the connected backend. Use the merchant's customer account."),
];
export function Faq({ lang, demo }: { lang: Locale; demo: boolean }) {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("all");
  const items = (demo ? (isFashion ? [...demoItems.filter(x=>!x.question.en.includes("digital codes")&&!x.question.en.includes("place a demo order")),entry("order","چگونه سایز و رنگ را انتخاب کنم؟","How do I select size and color?","در صفحه محصول رنگ و سایز موجود را انتخاب کنید؛ راهنمای سایز نمونه را بررسی کنید. در تسویه حساب از نشانی و شماره نمونه استفاده کنید.","Choose an available size and color in the product page and consult the illustrative size guide. Use sample details in checkout.")] : demoItems) : connectedItems).filter((item) => (category === "all" || item.category === category)
    && searchKey(item.question[lang]+" "+item.answer[lang]).includes(searchKey(query)));
  return <>
    <section className="faq-hero info-geometric">
      <h1>{t(lang,"سوالات متداول","Frequently asked questions")}</h1>
      <p>{t(lang,"پاسخ سوالات خرید و حساب کاربری را پیدا کنید.","Find answers about shopping and your account.")}</p>
      <label className="faq-search"><Search size={22}/><input type="search" aria-label={t(lang,"جستجو در سوالات متداول","Search FAQs")} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t(lang,"سوال خود را جستجو کنید…","Search your question…")}/></label>
    </section>
    <div className="faq-tabs" aria-label={t(lang,"دسته‌بندی سوالات","Question categories")}>{[["all","همه سوالات","All questions"],["order","خرید و سفارش","Orders"],["payment","پرداخت","Payment"],["delivery","ارسال و تحویل","Delivery"],["account","حساب کاربری","Account"]].map(([key,fa,en]) => <button key={key} className="secondary-button" type="button" aria-pressed={category === key} onClick={() => setCategory(key)}>{t(lang,fa,en)}</button>)}</div>
    <section className="faq-list" aria-label={t(lang,"پاسخ سوالات","Answers")}>
      {items.length ? items.map((item) => <details key={item.question.en} className="faq-item"><summary>{item.question[lang]}<Plus size={21} aria-hidden="true"/></summary><p>{item.answer[lang]}</p></details>)
        : <div className="account-empty"><Search size={32}/><p>{t(lang,"سوالی پیدا نشد.","No matching questions.")}</p><button className="secondary-button" type="button" onClick={() => {setQuery("");setCategory("all");}}>{t(lang,"پاک کردن فیلتر","Reset filters")}</button></div>}
    </section>
    <div className="info-help-strip"><Headphones size={30}/><div><h2>{t(lang,"پاسخ سوالت را پیدا نکردی؟","Still have a question?")}</h2><p>{t(lang,"به صفحه تماس و راهنمای پشتیبانی بروید.","Visit the contact and support page.")}</p></div><Link className="button" href={"/"+lang+"/contact"}>{t(lang,"تماس با ما","Contact us")}</Link></div>
  </>;
}
