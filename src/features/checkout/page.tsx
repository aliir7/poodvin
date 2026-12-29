"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { normalizeDigits, validMobile } from "@/lib/input";
import type { CommerceErrorCode, Order } from "@/commerce/contracts";
import type { DemoPayment } from "@/config/demo";
import { commerceErrorText } from "@/commerce/errors";
import { useStore } from "@/commerce/store-provider";
import { Empty } from "@/components/ui/empty";
import { t } from "@/lib/i18n";
import { Summary } from "@/features/cart/summary";

export function CheckoutPage() {
  const { cart, lang, checkout, phone, quote, ready, capabilities } =
    useStore();
  const [result, setResult] = useState<Order>();
  const [error, setError] = useState<CommerceErrorCode | null>(null);

  const [coupon, setCoupon] = useState("");
  const [mode, setMode] = useState<DemoPayment>("success");
  const quoted = quote(coupon);
  const shipping = quoted.ok && quoted.value.shippingRequired;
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
  const badCoupon = quoted.ok && quoted.value.couponStatus === "invalid";
  function submit(data: { name: string; phone: string; address: string }) {
    if (!ready || badCoupon || !quoted.ok) return;
    const outcome = checkout(
      {
        customer: { name: data.name, phone: data.phone },
        shippingAddress: shipping ? data.address : undefined,
        coupon,
      },
      mode,
    );
    if (!outcome.ok) {
      setError(outcome.code);
      return;
    }
    setError(null);
    setResult(outcome.value);
  }
  if (!capabilities.checkout)
    return (
      <div className="container page">
        <p>{commerceErrorText(lang, "unsupported")}</p>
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
            {capabilities.coupon && (
              <label>
                {t(lang, "کد تخفیف (POOD10)", "Coupon (POOD10)")}
                <input
                  dir="ltr"
                  aria-invalid={badCoupon}
                  value={coupon}
                  onChange={(e) => {
                    setError(null);
                    setCoupon(normalizeDigits(e.target.value));
                  }}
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
            )}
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
            {error && <p role="alert">{commerceErrorText(lang, error)}</p>}
          </div>
          <Summary coupon={coupon}>
            <button
              className="button"
              type="submit"
              disabled={!ready || badCoupon || !quoted.ok}
            >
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
