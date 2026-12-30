"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ShoppingBag,
  Heart,
  UserRound,
  Search,
  Menu,
  X,
  Gamepad2,
  LayoutGrid,
  Headphones,
  Truck,
  ShieldCheck,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { useStore } from "@/commerce/store-provider";
function Brand() {
  const { lang } = useStore();
  return (
    <Link href={"/" + lang} className="brand" dir="ltr">
      <svg
        aria-hidden="true"
        width="38"
        height="38"
        viewBox="-4 -4 56 56"
        fill="none"
        strokeWidth="6.8"
      >
        <path
          stroke="#267aff"
          d="M17 15a9 9 0 1 1 14 0L17 33a9 9 0 1 0 14 0Z"
        />
        <path
          stroke="#a3e635"
          d="M15 31a9 9 0 1 1 0-14l18 14a9 9 0 1 0 0-14Z"
        />
        <path stroke="#267aff" d="M19 30l10-12" />
      </svg>
      POODVIN
    </Link>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  const { lang, cart, favorite, capabilities, provider } = useStore();
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const path = usePathname().replace(/\/$/, "") || "/";
  useEffect(() => {
    if (!menu) return;
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menu]);
  const base = "/" + lang;
  const other = lang === "fa" ? "en" : "fa";
  const cartCount = cart.reduce((n, line) => n + line.quantity, 0);
  const badgeCount = (count: number) => (count > 99 ? "99+" : String(count));
  const countLabel = (label: string, count: number) =>
    count
      ? label +
        " · " +
        badgeCount(count) +
        (count > 99 ? " (" + count + ")" : "")
      : label;
  const isShop =
    path === base + "/shop" ||
    path.startsWith(base + "/category/") ||
    path.startsWith(base + "/product/");
  const isAccount =
    path === base + "/account" ||
    path === base + "/login" ||
    path === base + "/orders";
  return (
    <>
      <a className="skip-link" href="#main-content">
        {t(lang, "رفتن به محتوای اصلی", "Skip to content")}
      </a>
      <header className="header">
        <div className="container header-inner">
          <Brand />
          <nav
            className="desktop-nav"
            aria-label={t(lang, "ناوبری", "Navigation")}
          >
            <Link
              href={base}
              aria-current={path === "/" || path === base ? "page" : undefined}
            >
              {t(lang, "خانه", "Home")}
            </Link>
            <Link
              href={base + "/shop"}
              aria-current={isShop ? "page" : undefined}
            >
              {t(lang, "فروشگاه", "Shop")}
            </Link>
            <Link href={base + "/shop?kind=digital"}>
              {t(lang, "بازی دیجیتال", "Digital games")}
            </Link>
            <Link
              href={base + "/about"}
              aria-current={path === base + "/about" ? "page" : undefined}
            >
              {t(lang, "درباره ما", "About")}
            </Link>
          </nav>
          <div className="header-actions">
            <Link
              href={
                path === "/"
                  ? "/" + other
                  : path.replace("/" + lang, "/" + other)
              }
              className="language"
              lang={other}
              hrefLang={other}
              aria-label={other === "en" ? "EN — English" : "FA — فارسی"}
            >
              {other.toUpperCase()}
            </Link>
            <Link
              className="header-search"
              aria-label={t(lang, "جستجو", "Search")}
              href={base + "/search"}
            >
              <Search size={20} />
            </Link>
            {capabilities.wishlist && (
              <Link
                className="header-wishlist"
                aria-label={countLabel(
                  t(lang, "علاقه‌مندی", "Wishlist"),
                  favorite.length,
                )}
                href={base + "/wishlist"}
              >
                <Heart size={20} />
                {favorite.length > 0 && <b>{badgeCount(favorite.length)}</b>}
              </Link>
            )}
            {capabilities.otpDemo && (
              <Link
                className="header-account"
                aria-label={t(lang, "حساب کاربری", "Account")}
                href={base + "/account"}
              >
                <UserRound size={20} />
              </Link>
            )}
            {capabilities.cart && (
              <Link
                aria-label={countLabel(t(lang, "سبد خرید", "Cart"), cartCount)}
                href={base + "/cart"}
              >
                <ShoppingBag size={20} />
                {cartCount > 0 && <b>{badgeCount(cartCount)}</b>}
              </Link>
            )}
            <button
              className="menu-button"
              ref={menuButton}
              aria-label={t(lang, "منو", "Menu")}
              aria-expanded={menu}
              aria-controls={menu ? "mobile-menu" : undefined}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            id="mobile-menu"
            aria-label={t(lang, "منوی اصلی", "Main menu")}
            className="mobile-menu"
            onClick={() => setMenu(false)}
          >
            {[
              ["", "خانه", "Home"],
              ["/shop", "فروشگاه", "Shop"],
              ["/shop?kind=digital", "بازی دیجیتال", "Digital games"],
              ["/about", "درباره ما", "About"],
              ["/wishlist", "علاقه‌مندی", "Wishlist"],
              ["/account", "حساب", "Account"],
            ]
              .filter(
                ([p]) =>
                  (p !== "/wishlist" || capabilities.wishlist) &&
                  (p !== "/account" || capabilities.otpDemo),
              )
              .map(([p, fa, en]) => (
                <Link key={p} href={base + p}>
                  {t(lang, fa, en)}
                </Link>
              ))}
          </nav>
        )}
      </header>
      <main id="main-content" tabIndex={-1} data-provider={provider}>
        {children}
      </main>
      <footer className="footer">
        <div className="footer-cut" aria-hidden="true" />
        <div className="container">
          <div className="benefits">
            {[
              [Truck, "ارسال تجهیزات", "Gear delivery"],
              ...(provider === "demo"
                ? [[ShieldCheck, "پرداخت آزمایشی", "Demo purchase"]]
                : []),
              [Headphones, "راهنمای خرید", "Shopping guide"],
            ].map(([Icon, fa, en]) => {
              const I = Icon as typeof Truck;
              return (
                <div key={String(fa)}>
                  <I size={24} />
                  <span>{t(lang, String(fa), String(en))}</span>
                </div>
              );
            })}
          </div>
          <div className="footer-content">
            <div>
              <Brand />
              <p>{t(lang, "تجربه‌ای فراتر از بازی", "Beyond the game")}</p>
              {provider === "demo" && (
                <small>
                  {t(
                    lang,
                    "فروشگاه نمایشی؛ هیچ پرداخت واقعی انجام نمی‌شود.",
                    "Demo storefront. No real payments.",
                  )}
                </small>
              )}
            </div>
            <div className="footer-links">
              <div>
                <h2>{t(lang, "فروشگاه", "Store")}</h2>
                <Link href={base + "/shop"}>{t(lang, "فروشگاه", "Shop")}</Link>
                <Link href={base + "/about"}>
                  {t(lang, "درباره ما", "About")}
                </Link>
                <Link href={base + "/shop?kind=digital"}>
                  {t(lang, "بازی‌های دیجیتال", "Digital games")}
                </Link>
              </div>
              <div>
                <h2>{t(lang, "راهنما و پشتیبانی", "Help & support")}</h2>
                <Link href={base + "/contact"}>
                  {t(lang, "تماس", "Contact")}
                </Link>
                <Link href={base + "/help"}>
                  {t(lang, "راهنمای خرید", "Help")}
                </Link>
              </div>
            </div>
          </div>
          <div className="footer-bottom">© POODVIN · 2026</div>
        </div>
      </footer>
      <nav
        style={{
          gridTemplateColumns: `repeat(${3 + Number(capabilities.cart) + Number(capabilities.otpDemo)}, 1fr)`,
        }}
        className="bottom-nav"
        aria-label={t(lang, "منوی موبایل", "Mobile navigation")}
      >
        {[
          [Gamepad2, "", "خانه", "Home"],
          [LayoutGrid, "/shop", "فروشگاه", "Shop"],
          [Search, "/search", "جستجو", "Search"],
          [ShoppingBag, "/cart", "سبد", "Cart"],
          [UserRound, "/account", "حساب", "Account"],
        ]
          .filter(
            ([, p]) =>
              (p !== "/cart" || capabilities.cart) &&
              (p !== "/account" || capabilities.otpDemo),
          )
          .map(([Icon, p, fa, en]) => {
            const I = Icon as typeof Gamepad2;
            return (
              <Link
                key={String(p)}
                href={base + String(p)}
                aria-current={
                  path === base + String(p) ||
                  (path === "/" && !p) ||
                  (p === "/shop" && isShop) ||
                  (p === "/account" && isAccount) ||
                  (p === "/cart" && path === base + "/checkout")
                    ? "page"
                    : undefined
                }
              >
                <span className="bottom-nav-icon">
                  <I size={21} aria-hidden="true" />
                  {p === "/cart" && cartCount > 0 && (
                    <b>{badgeCount(cartCount)}</b>
                  )}
                  {p === "/cart" && cartCount > 99 && (
                    <span className="sr-only"> ({cartCount})</span>
                  )}
                </span>{" "}
                <span>{t(lang, String(fa), String(en))}</span>
              </Link>
            );
          })}
      </nav>
    </>
  );
}
