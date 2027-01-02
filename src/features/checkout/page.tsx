"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { validMobile } from "@/lib/input";
import type { CommerceErrorCode, Order } from "@/commerce/contracts";
import type { DemoPayment } from "@/config/demo";
import { commerceErrorText } from "@/commerce/errors";
import { useStore } from "@/commerce/store-provider";
import { Empty } from "@/components/ui/empty";
import { t } from "@/lib/i18n";
import { useQuote } from "@/commerce/use-quote";
import { Summary } from "@/features/cart/summary";
import { useDemoProfile } from "@/features/account/use-demo-profile";
import { CouponField } from "@/features/cart/coupon";

export function CheckoutPage() {
  const {
    cart,
    lang,
    checkout,
    phone,
    ready,
    capabilities,
    provider,
    busy,
    sessionError,
    products,
    coupon,
  } = useStore();
  const [result, setResult] = useState<Order>();
  const [redirect, setRedirect] = useState<string>();
  const isDemo = provider === "demo";
  const { profile, ready: profileReady } = useDemoProfile(phone, isDemo);
  const [error, setError] = useState<CommerceErrorCode | null>(null);
  const uncertain = provider !== "demo" && error === "unavailable";

  const [couponDirty, setCouponDirty] = useState(false);
  const [mode, setMode] = useState<DemoPayment>("success");
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<{ name: string; phone: string; address: string }>({
    defaultValues: { name: "", phone, address: "" },
  });
  useEffect(() => {
    if (phone) setValue("phone", phone);
  }, [phone, setValue]);
  const address = useWatch({ control, name: "address" }) ?? "";
  const quoteState = useQuote(
    capabilities.coupon ? coupon.trim() : "",
    !isDemo && address.trim().length >= 5 ? address.trim() : "",
    capabilities.checkout && cart.length > 0,
  );
  const quoted = quoteState.result;
  const shipping = quoted?.ok
    ? quoted.value.shippingRequired
    : (quoteState.shippingRequired ??
      cart.some(
        (l) => products.find((p) => p.id === l.productId)?.kind === "physical",
      ));
  const badCoupon = quoted?.ok && quoted.value.couponStatus === "invalid";
  const canPay = !!(
    ready &&
    !busy &&
    quoted?.ok &&
    !badCoupon &&
    !couponDirty &&
    (isDemo || quoted.value.checkoutReady) &&
    !redirect
  );

  async function submit(data: {
    name: string;
    phone: string;
    address: string;
  }) {
    if (!canPay || !quoted?.ok) return;
    const outcome = await checkout(
      {
        customer: { name: data.name, phone: data.phone },
        shippingAddress: shipping ? data.address.trim() : undefined,
        coupon: capabilities.coupon ? coupon.trim() : "",
        quoteReference: quoted.value.reference,
      },
      mode,
    );
    if (!outcome.ok) {
      setError(outcome.code);
      return;
    }
    setError(null);
    if (outcome.value.kind === "demo-complete") setResult(outcome.value.order);
    else {
      setRedirect(outcome.value.url);
      window.location.assign(outcome.value.url);
    }
  }
  if (!capabilities.checkout)
    return (
      <div className="container page">
        <p>{commerceErrorText(lang, "unsupported")}</p>
      </div>
    );
  if (!ready && sessionError) return null;
  if (redirect)
    return (
      <div className="container page">
        <p role="status">
          {t(lang, "در حال انتقال به درگاه پرداخت…", "Redirecting to payment…")}
        </p>
        <a className="button" href={redirect}>
          {t(lang, "ادامه پرداخت", "Continue to payment")}
        </a>
      </div>
    );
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
          {capabilities.digitalDelivery && result.codes.map((c) => (
            <p key={c.code}>
              {c.name}: <code dir="ltr">{c.code}</code>
            </p>
          ))}
          <Link className="secondary-button" href={"/"+lang+"/payment-result?reference="+encodeURIComponent(result.id)}>{t(lang,"نتیجه پرداخت آزمایشی","Demo payment result")}</Link>
          <Link className="button" href={"/" + lang + "/orders"}>
            {t(lang, "مشاهده سفارش‌ها", "View orders")}
          </Link>
        </div>
      </div>
    );
  return (
    <div className="container page checkout-page">
      <nav
        className="checkout-steps"
        aria-label={t(lang, "مراحل خرید", "Checkout steps")}
      >
        <Link href={"/" + lang + "/cart"}>{t(lang, "سبد خرید", "Cart")}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="step">{t(lang, "تسویه حساب", "Checkout")}</span>
      </nav>
      <h1>{t(lang, "تسویه حساب", "Checkout")}</h1>
      {!ready ? (
        <p role="status">
          {t(lang, "در حال اتصال به فروشگاه…", "Connecting to the store…")}
        </p>
      ) : cart.length ? (
        <form className="split" onSubmit={handleSubmit(submit)}>
          <div className="form-panel checkout-form">
            <h2>{t(lang, "اطلاعات سفارش", "Order details")}</h2>
            {isDemo && (
              <p className="demo-note">
                {t(
                  lang,
                  "پرداخت فقط آزمایشی است. اطلاعات واقعی وارد نکنید.",
                  "Payment is simulated. Do not enter real personal data.",
                )}
              </p>
            )}
            <label>
              {t(
                lang,
                isDemo ? "نام نمونه" : "نام و نام خانوادگی",
                isDemo ? "Sample name" : "Full name",
              )}
              <input
                readOnly={busy || uncertain}
                maxLength={200}
                aria-invalid={!!errors.name}
                aria-describedby={
                  errors.name ? "checkout-name-error" : undefined
                }
                {...register("name", { validate: (v) => v.trim().length >= 2 })}
              />
              {errors.name && (
                <small id="checkout-name-error" role="alert">
                  {t(
                    lang,
                    "نام را با حداقل دو حرف وارد کنید",
                    "Enter at least two characters",
                  )}
                </small>
              )}
            </label>
            <label>
              {t(
                lang,
                isDemo ? "شماره موبایل نمونه" : "شماره موبایل",
                isDemo ? "Sample mobile" : "Mobile number",
              )}
              <input
                dir="ltr"
                type="tel"
                readOnly={busy || uncertain}
                maxLength={20}
                placeholder="09120000000"
                aria-invalid={!!errors.phone}
                aria-describedby={
                  errors.phone ? "checkout-phone-error" : undefined
                }
                {...register("phone", { validate: validMobile })}
              />
              {errors.phone && (
                <small id="checkout-phone-error" role="alert">
                  {t(
                    lang,
                    "شماره موبایل را با ۰۹ و ۱۱ رقم وارد کنید.",
                    "Enter an Iranian mobile number starting with 09.",
                  )}
                </small>
              )}
            </label>
            {shipping && isDemo && profileReady && profile.addresses.length > 0 && (
              <label>{t(lang, "انتخاب آدرس نمونه ذخیره‌شده", "Select saved sample address")}
                <select defaultValue="" disabled={busy || uncertain} onChange={(e) => {
                  const selected = profile.addresses.find((a) => a.id === e.target.value);
                  if (selected) setValue("address", selected.address, { shouldValidate: true });
                }}>
                  <option value="">{t(lang, "ورود دستی نشانی", "Enter address manually")}</option>
                  {profile.addresses.map((a) => <option key={a.id} value={a.id}>{a.label}{a.id === profile.primaryAddress ? t(lang, " (پیش‌فرض)", " (default)") : ""}</option>)}
                </select>
              </label>
            )}
            {shipping && (
              <label>
                {t(
                  lang,
                  isDemo ? "آدرس ارسال نمونه" : "نشانی ارسال",
                  isDemo ? "Sample shipping address" : "Shipping address",
                )}
                <textarea
                  readOnly={busy || uncertain}
                  maxLength={1000}
                  aria-invalid={!!errors.address}
                  aria-describedby={
                    errors.address ? "checkout-address-error" : undefined
                  }
                  {...register("address", {
                    validate: (v) => v.trim().length >= 5,
                  })}
                />
                {errors.address && (
                  <small id="checkout-address-error" role="alert">
                    {t(
                      lang,
                      "نشانی را با حداقل پنج حرف وارد کنید.",
                      "Enter at least five characters for the address.",
                    )}
                  </small>
                )}
              </label>
            )}
            {capabilities.coupon && (
              <CouponField quoteState={quoteState} disabled={busy || uncertain}
                onDirtyChange={setCouponDirty} onApply={() => setError(null)} />
            )}
            {isDemo && (
              <label>
                {t(lang, "نتیجه درگاه آزمایشی", "Test gateway result")}
                <select
                  value={mode}
                  onChange={(e) => {
                    setMode(e.target.value === "fail" ? "fail" : "success");
                    setError(null);
                  }}
                >
                  <option value="success">{t(lang, "موفق", "Success")}</option>
                  <option value="fail">{t(lang, "ناموفق", "Failure")}</option>
                </select>
              </label>
            )}
            {error && (
              <p role="alert">
                {!isDemo && error === "unavailable"
                  ? t(
                      lang,
                      "نتیجه شروع پرداخت مشخص نیست. بدون تغییر اطلاعات دوباره تلاش کنید.",
                      "Payment initiation is uncertain. Retry without changing your details.",
                    )
                  : !isDemo && error === "payment-failed"
                    ? t(
                        lang,
                        "شروع پرداخت ناموفق بود. دوباره تلاش کنید.",
                        "Payment could not be initiated. Try again.",
                      )
                    : !isDemo && error === "invalid-customer"
                      ? t(
                          lang,
                          "اطلاعات مشتری را بررسی کنید.",
                          "Check your customer details.",
                        )
                      : !isDemo && error === "shipping-required"
                        ? t(
                            lang,
                            "نشانی ارسال را وارد کنید.",
                            "Enter your shipping address.",
                          )
                        : commerceErrorText(lang, error)}
              </p>
            )}
          </div>
          <Summary quoteState={quoteState}>
            <button className="button" type="submit" disabled={!canPay}>
              {t(
                lang,
                isDemo ? "پرداخت آزمایشی" : "ادامه پرداخت",
                isDemo ? "Simulate payment" : "Continue to payment",
              )}
            </button>
          </Summary>
        </form>
      ) : (
        <Empty fa="سبد خرید خالی است" en="Your cart is empty" />
      )}
    </div>
  );
}
