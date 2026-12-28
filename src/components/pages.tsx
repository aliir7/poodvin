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
import {
  normalizeDigits,
  normalizeMobile,
  validMobile,
  searchKey,
} from "@/lib/input";
import type { Product, Order, Category } from "@/commerce/contracts";
import { useStore, ProductCard, CartLines, Empty } from "./store";
import { money, t } from "@/lib/i18n";
import { totals, isCouponValid } from "@/commerce/cart";
export function Catalog({ category }: { category?: Category }) {
  return (
    <Suspense fallback={<div className="container page">…</div>}>
      <CatalogContent category={category} />
    </Suspense>
  );
}
function CatalogContent({ category }: { category?: Category }) {
  const { products, lang } = useStore();
  const params = useSearchParams();
  const queryText = params.get("q") ?? "";
  const [q, setQ] = useState(queryText);
  // Keep the text input synchronous while App Router catches up with history changes.
  useEffect(() => {
    if (queryText === (new URLSearchParams(location.search).get("q") ?? ""))
      setQ(queryText);
  }, [queryText]);
  const kind =
    ["physical", "digital"].find((k) => params.get("kind") === k) ?? "all";
  const sort = params.get("sort") ?? "featured";
  const platform = params.get("platform") ?? "all";
  function update(key?: string, value?: string) {
    const query = new URLSearchParams(key ? location.search : "");
    if (!key || key === "q") setQ(value ?? "");
    if (key) {
      if (value && (key === "q" || !["all", "featured"].includes(value)))
        query.set(key, value);
      else query.delete(key);
    }
    const next = query.toString();
    window.history.replaceState(
      null,
      "",
      location.pathname + (next ? "?" + next : ""),
    );
  }
  const term = searchKey(q);
  const filtered = products
    .filter(
      (p) =>
        (!category || p.category === category.slug) &&
        (kind === "all" || p.kind === kind) &&
        (platform === "all" || p.platform === platform) &&
        [p.name.fa, p.name.en, p.platform].some((field) =>
          searchKey(field).includes(term),
        ),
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
      <h1>{category?.name[lang] ?? t(lang, "فروشگاه", "Shop")}</h1>
      <div className="filters">
        <label className="search-field">
          <Search size={20} />
          <input
            aria-label={t(lang, "جستجو", "Search")}
            placeholder={t(lang, "جستجوی محصولات...", "Search products...")}
            value={q}
            onChange={(e) => update("q", e.target.value)}
          />
        </label>
        <select
          aria-label={t(lang, "نوع محصول", "Product type")}
          value={kind}
          onChange={(e) => update("kind", e.target.value)}
        >
          <option value="all">{t(lang, "همه محصولات", "All products")}</option>
          <option value="physical">{t(lang, "فیزیکی", "Physical")}</option>
          <option value="digital">{t(lang, "دیجیتال", "Digital")}</option>
        </select>
        <select
          aria-label={t(lang, "پلتفرم", "Platform")}
          value={platform}
          onChange={(e) => update("platform", e.target.value)}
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
          onChange={(e) => update("sort", e.target.value)}
        >
          <option value="featured">{t(lang, "پیشنهادی", "Featured")}</option>
          <option value="low">{t(lang, "ارزان‌ترین", "Lowest price")}</option>
          <option value="high">{t(lang, "گران‌ترین", "Highest price")}</option>
        </select>
      </div>
      <div className="filter-status">
        <p className="muted" aria-live="polite">
          {filtered.length.toLocaleString(lang)}{" "}
          {t(lang, "محصول", filtered.length === 1 ? "product" : "products")}
        </p>
        {params.size > 0 && (
          <button onClick={() => update()}>
            {t(lang, "پاک کردن فیلترها", "Clear filters")}
          </button>
        )}
      </div>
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
        <div
          className="detail-image"
          data-kind={p.kind}
          data-edition={p.edition}
        >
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
              aria-label={t(lang, "علاقه‌مندی", "Wishlist")}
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
export function CheckoutPage() {
  const { cart, products, lang, checkout, phone } = useStore();
  const [result, setResult] = useState<Order>();
  const [fail, setFail] = useState(false);

  const [coupon, setCoupon] = useState("");
  const [mode, setMode] = useState("success");
  const shipping = cart.some(
    (l) => products.find((p) => p.id === l.productId)?.kind === "physical",
  );
  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<{ name: string; phone: string; address: string }>({
    defaultValues: { name: "", phone, address: "" },
  });
  useEffect(() => {
    if (phone) setValue("phone", phone);
  }, [phone, setValue]);
  const badCoupon = !!coupon.trim() && !isCouponValid(coupon);
  function submit() {
    if (badCoupon) return;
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
              <input
                {...register("name", { validate: (v) => v.trim().length >= 2 })}
              />
              {errors.name && (
                <small role="alert">
                  {t(
                    lang,
                    "نام را با حداقل دو حرف وارد کنید",
                    "Enter at least two characters",
                  )}
                </small>
              )}
            </label>
            <label>
              {t(lang, "شماره موبایل نمونه", "Sample mobile")}
              <input
                dir="ltr"
                type="tel"
                placeholder="09120000000"
                aria-invalid={!!errors.phone}
                {...register("phone", { validate: validMobile })}
              />
              {errors.phone && (
                <small role="alert">
                  {t(
                    lang,
                    "شماره موبایل را با ۰۹ و ۱۱ رقم وارد کنید.",
                    "Enter an Iranian mobile number starting with 09.",
                  )}
                </small>
              )}
            </label>
            {shipping && (
              <label>
                {t(lang, "آدرس ارسال نمونه", "Sample shipping address")}
                <textarea
                  aria-invalid={!!errors.address}
                  {...register("address", {
                    validate: (v) => v.trim().length >= 5,
                  })}
                />
                {errors.address && (
                  <small role="alert">
                    {t(
                      lang,
                      "نشانی را با حداقل پنج حرف وارد کنید.",
                      "Enter at least five characters for the address.",
                    )}
                  </small>
                )}
              </label>
            )}
            <label>
              {t(lang, "کد تخفیف (POOD10)", "Coupon (POOD10)")}
              <input
                dir="ltr"
                aria-invalid={badCoupon}
                value={coupon}
                onChange={(e) => setCoupon(normalizeDigits(e.target.value))}
              />
              {badCoupon ? (
                <small role="alert">
                  {t(
                    lang,
                    "کد معتبر نیست. آن را اصلاح یا حذف کنید.",
                    "Invalid coupon. Correct or remove it.",
                  )}
                </small>
              ) : (
                coupon.trim() && (
                  <small className="stock" role="status">
                    {t(lang, "۱۰٪ تخفیف اعمال شد", "10% discount applied")}
                  </small>
                )
              )}
            </label>
            <label>
              {t(lang, "نتیجه درگاه آزمایشی", "Test gateway result")}
              <select
                value={mode}
                onChange={(e) => {
                  setMode(e.target.value);
                  setFail(false);
                }}
              >
                <option value="success">{t(lang, "موفق", "Success")}</option>
                <option value="fail">{t(lang, "ناموفق", "Failure")}</option>
              </select>
            </label>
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
            <button className="button" type="submit" disabled={badCoupon}>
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
                if (!validMobile(mobile)) {
                  setError(
                    t(
                      lang,
                      "شماره نمونه ۱۱ رقمی وارد کنید.",
                      "Enter an 11-digit sample number.",
                    ),
                  );
                  return;
                }
                setMobile(normalizeMobile(mobile));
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
                  onChange={(e) => setMobile(normalizeDigits(e.target.value))}
                />
              </label>
            ) : (
              <label>
                {t(lang, "کد آزمایشی: 123456", "Demo code: 123456")}
                <input
                  dir="ltr"
                  inputMode="numeric"
                  key="otp"
                  autoFocus
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(normalizeDigits(e.target.value))}
                />
              </label>
            )}
            {sent && (
              <p className="muted" dir="ltr">
                {mobile}
              </p>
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
                  setError("");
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
  const { lang, orders, products } = useStore();
  return (
    <div className="container page">
      <h1>{t(lang, "سفارش‌های آزمایشی", "Demo orders")}</h1>
      {orders.length ? (
        orders.map((o) => (
          <article key={o.id} className="form-panel order">
            <h2>{o.id}</h2>
            <time dateTime={o.createdAt}>
              {new Date(o.createdAt).toLocaleDateString(lang, {
                dateStyle: "medium",
              })}
            </time>
            <ul>
              {o.lines.map((line) => {
                const product = products.find((p) => p.id === line.productId);
                const variant = product?.variants.find(
                  (v) => v.id === line.variantId,
                );
                return (
                  <li key={JSON.stringify([line.productId, line.variantId])}>
                    <span>
                      {product?.name[lang] ?? line.productId} ·{" "}
                      {variant?.label[lang] ?? line.variantId}
                    </span>
                    <b>× {line.quantity.toLocaleString(lang)}</b>
                  </li>
                );
              })}
            </ul>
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
