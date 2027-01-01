"use client";
import { useEffect, useId, useState } from "react";
import { Ticket, CircleCheck, X } from "lucide-react";
import { useStore } from "@/commerce/store-provider";
import type { QuoteState } from "@/commerce/use-quote";
import { normalizeDigits } from "@/lib/input";
import { t } from "@/lib/i18n";

// A quote is authoritative; submitting a code only asks the adapter to validate it.
export function CouponField({ quoteState, disabled = false, onDirtyChange, onApply }: {
  quoteState: QuoteState;
  disabled?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  onApply?: () => void;
}) {
  const { lang, provider, coupon, setCoupon, capabilities } = useStore();
  const [draft, setDraft] = useState(coupon);
  const id = useId();
  useEffect(() => setDraft(coupon), [coupon]);
  const dirty = normalizeDigits(draft).trim() !== coupon;
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);
  if (!capabilities.coupon) return null;
  const result = quoteState.result;
  const bad = Boolean(coupon && result?.ok && result.value.couponStatus === "invalid");
  const applied = Boolean(coupon && result?.ok && result.value.couponStatus === "applied");
  const apply = () => {
    if (disabled) return;
    setCoupon(draft);
    onApply?.();
    if (!dirty) quoteState.refresh();
  };
  return (
    <section className="coupon-field" aria-label={t(lang, "تخفیف سفارش", "Order discount")}>
      <label htmlFor={id}><Ticket size={18} aria-hidden="true"/>
        {provider === "demo" ? t(lang, "کد تخفیف (POOD10)", "Coupon (POOD10)") : t(lang, "کد تخفیف", "Coupon")}
      </label>
      <div className="coupon-controls">
        <input id={id} dir="ltr" value={draft} placeholder={t(lang, "کد تخفیف", "Enter code")}
          readOnly={disabled} maxLength={100} autoComplete="off"
          aria-invalid={bad && !dirty} aria-describedby={id + "-status"}
          onChange={(e) => setDraft(normalizeDigits(e.target.value))}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } }}/>
        <button type="button" className="button" disabled={disabled || !draft.trim()}
          onClick={apply}>{t(lang, "اعمال کد", "Apply code")}</button>
        {(coupon || draft) && <button type="button" className="coupon-remove secondary-button"
          disabled={disabled} aria-label={t(lang, "حذف کد تخفیف", "Remove coupon")}
          onClick={() => { setDraft(""); setCoupon(""); onApply?.(); }}>
          <X size={18}/>
        </button>}
      </div>
      <div id={id + "-status"} className="coupon-status">
        {dirty ? <small>{t(lang, "برای محاسبه تخفیف، کد را اعمال کنید.", "Apply the code to update the quote.")}</small>
          : bad ? <small role="alert" className="field-error">{t(lang, "کد معتبر نیست. آن را اصلاح یا حذف کنید.", "Invalid coupon. Correct or remove it.")}</small>
          : applied ? <small role="status" className="coupon-success"><CircleCheck size={17}/>{provider === "demo"
            ? t(lang, "۱۰٪ تخفیف اعمال شد", "10% discount applied")
            : t(lang, "تخفیف اعمال شد", "Discount applied")}</small>
          : coupon && !result ? <small role="status">{t(lang, "در حال بررسی کد…", "Checking code…")}</small> : null}
      </div>
    </section>
  );
}
