"use client";
import { isFashion, themeHero, themeAccountImage } from "@/config/theme";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Home, ShoppingBag, Search } from "lucide-react";
import { t } from "@/lib/i18n";
import type { Locale } from "@/commerce/contracts";

export function MissingPage({ global = false, initialLang = "fa" }: {global?:boolean;initialLang?:Locale}) {
  const [lang,setLang] = useState<Locale>(initialLang);
  useEffect(() => {
    const next = location.pathname === "/en" || location.pathname.startsWith("/en/") ? "en" : "fa";
    setLang(next);
    if (global) { document.documentElement.lang = next; document.documentElement.dir = next === "fa" ? "rtl" : "ltr"; }
  }, [global]);
  return <section className={"container page missing-page" + (global ? " missing-global" : "")} dir={lang==="fa"?"rtl":"ltr"} lang={lang}>
    {global && <div className="missing-brand"><Link href={"/"+lang} dir="ltr">POODVIN <b>·</b></Link><Link href={lang==="fa"?"/en":"/fa"}>{lang==="fa"?"English":"فارسی"}</Link></div>}
    <div className="missing-layout info-geometric">
      <div className="missing-copy"><span className="missing-number" dir="ltr" aria-hidden="true">404</span>
        <h1>{t(lang,"این صفحه پیدا نشد","Page not found")}</h1>
        <p>{t(lang,"مسیر دیگری برای ادامه خرید انتخاب کنید.","Choose another route to continue shopping.")}</p>
        <form className="missing-search" action={"/"+lang+"/search/"} method="get">
          <input name="q" maxLength={120} aria-label={t(lang,"جستجوی محصولات","Search products")} placeholder={t(lang,"جستجوی محصولات…","Search products…")}/>
          <button type="submit" aria-label={t(lang,"جستجو","Search")}><Search size={21}/></button>
        </form>
        <div className="account-actions"><Link className="button" href={"/"+lang}><Home size={19}/>{t(lang,"بازگشت به خانه","Back to home")}</Link><Link className="secondary-button" href={"/"+lang+"/shop"}><ShoppingBag size={19}/>{t(lang,"مشاهده فروشگاه","Browse store")}</Link></div>
        {global && lang==="fa" && <small lang="en" dir="ltr">404 · Page not found</small>}
      </div>
      <div className="missing-visual"><img src={themeHero} alt="" width={750} height={500}/></div>
    </div>
  </section>;
}
