"use client";
import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { X, Search, UserRound, Home, ShoppingBag, LayoutGrid, Gamepad2, Headphones, Gift, Heart, Info, Mail, CircleHelp, FileText, ChevronLeft, Globe } from "lucide-react";
import { useStore } from "@/commerce/store-provider";
import { t } from "@/lib/i18n";

export function MobileMenu({ path, onClose, brand, trigger }: {
  path: string; onClose: () => void; brand: ReactNode; trigger: React.RefObject<HTMLButtonElement | null>;
}) {
  const { lang, phone, capabilities, provider } = useStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const base = "/" + lang;
  const other = lang === "fa" ? "en" : "fa";
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.body.style.overflow;
    if (!element.open) element.showModal();
    element.querySelector<HTMLButtonElement>(".drawer-close")?.focus();
    document.body.style.overflow = "hidden";
    const media = matchMedia("(min-width: 1101px)");
    const resize = () => { if (media.matches) onClose(); };
    media.addEventListener("change", resize);
    return () => {
      media.removeEventListener("change", resize);
      if (element.open) element.close();
      document.body.style.overflow = previous;
      if (trigger.current?.getClientRects().length) trigger.current.focus();
    };
  }, [onClose, trigger]);
  const links = [
    [Home, "", "خانه", "Home"],
    [LayoutGrid, "/shop", "فروشگاه", "Shop"],
    ...(capabilities.wishlist ? [[Heart,"/wishlist","علاقه‌مندی‌ها","Wishlist"] as const] : []),
    [Info,"/about","درباره ما","About"],
    [Mail,"/contact","تماس با ما","Contact"],
    [CircleHelp,"/help","سوالات متداول","FAQ"],
    [FileText,"/terms","قوانین و مقررات","Terms"],
  ] as const;
  return <dialog ref={dialog} id="mobile-menu" className="mobile-drawer" aria-label={t(lang,"منوی اصلی","Main menu")}
    onCancel={(e) => {e.preventDefault();onClose();}}
    onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="drawer-inner">
      <div className="drawer-head" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) onClose(); }}>{brand}
        <button type="button" className="drawer-close" autoFocus onClick={onClose} aria-label={t(lang,"بستن منو","Close menu")}><X size={24}/></button></div>
      <form className="drawer-search" action={base+"/search/"} method="get">
        <input name="q" aria-label={t(lang,"جستجو در فروشگاه","Search store")} placeholder={t(lang,"جستجو در فروشگاه…","Search store…")} maxLength={120}/>
        <button type="submit" aria-label={t(lang,"جستجو","Search")}><Search size={21}/></button>
      </form>
      {capabilities.otpDemo && <Link className="drawer-account" href={base + (phone ? "/account" : "/login")} onClick={onClose}>
        <UserRound size={24}/><span>{phone ? t(lang,"حساب کاربری","My account") : t(lang,"ورود / ثبت‌نام","Sign in / Register")}</span><ChevronLeft size={17}/></Link>}
      {provider === "demo" ? <div className="drawer-categories">
        {([[Gamepad2,"consoles","کنسول و دسته","Consoles","console"],[Headphones,"headsets","هدست گیمینگ","Headsets","headset"],[Gift,"gift-cards","گیفت کارت","Gift cards","gift"]] as const).map(([Icon,slug,fa,en,image]) =>
          <Link key={slug} href={base+"/category/"+slug} onClick={onClose}><Icon size={22}/><span>{t(lang,fa,en)}</span><img src={"/images/"+image+".webp"} alt="" width={120} height={80}/></Link>)}
      </div> : <div className="drawer-categories drawer-general">
        <Link href={base+"/shop"} onClick={onClose}><ShoppingBag size={24}/>{t(lang,"همه محصولات","All products")}</Link>
        <Link href={base+"/shop?kind=digital"} onClick={onClose}><Gamepad2 size={24}/>{t(lang,"محصولات دیجیتال","Digital products")}</Link>
      </div>}
      <nav className="drawer-links" aria-label={t(lang,"منوی اصلی","Main menu")}>
        {links.map(([Icon,href,fa,en]) => <Link href={base+href} key={href} aria-current={path === base+href ? "page" : undefined} onClick={onClose}>
          <Icon size={21}/><span>{t(lang,fa,en)}</span><ChevronLeft size={17}/></Link>)}
      </nav>
      <div className="drawer-language"><Globe size={20}/><span>{t(lang,"زبان","Language")}</span>
        <span className="language-current">{lang.toUpperCase()}</span>
        <Link href={path.startsWith(base) ? "/"+other+path.slice(base.length) : "/"+other}
          hrefLang={other} lang={other} onClick={onClose}>{other.toUpperCase()}</Link></div>
    </div>
  </dialog>;
}
