"use client";
import { isFashion, themeHero, themeAccountImage } from "@/config/theme";

import Link from "next/link";
import { useEffect, useState } from "react";
import { UserRound, Package, LogOut, LayoutDashboard, KeyRound, Heart, MapPin, Ticket, Headphones, ChevronLeft, ArrowUpRight, Copy, ShieldCheck, Gamepad2 } from "lucide-react";
import { useStore } from "@/commerce/store-provider";
import { t } from "@/lib/i18n";
import { OrderList, DigitalCode } from "@/features/orders/order-list";
import { ProductCard } from "@/features/products/card";
import { useDemoProfile } from "./use-demo-profile";
import { AddressSettings, ProfileSettings } from "./settings";

const sections = [
  ["overview", LayoutDashboard, "پیشخوان", "Overview"],
  ["orders", Package, "سفارش‌های من", "My orders"],
  ["codes", KeyRound, "کدهای دیجیتال", "Digital codes"],
  ["wishlist", Heart, "علاقه‌مندی‌ها", "Wishlist"],
  ["addresses", MapPin, "آدرس‌های من", "My addresses"],
  ["profile", UserRound, "اطلاعات حساب", "Account information"],
  ["coupons", Ticket, "تخفیف‌ها", "Discounts"],
  ["support", Headphones, "پشتیبانی", "Support"],
] as const;
type Section = typeof sections[number][0];
export function AccountPage() {
  const { lang, phone, logout, capabilities, ready, provider, orders, favorite, products, notify, setCoupon } = useStore();
  const { profile, ready: profileReady, temporary, save } = useDemoProfile(phone, provider === "demo");
  const [section, setSection] = useState<Section>("overview");
  const visible = sections.filter(([key]) => (key !== "wishlist" || capabilities.wishlist)
    && (key !== "codes" || capabilities.digitalDelivery) && (key !== "coupons" || capabilities.coupon));
  useEffect(() => {
    const read = () => {
      const hash = location.hash.slice(1);
      const match = sections.find(([key]) => key === hash);
      if (match) setSection(match[0]);
      else setSection("overview");
    };
    read(); window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const go = (key: Section) => {
    setSection(key);
    history.replaceState(null, "", location.pathname + location.search + (key === "overview" ? "" : "#" + key));
  };
  const active = visible.some(([key]) => key === section) ? section : "overview";
  if (!capabilities.otpDemo || provider !== "demo") return <div className="container page"><h1>{t(lang, "حساب کاربری", "Account")}</h1><p>{t(lang, "این قابلیت در فروشگاه متصل فعال نیست.", "This feature is not available for the connected store.")}</p></div>;
  const base = "/" + lang;
  if (!ready) return <div className="container page" role="status">{t(lang, "در حال بارگذاری حساب…", "Loading account…")}</div>;
  if (!phone) return <div className="container page account-page">
    <section className="account-welcome guest-welcome">
      <div><span className="account-demo"><ShieldCheck size={17}/>{t(lang, "حساب آزمایشی", "Demo account")}</span>
        <h1>{t(lang, "حساب کاربری", "My account")}</h1><p>{isFashion?t(lang,"با شماره نمونه وارد شوید و خریدها و نشانی‌های آزمایشی را مدیریت کنید.","Sign in with a sample number to manage demo purchases and addresses."):t(lang, "با شماره نمونه وارد شوید و خریدها، کدها و نشانی‌های آزمایشی را مدیریت کنید.", "Sign in with a sample number to manage demo purchases, codes and addresses.")}</p>
        <Link className="button" href={base + "/login"}>{t(lang, "ورود / ثبت‌نام آزمایشی", "Demo sign-in")}<ArrowUpRight size={19}/></Link></div>
      <img src={themeAccountImage} alt="" width={480} height={320}/>
    </section>
    <div className="account-quick-grid"><Link className="form-panel" href={base + "/orders"}><Package size={26}/>{t(lang, "سفارش‌های این مرورگر", "Browser order history")}</Link>
      {capabilities.wishlist && <Link className="form-panel" href={base + "/wishlist"}><Heart size={26}/>{t(lang, "علاقه‌مندی‌ها", "Wishlist")}</Link>}
      <Link className="form-panel" href={base + "/help"}><Headphones size={26}/>{t(lang, "راهنمای خرید", "Shopping guide")}</Link></div>
  </div>;
  const codes = orders.flatMap((o) => o.codes);
  return <div className="container page account-page">
    <h1 className="account-title">{t(lang, "حساب کاربری", "My account")}</h1>
    <div className="account-layout">
      <aside className="account-sidebar">
        <div className="account-identity"><span className="account-avatar"><UserRound size={28}/></span><div><strong>{profile.name || t(lang, "کاربر نمونه", "Demo user")}</strong><small dir="ltr">{phone}</small></div></div>
        <nav aria-label={t(lang, "بخش‌های حساب", "Account sections")}>
          {visible.map(([key, Icon, fa, en]) => <button type="button" key={key} onClick={() => go(key)}
            aria-current={active === key ? "page" : undefined}><Icon size={20} aria-hidden="true"/><span>{t(lang, fa, en)}</span><ChevronLeft size={16} className="account-chevron" aria-hidden="true"/></button>)}
          <button type="button" className="logout-link" onClick={() => { logout(); go("overview"); }}><LogOut size={20}/><span>{t(lang, "خروج از حساب", "Sign out")}</span></button>
        </nav>
      </aside>
      <div className="account-main">
        {temporary && <p className="demo-note">{t(lang, "ذخیره‌سازی اطلاعات حساب در دسترس نیست؛ تغییرات موقتی‌اند.", "Account storage is unavailable; changes are temporary.")}</p>}
        {active === "overview" && <>
          <section className="account-welcome"><div><span className="account-demo"><ShieldCheck size={17}/>{t(lang, "حساب آزمایشی", "Demo account")}</span>
            <h2>{t(lang, "سلام، ", "Hello, ")}{profile.name || t(lang, "کاربر نمونه!", "demo user!")}</h2>
            <p>{isFashion?t(lang,"سفارش‌ها و تنظیمات حساب را یک‌جا مدیریت کن.","Manage orders and account settings in one place."):t(lang, "سفارش‌ها، کدهای دیجیتال و تنظیمات حساب را یک‌جا مدیریت کن.", "Manage orders, digital codes and account settings in one place.")}</p>
          </div><img src={themeAccountImage} alt="" width={480} height={260}/></section>
          <div className="account-stats">
            {([
              ["orders", Package, orders.length, "سفارش", "Orders"],
              ["codes", KeyRound, codes.length, "کد دیجیتال", "Digital codes"],
              ["wishlist", Heart, favorite.length, "علاقه‌مندی", "Wishlist"],
              ["addresses", MapPin, profile.addresses.length, "آدرس نمونه", "Addresses"],
            ] as const).filter(([key]) => visible.some(([k]) => k === key)).map(([key,Icon,value,fa,en]) => <button key={key} type="button" className="account-stat" onClick={() => go(key)}><Icon size={23}/><strong>{value.toLocaleString(lang)}</strong><span>{t(lang, fa,en)}</span></button>)}
          </div>
          <div className="section-heading"><h2>{t(lang, "آخرین سفارش", "Latest order")}</h2><button type="button" className="text-link" onClick={() => go("orders")}>{t(lang, "همه سفارش‌ها", "All orders")}<ChevronLeft size={17}/></button></div>
          <OrderList compact/>
          <div className="account-quick-grid">
            {([[MapPin,"addresses","مدیریت آدرس","Manage addresses"],[Ticket,"coupons","کد تخفیف","Discounts"],[UserRound,"profile","ویرایش اطلاعات","Edit profile"]] as const).filter(([,key]) => visible.some(([k]) => k === key)).map(([Icon,key,fa,en]) =>
              <button type="button" key={key} className="form-panel account-quick" onClick={() => go(key)}><Icon size={24}/>{t(lang,fa,en)}<ChevronLeft size={16}/></button>)}
          </div>
          <p className="demo-note">{t(lang, "سفارش‌ها و علاقه‌مندی‌ها تاریخچه آزمایشی همین مرورگر هستند. اطلاعات پروفایل و آدرس بر اساس شماره نمونه ذخیره می‌شود.", "Orders and favorites are demo history for this browser. Profile and addresses are stored per sample number.")}</p>
        </>}
        {active === "orders" && <><h2>{t(lang,"سفارش‌های من","My orders")}</h2><p className="muted">{t(lang,"تاریخچه آزمایشی همین مرورگر.","Demo history for this browser.")}</p><OrderList/></>}
        {active === "codes" && <><h2>{t(lang,"کدهای دیجیتال","Digital codes")}</h2>{codes.length ? <div className="form-panel">{codes.map((c) => <DigitalCode key={c.code} name={c.name} code={c.code}/>)}</div> : <div className="account-empty"><KeyRound size={38}/><h3>{t(lang,"هنوز کدی دریافت نشده","No digital codes yet")}</h3><Link className="button" href={base + "/shop?kind=digital"}>{t(lang,"بازی‌های دیجیتال","Digital games")}</Link></div>}</>}
        {active === "wishlist" && <><h2>{t(lang,"علاقه‌مندی‌ها","Wishlist")}</h2>{favorite.length ? <div className="product-grid account-wishlist-grid">{products.filter((p) => favorite.includes(p.id)).map((p) => <ProductCard key={p.id} product={p}/>)}</div> : <div className="account-empty"><Heart size={38}/><p>{t(lang,"لیست علاقه‌مندی خالی است","Your wishlist is empty")}</p><Link className="button" href={base + "/shop"}>{t(lang,"مشاهده فروشگاه","Browse store")}</Link></div>}</>}
        {active === "addresses" && profileReady && <AddressSettings key={phone} profile={profile} save={save}/>}
        {active === "profile" && profileReady && <ProfileSettings key={phone} profile={profile} save={save}/>}
        {(active === "profile" || active === "addresses") && !profileReady && <p role="status">{t(lang,"در حال بارگذاری…","Loading…")}</p>}
        {active === "coupons" && <section className="coupon-ticket"><Ticket size={36}/><h2>{t(lang,"۱۰٪ تخفیف آزمایشی","10% demo discount")}</h2><p>{t(lang,"تخفیف روی مبلغ کالاها؛ بدون احتساب ارسال.","Discount applies to items, before shipping.")}</p><b dir="ltr">POOD10</b><div className="account-actions"><button className="secondary-button" type="button" onClick={async () => {
          try { await navigator.clipboard.writeText("POOD10"); notify({title:t(lang,"کد کپی شد","Code copied")}); }
          catch { notify({title:t(lang,"کد را انتخاب و کپی کنید.","Select the code to copy it."), error:true}); }
        }}><Copy size={18}/>{t(lang,"کپی کد","Copy code")}</button>
          <Link className="button" href={base + "/cart"} onClick={() => setCoupon("POOD10")}>{t(lang,"استفاده در سبد","Use in cart")}</Link></div></section>}
        {active === "support" && <section className="form-panel"><Headphones size={32}/><h2>{t(lang,"راهنما و پشتیبانی","Help & support")}</h2><p>{t(lang,"پاسخ سوالات خرید آزمایشی را در مرکز راهنما پیدا کن.","Find answers to demo shopping questions in the help center.")}</p><div className="account-actions"><Link className="button" href={base+"/help"}>{t(lang,"سوالات متداول","FAQ")}</Link><Link className="secondary-button" href={base+"/contact"}>{t(lang,"تماس با ما","Contact")}</Link></div></section>}
      </div>
    </div>
  </div>;
}
