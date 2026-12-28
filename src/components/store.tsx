"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  ShoppingBag,
  Heart,
  UserRound,
  Search,
  Menu,
  X,
  ChevronLeft,
  Gamepad2,
  Headphones,
  Truck,
  ShieldCheck,
  ArrowUpRight,
  Plus,
  Minus,
  Trash2,
} from "lucide-react";
import type { CartLine, Locale, Order, Product } from "@/commerce/contracts";
import { money, t } from "@/lib/i18n";
import { totals } from "@/commerce/cart";
import {
  restoreDemo,
  storageKey,
  empty,
  type Saved,
} from "@/commerce/demo-storage";
type Store = {
  ready: boolean;
  lang: Locale;
  products: Product[];
  cart: CartLine[];
  favorite: string[];
  orders: Order[];
  phone: string;
  add: (id: string, variant: string) => void;
  qty: (id: string, variant: string, n: number) => void;
  toggle: (id: string) => void;
  checkout: (coupon: string) => Order;
  login: (phone: string) => void;
  logout: () => void;
};
const Context = createContext<Store | null>(null);
export const useStore = () => {
  const c = useContext(Context);
  if (!c) throw Error("Missing store");
  return c;
};
function demoId() {
  return (
    "DEMO-" +
    Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) =>
      b.toString(16).padStart(2, "0"),
    )
      .join("")
      .toUpperCase()
  );
}
export function StoreProvider({
  children,
  products,
  lang,
}: {
  children: ReactNode;
  products: Product[];
  lang: Locale;
}) {
  const [saved, setSaved] = useState<Saved>(empty);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setSaved(restoreDemo(raw, products));
    } catch {
      setTemporary(true);
    }
    setReady(true);
  }, [products]);
  useEffect(() => {
    if (!ready || temporary) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
    } catch {
      setTemporary(true);
    }
  }, [ready, saved, temporary]);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => setNotice(""), 2200);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  function qty(id: string, variant: string, n: number) {
    const stock =
      products.find((p) => p.id === id)?.variants.find((v) => v.id === variant)
        ?.stock ?? 0;
    setSaved((s) => ({
      ...s,
      cart:
        n <= 0
          ? s.cart.filter((l) => l.productId !== id || l.variantId !== variant)
          : s.cart.some((l) => l.productId === id && l.variantId === variant)
            ? s.cart.map((l) =>
                l.productId === id && l.variantId === variant
                  ? { ...l, quantity: Math.min(stock, n) }
                  : l,
              )
            : [
                ...s.cart,
                {
                  productId: id,
                  variantId: variant,
                  quantity: Math.min(stock, n),
                },
              ],
    }));
  }
  function add(id: string, variant: string) {
    const stock =
      products.find((p) => p.id === id)?.variants.find((v) => v.id === variant)
        ?.stock ?? 0;
    if (
      !stock ||
      saved.cart.some(
        (l) =>
          l.productId === id && l.variantId === variant && l.quantity >= stock,
      )
    ) {
      setNotice(t(lang, "به سقف موجودی این نسخه رسیدی", "Stock limit reached"));
      return;
    }
    setSaved((s) => {
      const line = s.cart.find(
        (l) => l.productId === id && l.variantId === variant,
      );
      return {
        ...s,
        cart: line
          ? s.cart.map((l) =>
              l === line
                ? { ...l, quantity: Math.min(stock, l.quantity + 1) }
                : l,
            )
          : [...s.cart, { productId: id, variantId: variant, quantity: 1 }],
      };
    });
    setNotice(t(lang, "سبد خرید به‌روز شد", "Cart updated"));
  }
  function checkout(coupon: string) {
    if (!saved.cart.length) throw Error("Empty cart");
    const summary = totals(saved.cart, products, coupon);
    const order: Order = {
      id: demoId(),
      lines: saved.cart,
      total: summary.total,
      status: "paid-demo",
      createdAt: new Date().toISOString(),
      codes: saved.cart.flatMap((l) => {
        const p = products.find((x) => x.id === l.productId);
        return p?.kind === "digital"
          ? Array.from({ length: l.quantity }, () => ({
              name: p.name[lang],
              code: demoId(),
            }))
          : [];
      }),
    };
    setSaved((s) => ({ ...s, cart: [], orders: [order, ...s.orders] }));
    return order;
  }
  return (
    <Context.Provider
      value={{
        lang,
        products,
        ...saved,
        ready,
        add,
        qty,
        toggle: (id) =>
          setSaved((s) => ({
            ...s,
            favorite: s.favorite.includes(id)
              ? s.favorite.filter((x) => x !== id)
              : [...s.favorite, id],
          })),
        checkout,
        login: (phone) => setSaved((s) => ({ ...s, phone })),
        logout: () => setSaved((s) => ({ ...s, phone: "" })),
      }}
    >
      {temporary && (
        <p className="demo-note" role="status">
          {t(
            lang,
            "ذخیره‌سازی مرورگر در دسترس نیست. اطلاعات این دمو با بارگذاری دوباره پاک می‌شود.",
            "Browser storage unavailable. Demo data will reset on reload.",
          )}
        </p>
      )}
      {children}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </Context.Provider>
  );
}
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
  const { lang, cart, favorite } = useStore();
  const [menu, setMenu] = useState(false);
  const path = usePathname().replace(/\/$/, "") || "/";
  useEffect(() => {
    if (!menu) return;
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
    }
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menu]);
  const base = "/" + lang;
  const other = lang === "fa" ? "en" : "fa";
  return (
    <>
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
            <Link href={base + "/shop"}>{t(lang, "فروشگاه", "Shop")}</Link>
            <Link href={base + "/shop?kind=digital"}>
              {t(lang, "بازی دیجیتال", "Digital games")}
            </Link>
            <Link href={base + "/about"}>{t(lang, "درباره ما", "About")}</Link>
          </nav>
          <div className="header-actions">
            <Link
              href={
                path === "/"
                  ? "/" + other
                  : path.replace("/" + lang, "/" + other)
              }
              className="language"
            >
              {other.toUpperCase()}
            </Link>
            <Link
              aria-label={t(lang, "جستجو", "Search")}
              href={base + "/search"}
            >
              <Search size={20} />
            </Link>
            <Link
              aria-label={t(lang, "علاقه‌مندی", "Wishlist")}
              href={base + "/wishlist"}
            >
              <Heart size={20} />
              {favorite.length > 0 && <b>{favorite.length}</b>}
            </Link>
            <Link
              aria-label={t(lang, "حساب کاربری", "Account")}
              href={base + "/account"}
            >
              <UserRound size={20} />
            </Link>
            <Link
              aria-label={t(lang, "سبد خرید", "Cart")}
              href={base + "/cart"}
            >
              <ShoppingBag size={20} />
              {cart.length > 0 && (
                <b>{cart.reduce((n, l) => n + l.quantity, 0)}</b>
              )}
            </Link>
            <button
              className="menu-button"
              aria-label={t(lang, "منو", "Menu")}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="mobile-menu" onClick={() => setMenu(false)}>
            {[
              ["", "خانه", "Home"],
              ["/shop", "فروشگاه", "Shop"],
              ["/shop?kind=digital", "بازی دیجیتال", "Digital games"],
              ["/about", "درباره ما", "About"],
              ["/wishlist", "علاقه‌مندی", "Wishlist"],
              ["/account", "حساب", "Account"],
            ].map(([p, fa, en]) => (
              <Link key={p} href={base + p}>
                {t(lang, fa, en)}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="footer">
        <div className="container">
          <div className="benefits">
            {[
              [Truck, "ارسال تجهیزات", "Gear delivery"],
              [ShieldCheck, "پرداخت آزمایشی", "Demo purchase"],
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
              <small>
                {t(
                  lang,
                  "فروشگاه نمایشی؛ هیچ پرداخت واقعی انجام نمی‌شود.",
                  "Demo storefront. No real payments.",
                )}
              </small>
            </div>
            <div className="footer-links">
              <Link href={base + "/shop"}>{t(lang, "فروشگاه", "Shop")}</Link>
              <Link href={base + "/about"}>
                {t(lang, "درباره ما", "About")}
              </Link>
              <Link href={base + "/contact"}>{t(lang, "تماس", "Contact")}</Link>
              <Link href={base + "/help"}>
                {t(lang, "راهنمای خرید", "Help")}
              </Link>
            </div>
          </div>
          <div className="footer-bottom">© POODVIN · 2026</div>
        </div>
      </footer>
      <nav
        className="bottom-nav"
        aria-label={t(lang, "منوی موبایل", "Mobile navigation")}
      >
        {[
          [Gamepad2, "", "خانه", "Home"],
          [Search, "/search", "جستجو", "Search"],
          [ShoppingBag, "/cart", "سبد", "Cart"],
          [UserRound, "/account", "حساب", "Account"],
        ].map(([Icon, p, fa, en]) => {
          const I = Icon as typeof Gamepad2;
          return (
            <Link
              key={String(p)}
              href={base + String(p)}
              aria-current={
                path === base + String(p) || (path === "/" && !p)
                  ? "page"
                  : undefined
              }
            >
              <I size={21} />
              {t(lang, String(fa), String(en))}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
export function ProductCard({ product: p }: { product: Product }) {
  const { lang, toggle, favorite, add, ready } = useStore();
  return (
    <article
      className="product-card"
      data-kind={p.kind}
      data-edition={p.edition}
    >
      <Link className="product-visual" href={"/" + lang + "/product/" + p.slug}>
        <img
          src={p.image}
          alt={p.name[lang]}
          loading="lazy"
          width={360}
          height={300}
        />
        <span className="kind-tag">
          {t(
            lang,
            p.kind === "digital" ? "دیجیتال" : "فیزیکی",
            p.kind === "digital" ? "Digital" : "Physical",
          )}
        </span>
      </Link>
      <button
        className="favorite"
        aria-label={t(lang, "علاقه‌مندی", "Wishlist") + " · " + p.name[lang]}
        aria-pressed={favorite.includes(p.id)}
        onClick={() => toggle(p.id)}
      >
        <Heart
          size={19}
          fill={favorite.includes(p.id) ? "currentColor" : "none"}
        />
      </button>
      <div className="product-info">
        <small dir="ltr">{p.platform}</small>
        <Link href={"/" + lang + "/product/" + p.slug}>
          <h3>{p.name[lang]}</h3>
        </Link>
        <div className="price-row">
          <strong>{money(lang, p.price)}</strong>
          <button
            className="square-button"
            aria-label={
              t(lang, "افزودن به سبد", "Add to cart") + " · " + p.name[lang]
            }
            onClick={() => add(p.id, p.variants[0].id)}
            disabled={!ready || !p.variants[0]?.stock}
          >
            <Plus size={21} />
          </button>
        </div>
      </div>
    </article>
  );
}
export function SectionTitle({
  fa,
  en,
  href,
}: {
  fa: string;
  en: string;
  href?: string;
}) {
  const { lang } = useStore();
  return (
    <div className="section-title">
      <h2>
        <i />
        {t(lang, fa, en)}
      </h2>
      {href && (
        <Link href={"/" + lang + href}>
          {t(lang, "مشاهده همه", "View all")}
          <ArrowUpRight size={17} />
        </Link>
      )}
    </div>
  );
}
export function CartLines() {
  const { cart, products, lang, qty } = useStore();
  return (
    <div className="cart-lines">
      {cart.map((l) => {
        const p = products.find((x) => x.id === l.productId)!;
        const v = p.variants.find((x) => x.id === l.variantId)!;
        return (
          <article className="cart-line" key={l.productId + l.variantId}>
            <img src={p.image} alt={p.name[lang]} width={112} height={100} />
            <div className="line-info">
              <Link href={"/" + lang + "/product/" + p.slug}>
                {p.name[lang]}
              </Link>
              <small>
                {v.label[lang]} ·{" "}
                {t(lang, p.kind === "digital" ? "دیجیتال" : "فیزیکی", p.kind)}
              </small>
              <strong>{money(lang, v.price * l.quantity)}</strong>
            </div>
            <div className="quantity">
              <button
                aria-label={t(lang, "کاهش تعداد", "Decrease quantity")}
                onClick={() => qty(l.productId, l.variantId, l.quantity - 1)}
              >
                <Minus size={16} />
              </button>
              <span>{l.quantity.toLocaleString(lang)}</span>
              <button
                aria-label={t(lang, "افزایش تعداد", "Increase quantity")}
                disabled={l.quantity >= v.stock}
                onClick={() => qty(l.productId, l.variantId, l.quantity + 1)}
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              className="icon-btn"
              aria-label={t(lang, "حذف", "Remove")}
              onClick={() => qty(l.productId, l.variantId, 0)}
            >
              <Trash2 size={18} />
            </button>
          </article>
        );
      })}
    </div>
  );
}
export function Empty({ fa, en }: { fa: string; en: string }) {
  const { lang } = useStore();
  return (
    <div className="empty">
      <Gamepad2 size={44} />
      <h2>{t(lang, fa, en)}</h2>
      <Link className="button" href={"/" + lang + "/shop"}>
        {t(lang, "مشاهده فروشگاه", "Browse shop")}
        <ChevronLeft size={17} />
      </Link>
    </div>
  );
}
