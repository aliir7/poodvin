"use client";
import { isFashion } from "@/config/theme";
import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { X, Search, UserRound, Home, LayoutGrid, Heart, Info, Mail, CircleHelp, FileText, ChevronLeft, Globe } from "lucide-react";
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
  const primaryLinks = [
    [Home, "", "خانه", "Home"],
    [LayoutGrid, "/shop", "فروشگاه", "Shop"],
    ...(!isFashion && capabilities.wishlist ? [[Heart,"/wishlist","علاقه‌مندی‌ها","Wishlist"] as const] : []),
  ] as const;
  const supportLinks = [
    [Info,"/about","درباره ما","About"],
    [Mail,"/contact","تماس با ما","Contact"],
    [CircleHelp,"/help","سوالات متداول","FAQ"],
    [FileText,"/terms","قوانین و مقررات","Terms"],
  ] as const;
  const current = path.replace(/\/$/, "");
  const renderLink = ([Icon, href, fa, en]: (typeof primaryLinks)[number] | (typeof supportLinks)[number]) => (
    <Link href={base+href} key={href} aria-current={current === base+href ? "page" : undefined} onClick={onClose}>
      <Icon size={19}/><span>{t(lang,fa,en)}</span>
    </Link>
  );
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
      <nav className="drawer-links" aria-label={t(lang,"فروشگاه","Store navigation")}>
        {primaryLinks.map(renderLink)}
      </nav>
      <nav className="drawer-category-section" aria-label={t(lang,"دسته‌بندی‌ها","Categories")}>
        <div className="drawer-section-label">{t(lang,"دسته‌بندی‌ها","Categories")}</div>
        {provider === "demo" ? <div className="drawer-categories">
          {(isFashion? [["women","زنانه","Women"],["men","مردانه","Men"],["accessories","اکسسوری","Accessories"]] : [["consoles","کنسول و دسته","Consoles"],["headsets","هدست گیمینگ","Headsets"],["gift-cards","گیفت کارت","Gift cards"]]).map(([slug,fa,en]) =>
            <Link key={slug} href={base+"/category/"+slug} aria-current={current === base+"/category/"+slug ? "page" : undefined} onClick={onClose}>{t(lang,fa,en)}</Link>)}
        </div> : <div className="drawer-categories drawer-general">
          <Link href={base+"/shop"} onClick={onClose}>{t(lang,"همه محصولات","All products")}</Link>
          {!isFashion && <Link href={base+"/shop?kind=digital"} onClick={onClose}>{t(lang,"محصولات دیجیتال","Digital products")}</Link>}
        </div>}
      </nav>
      <nav className="drawer-links drawer-support" aria-label={t(lang,"راهنما و پشتیبانی","Help and support")}>
        {supportLinks.map(renderLink)}
      </nav>
      <div className="drawer-language"><Globe size={20}/><span>{t(lang,"زبان","Language")}</span>
        <span className="language-current">{lang.toUpperCase()}</span>
        <Link href={path.startsWith(base) ? "/"+other+path.slice(base.length) : "/"+other}
          hrefLang={other} lang={other} onClick={onClose}>{other.toUpperCase()}</Link></div>
    </div>
  </dialog>;
}
