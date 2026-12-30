"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Smartphone, ShieldCheck } from "lucide-react";
import { normalizeDigits, validMobile } from "@/lib/input";
import { DEMO_OTP } from "@/config/demo";
import { commerceErrorText } from "@/commerce/errors";
import { useStore } from "@/commerce/store-provider";
import { t } from "@/lib/i18n";

export function LoginPage() {
  const { lang, login, phone, requestOtp, ready, capabilities } = useStore();
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) inputRef.current?.focus();
  }, [sent]);
  useEffect(() => {
    if (error) inputRef.current?.focus();
  }, [error]);
  if (!capabilities.otpDemo)
    return (
      <div className="container page">
        <p>{commerceErrorText(lang, "unsupported")}</p>
      </div>
    );
  return (
    <div className="container page auth-page">
      <div className="auth-layout">
        <div className="auth-art" aria-hidden="true">
          <img src="/images/console.webp" alt="" width={540} height={420} />
        </div>
        <div className="auth form-panel">
          <div className="auth-icon">
            {sent ? (
              <ShieldCheck size={28} aria-hidden="true" />
            ) : (
              <Smartphone size={28} aria-hidden="true" />
            )}
          </div>
          <h1>
            {sent && !phone
              ? t(lang, "تأیید شماره موبایل", "Verify mobile number")
              : t(lang, "ورود به حساب", "Sign in")}
          </h1>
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
                  const requested = requestOtp(mobile);
                  if (!requested.ok) {
                    setError(commerceErrorText(lang, requested.code));
                    return;
                  }
                  setMobile(requested.value.phone);
                  moved.current = true;
                  setSent(true);
                } else {
                  const verified = login(mobile, code);
                  if (!verified.ok)
                    setError(commerceErrorText(lang, verified.code));
                }
              }}
            >
              {!sent ? (
                <label>
                  {t(lang, "شماره موبایل نمونه", "Sample mobile")}
                  <input
                    ref={inputRef}
                    dir="ltr"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    maxLength={11}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "login-error" : undefined}
                    placeholder="09120000000"
                    value={mobile}
                    onChange={(e) => {
                      setError("");
                      setMobile(normalizeDigits(e.target.value));
                    }}
                  />
                </label>
              ) : (
                <label>
                  {t(lang, "کد آزمایشی: " + DEMO_OTP, "Demo code: " + DEMO_OTP)}
                  <input
                    ref={inputRef}
                    dir="ltr"
                    inputMode="numeric"
                    key="otp"
                    autoComplete="one-time-code"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "login-error" : undefined}
                    className="otp-input"
                    maxLength={6}
                    value={code}
                    onChange={(e) => {
                      setError("");
                      setCode(normalizeDigits(e.target.value));
                    }}
                  />
                </label>
              )}
              {sent && (
                <p className="auth-mobile" dir="ltr">
                  {mobile}
                </p>
              )}
              {error && (
                <p id="login-error" role="alert">
                  {error}
                </p>
              )}
              <button className="button" disabled={!ready}>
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
                    moved.current = true;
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
    </div>
  );
}
