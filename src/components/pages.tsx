"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  CheckCircle2,
  Search,
  ShoppingBag,
  Heart,
  ArrowUpRight,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Product, Order } from "@/commerce/contracts";
import { useStore, ProductCard, CartLines, Empty } from "./store";
import { money, t } from "@/lib/i18n";
import { totals } from "@/commerce/cart";
export function Catalog({ category }: { category?: string }) {
  return (
    <Suspense fallback={<div className="container page">…</div>}>
      <CatalogContent category={category} />
    </Suspense>
  );
}
function CatalogContent({ category }: { category?: string }) {
  const { products, lang } = useStore();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [kind, setKind] = useState(params.get("kind") ?? "all");
  const [sort, setSort] = useState("featured");
  const [platform, setPlatform] = useState("all");
  const filtered = products
    .filter(
      (p) =>
        (!category || p.category === category) &&
        (kind === "all" || p.kind === kind) &&
        (platform === "all" || p.platform === platform) &&
        `${p.name[lang]} ${p.platform}`.toLowerCase().includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : 0,
    );
  return (
    <div className="container page">
      <h1>{t(lang, "فروشگاه", "Shop")}</h1>
      <div className="filters">
        <label className="search-field">
          <Search size={20} />
          <input
            aria-label={t(lang, "جستجو", "Search")}
            placeholder={t(lang, "جستجوی محصولات...", "Search products...")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <select
          aria-label={t(lang, "نوع محصول", "Product type")}
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option value="all">{t(lang, "همه محصولات", "All products")}</option>
          <option value="physical">{t(lang, "فیزیکی", "Physical")}</option>
          <option value="digital">{t(lang, "دیجیتال", "Digital")}</option>
        </select>
        <select
          aria-label={t(lang, "پلتفرم", "Platform")}
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
        >
          <option value="all">
            {t(lang, "همه پلتفرم‌ها", "All platforms")}
          </option>
          {[...new Set(products.map((p) => p.platform))].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label={t(lang, "مرتب‌سازی", "Sort")}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="featured">{t(lang, "پیشنهادی", "Featured")}</option>
          <option value="low">{t(lang, "ارزان‌ترین", "Lowest price")}</option>
          <option value="high">{t(lang, "گران‌ترین", "Highest price")}</option>
        </select>
      </div>
      <p className="muted">
        {filtered.length} {t(lang, "محصول", "products")}
      </p>
      {filtered.length ? (
        <div className="product-grid">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <Empty fa="محصولی پیدا نشد" en="No products found" />
      )}
    </div>
  );
}
export function Detail({ product: p }: { product: Product }) {
  const { lang, add, toggle, favorite, products } = useStore();
  const [id, setId] = useState(p.variants[0].id);
  const variant = p.variants.find((v) => v.id === id)!;
  return (
    <div className="container page">
      <Link href={"/" + lang + "/shop"} className="back">
        {t(lang, "بازگشت به فروشگاه", "Back to shop")}
        <ChevronLeft size={16} />
      </Link>
      <div className="detail">
        <div className="detail-image">
          <img src={p.image} alt={p.name[lang]} width={640} height={560} />
        </div>
        <div className="detail-copy">
          <span className="kind-tag static">
            {t(
              lang,
              p.kind === "digital" ? "تحویل دیجیتال" : "ارسال فیزیکی",
              p.kind === "digital" ? "Digital delivery" : "Physical shipping",
            )}
          </span>
          <h1>{p.name[lang]}</h1>
          <p className="muted">{p.platform}</p>
          <p>{p.description[lang]}</p>
          <label>{t(lang, "انتخاب نسخه", "Choose edition")}</label>
          <div className="variants">
            {p.variants.map((v) => (
              <button
                key={v.id}
                aria-pressed={id === v.id}
                className={id === v.id ? "selected" : ""}
                onClick={() => setId(v.id)}
              >
                {v.label[lang]}
              </button>
            ))}
          </div>
          <p className="stock">
            {variant.stock
              ? t(lang, "موجود در انبار", "In stock")
              : t(lang, "ناموجود", "Out of stock")}
          </p>
          <strong className="detail-price">{money(lang, variant.price)}</strong>
          <div className="hero-actions">
            <button
              className="button"
              disabled={!variant.stock}
              onClick={() => add(p.id, id)}
            >
              <ShoppingBag size={20} />
              {t(lang, "افزودن به سبد", "Add to cart")}
            </button>
            <button
              className="secondary-button"
              aria-pressed={favorite.includes(p.id)}
              onClick={() => toggle(p.id)}
            >
              <Heart
                size={20}
                fill={favorite.includes(p.id) ? "currentColor" : "none"}
              />
            </button>
          </div>
        </div>
      </div>
      <h2>{t(lang, "محصولات مرتبط", "Related products")}</h2>
      <div className="product-grid">
        {products
          .filter((x) => x.id !== p.id && x.kind === p.kind)
          .slice(0, 4)
          .map((x) => (
            <ProductCard key={x.id} product={x} />
          ))}
      </div>
    </div>
  );
}
function Summary({
  coupon = "",
  children,
}: {
  coupon?: string;
  children: React.ReactNode;
}) {
  const { cart, products, lang } = useStore();
  const s = totals(cart, products, coupon);
  return (
    <aside className="summary">
      <h2>{t(lang, "خلاصه سفارش", "Order summary")}</h2>
      {[
        [t(lang, "مجموع", "Subtotal"), s.subtotal],
        [t(lang, "ارسال", "Shipping"), s.shipping],
        [t(lang, "تخفیف", "Discount"), s.discount],
      ].map(([k, v]) => (
        <div key={String(k)}>
          <span>{k}</span>
          <strong>{money(lang, Number(v))}</strong>
        </div>
      ))}
      <div className="total">
        <span>{t(lang, "مبلغ نهایی", "Total")}</span>
        <strong>{money(lang, s.total)}</strong>
      </div>
      {children}
    </aside>
  );
}
export function CartPage() {
  const { cart, lang } = useStore();
  return (
    <div className="container page">
      <h1>{t(lang, "سبد خرید", "Shopping cart")}</h1>
      {cart.length ? (
        <div className="split">
          <CartLines />
          <Summary>
            <Link className="button" href={"/" + lang + "/checkout"}>
              {t(lang, "تسویه حساب", "Checkout")}
              <ArrowUpRight size={19} />
            </Link>
          </Summary>
        </div>
      ) : (
        <Empty fa="سبد خرید خالی است" en="Your cart is empty" />
      )}
    </div>
  );
}
const schema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().regex(/^[0-9+]{8,15}$/),
  address: z.string().optional(),
  coupon: z.string().optional(),
});
export function CheckoutPage() {
  const { cart, products, lang, checkout, phone } = useStore();
  const [result, setResult] = useState<Order>();
  const [fail, setFail] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [mode, setMode] = useState("success");
  const shipping = cart.some(
    (l) => products.find((p) => p.id === l.productId)?.kind === "physical",
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ name: string; phone: string; address: string }>({
    defaultValues: { name: "", phone, address: "" },
  });
  function submit(data: { name: string; phone: string; address: string }) {
    setInvalid(false);
    if (
      !schema.safeParse(data).success ||
      (shipping && data.address.trim().length < 5)
    ) {
      setInvalid(true);
      return;
    }
    if (mode === "fail") {
      setFail(true);
      return;
    }
    setFail(false);
    setResult(checkout(coupon));
  }
  if (result)
    return (
      <div className="container page">
        <div className="success">
          <CheckCircle2 size={52} />
          <h1>{t(lang, "سفارش آزمایشی ثبت شد", "Demo order complete")}</h1>
          <p>{result.id}</p>
          <p>
            {t(
              lang,
              "هیچ مبلغ واقعی پرداخت نشده است.",
              "No real payment was made.",
            )}
          </p>
          {result.codes.map((c) => (
            <p key={c.code}>
              {c.name}: <code dir="ltr">{c.code}</code>
            </p>
          ))}
          <Link className="button" href={"/" + lang + "/orders"}>
            {t(lang, "مشاهده سفارش‌ها", "View orders")}
          </Link>
        </div>
      </div>
    );
  return (
    <div className="container page">
      <h1>{t(lang, "تسویه حساب", "Checkout")}</h1>
      {cart.length ? (
        <form className="split" onSubmit={handleSubmit(submit)}>
          <div className="form-panel">
            <p className="demo-note">
              {t(
                lang,
                "پرداخت و تحویل کد فقط آزمایشی است. اطلاعات واقعی وارد نکنید.",
                "Payment and code delivery are simulated. Do not enter real personal data.",
              )}
            </p>
            <label>
              {t(lang, "نام نمونه", "Sample name")}
              <input {...register("name", { required: true })} />
              {errors.name && (
                <small role="alert">
                  {t(lang, "نام را وارد کنید", "Enter a name")}
                </small>
              )}
            </label>
            <label>
              {t(lang, "شماره موبایل نمونه", "Sample mobile")}
              <input
                dir="ltr"
                type="tel"
                {...register("phone", { required: true })}
              />
            </label>
            {shipping && (
              <label>
                {t(lang, "آدرس ارسال نمونه", "Sample shipping address")}
                <textarea {...register("address", { required: true })} />
              </label>
            )}
            <label>
              {t(lang, "کد تخفیف (POOD10)", "Coupon (POOD10)")}
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
              />
            </label>
            <label>
              {t(lang, "نتیجه درگاه آزمایشی", "Test gateway result")}
              <select value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="success">{t(lang, "موفق", "Success")}</option>
                <option value="fail">{t(lang, "ناموفق", "Failure")}</option>
              </select>
            </label>
            {invalid && (
              <p role="alert">
                {t(
                  lang,
                  "اطلاعات نمونه را کامل کنید.",
                  "Complete sample details.",
                )}
              </p>
            )}
            {fail && (
              <p role="alert">
                {t(
                  lang,
                  "پرداخت آزمایشی ناموفق بود. دوباره تلاش کنید.",
                  "Test payment failed. Try again.",
                )}
              </p>
            )}
          </div>
          <Summary coupon={coupon}>
            <button className="button" type="submit">
              {t(lang, "پرداخت آزمایشی", "Simulate payment")}
            </button>
          </Summary>
        </form>
      ) : (
        <Empty fa="سبد خرید خالی است" en="Your cart is empty" />
      )}
    </div>
  );
}
export function LoginPage() {
  const { lang, login, phone } = useStore();
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="container page">
      <div className="auth form-panel">
        <h1>{t(lang, "ورود به حساب", "Sign in")}</h1>
        <p className="demo-note">
          {t(
            lang,
            "ورود آزمایشی؛ پیامکی ارسال نمی‌شود.",
            "Demo sign-in; no SMS is sent.",
          )}
        </p>
        {phone ? (
          <Link className="button" href={"/" + lang + "/account"}>
            {t(lang, "حساب کاربری", "My account")}
          </Link>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              if (!sent) {
                if (!/^09\d{9}$/.test(mobile)) {
                  setError(
                    t(
                      lang,
                      "شماره نمونه ۱۱ رقمی وارد کنید.",
                      "Enter an 11-digit sample number.",
                    ),
                  );
                  return;
                }
                setSent(true);
              } else if (code === "123456") {
                login(mobile);
              } else setError(t(lang, "کد صحیح نیست.", "Incorrect code."));
            }}
          >
            {!sent ? (
              <label>
                {t(lang, "شماره موبایل نمونه", "Sample mobile")}
                <input
                  dir="ltr"
                  inputMode="tel"
                  placeholder="09120000000"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                />
              </label>
            ) : (
              <label>
                {t(lang, "کد آزمایشی: 123456", "Demo code: 123456")}
                <input
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="button">
              {sent
                ? t(lang, "تأیید کد", "Verify code")
                : t(lang, "دریافت کد آزمایشی", "Get demo code")}
            </button>
            {sent && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setSent(false);
                  setCode("");
                }}
              >
                {t(lang, "تغییر شماره", "Change number")}
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
export function AccountPage() {
  const { lang, phone, logout } = useStore();
  return (
    <div className="container page">
      <h1>{t(lang, "حساب کاربری", "Account")}</h1>
      <div className="form-panel">
        {phone ? (
          <>
            <p dir="ltr">{phone}</p>
            <Link className="button" href={"/" + lang + "/orders"}>
              {t(lang, "سفارش‌های من", "My orders")}
            </Link>
            <button className="secondary-button" onClick={logout}>
              {t(lang, "خروج", "Sign out")}
            </button>
          </>
        ) : (
          <Link className="button" href={"/" + lang + "/login"}>
            {t(lang, "ورود آزمایشی", "Demo sign-in")}
          </Link>
        )}
      </div>
    </div>
  );
}
export function OrdersPage() {
  const { lang, orders } = useStore();
  return (
    <div className="container page">
      <h1>{t(lang, "سفارش‌های آزمایشی", "Demo orders")}</h1>
      {orders.length ? (
        orders.map((o) => (
          <article key={o.id} className="form-panel order">
            <h2>{o.id}</h2>
            <p>
              {money(lang, o.total)} ·{" "}
              {t(lang, "پرداخت آزمایشی موفق", "Simulated payment successful")}
            </p>
            {o.codes.map((c) => (
              <p key={c.code}>
                {c.name} <code dir="ltr">{c.code}</code>
              </p>
            ))}
          </article>
        ))
      ) : (
        <Empty fa="سفارشی وجود ندارد" en="No orders yet" />
      )}
    </div>
  );
}
export function WishlistPage() {
  const { lang, products, favorite } = useStore();
  return (
    <div className="container page">
      <h1>{t(lang, "علاقه‌مندی‌ها", "Wishlist")}</h1>
      {favorite.length ? (
        <div className="product-grid">
          {products
            .filter((p) => favorite.includes(p.id))
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      ) : (
        <Empty fa="لیست علاقه‌مندی خالی است" en="Your wishlist is empty" />
      )}
    </div>
  );
}
