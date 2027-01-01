"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { CircleAlert, RefreshCw, Home } from "lucide-react";
import { t } from "@/lib/i18n";
export default function ErrorPage({reset}: {error:Error & {digest?:string};reset:()=>void}) {
  const lang = usePathname()?.startsWith("/en") ? "en" : "fa";
  return <div className="container page"><section className="error-panel info-geometric"><CircleAlert size={70} aria-hidden="true"/><h1>{t(lang,"خطای موقت در نمایش صفحه","Temporary page error")}</h1><p>{t(lang,"دوباره تلاش کنید یا به صفحه اصلی برگردید.","Try again or return to the homepage.")}</p><div className="account-actions"><button className="button" type="button" onClick={reset}><RefreshCw size={19}/>{t(lang,"تلاش مجدد","Try again")}</button><Link className="secondary-button" href={"/"+lang}><Home size={19}/>{t(lang,"صفحه اصلی","Home")}</Link></div></section></div>;
}
