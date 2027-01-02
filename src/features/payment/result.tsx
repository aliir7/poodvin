"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/commerce/store-provider";
import type { CommerceResult, PaymentStatus } from "@/commerce/contracts";
import { t } from "@/lib/i18n";
import { reference as referenceSchema } from "@/commerce/session/schema";
import { commerceErrorText } from "@/commerce/errors";

function PaymentResultContent() {
  const {
    lang,
    ready,
    capabilities,
    provider,
    paymentStatus,
    sessionError,
    revision,
    orders,
  } = useStore();
  const params = useSearchParams();
  const references = params.getAll("reference");
  const candidate = referenceSchema.safeParse(
    references.length === 1 ? references[0] : undefined,
  );
  const reference = candidate.success ? candidate.data : "";
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{
    key: string;
    result: CommerceResult<PaymentStatus>;
  }>();
  const key = reference + ":" + attempt + ":" + revision;
  useEffect(() => {
    if (!ready || !capabilities.checkout || provider === "demo" || !reference)
      return;
    let active = true;
    void paymentStatus(reference).then((result) => {
      if (active) setState({ key, result });
    });
    return () => {
      active = false;
    };
  }, [key, ready, provider, capabilities.checkout, paymentStatus, reference]);
  if (!ready && sessionError) return null;
  if (provider === "demo") {
    const order = orders.find(o=>o.id===reference && o.status==="paid-demo");
    return <div className="container page"><h1>{t(lang,"نتیجه پرداخت آزمایشی","Demo payment result")}</h1><div className="form-panel"><p role="status">{!ready?t(lang,"در حال بررسی…","Checking…"):order?t(lang,"سفارش آزمایشی ثبت شد. وجهی منتقل نشده است.","Demo order complete. No money was transferred."):t(lang,"سفارش آزمایشی معتبر پیدا نشد.","No matching demo order was found.")}</p>{order&&<p dir="ltr">{order.id}</p>}<Link className="button" href={"/"+lang+"/orders"}>{t(lang,"مشاهده سفارش‌ها","View orders")}</Link></div></div>;
  }
  if (!capabilities.checkout)
    return (
      <div className="container page">
        <p>{commerceErrorText(lang, "unsupported")}</p>
      </div>
    );
  const result = ready && state?.key === key ? state.result : undefined;
  const message = !reference
    ? t(lang, "شناسه پرداخت در دسترس نیست.", "Payment reference is missing.")
    : !result
      ? t(lang, "در حال بررسی وضعیت پرداخت…", "Checking payment status…")
      : !result.ok
        ? t(
            lang,
            "وضعیت پرداخت قابل تأیید نیست.",
            "Payment status could not be verified.",
          )
        : {
            pending: t(
              lang,
              "پرداخت هنوز تأیید نشده است.",
              "Payment is awaiting confirmation.",
            ),
            paid: t(
              lang,
              "پرداخت توسط فروشگاه تأیید شد.",
              "Payment confirmed by the store.",
            ),
            failed: t(lang, "پرداخت ناموفق بود.", "Payment failed."),
            cancelled: t(lang, "پرداخت لغو شد.", "Payment cancelled."),
          }[result.value.status];
  return (
    <div className="container page">
      <h1>{t(lang, "وضعیت پرداخت", "Payment status")}</h1>
      <div className="form-panel">
        <p role="status">{message}</p>
        {reference && (
          <p dir="ltr" className="muted">
            {reference}
          </p>
        )}
        {reference && ready && (
          <button
            type="button"
            className="secondary-button"
            disabled={!result}
            onClick={() => setAttempt((n) => n + 1)}
          >
            {t(lang, "بررسی دوباره", "Check again")}
          </button>
        )}
        <Link href={"/" + lang + "/shop"} className="button">
          {t(lang, "بازگشت به فروشگاه", "Back to shop")}
        </Link>
      </div>
    </div>
  );
}
export function PaymentResult() {
  return (
    <Suspense fallback={<div className="container page">…</div>}>
      <PaymentResultContent />
    </Suspense>
  );
}
