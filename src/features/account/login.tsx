"use client";
import { isFashion, themeHero, themeAccountImage } from "@/config/theme";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Smartphone, ShieldCheck, Info, ArrowUpRight, Pencil, Clock3, RefreshCw, Check } from "lucide-react";
import { normalizeDigits, normalizeMobile, validMobile } from "@/lib/input";
import { DEMO_OTP } from "@/config/demo";
import { commerceErrorText } from "@/commerce/errors";
import { useStore } from "@/commerce/store-provider";
import { t } from "@/lib/i18n";

const RESEND_SECONDS = 60;
export function LoginPage() {
  const { lang, login, phone, requestOtp, ready, capabilities, notify } = useStore();
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) inputRef.current?.focus(); }, [sent]);
  useEffect(() => { if (error) inputRef.current?.focus(); }, [error]);
  useEffect(() => {
    if (!sent || !deadline) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [sent, deadline]);
  function send() {
    setError("");
    if (!validMobile(mobile)) {
      setError(t(lang, "شماره نمونه ۱۱ رقمی وارد کنید.", "Enter an 11-digit sample number."));
      return;
    }
    const requested = requestOtp(mobile);
    if (!requested.ok) { setError(commerceErrorText(lang, requested.code)); return; }
    setMobile(requested.value.phone);
    setCode("");
    moved.current = true;
    setSent(true);
    const at = Date.now(); setNow(at); setDeadline(at + RESEND_SECONDS * 1000);
  }
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
  const timerText = Math.floor(remaining / 60).toLocaleString(lang, {minimumIntegerDigits:2}) + ":" +
    (remaining % 60).toLocaleString(lang,{minimumIntegerDigits:2});
  if (!capabilities.otpDemo) return <div className="container page"><h1>{t(lang,"ورود","Sign in")}</h1><p>{commerceErrorText(lang, "unsupported")}</p></div>;
  return <div className="container page auth-page">
    <div className="auth-layout auth-redesign" data-step={sent ? "verify" : "mobile"}>
      <div className="auth-art" aria-hidden="true"><img src={themeHero} alt="" width={750} height={500}/><div className="auth-art-copy"><b>POODVIN</b><p>{isFashion?t(lang,"استایل، به روایت تو","Style, in your own words"):t(lang,"تجربه‌ای فراتر از بازی","Beyond the game")}</p></div></div>
      <div className="auth form-panel">
        <div className="auth-steps" aria-label={t(lang,"مراحل ورود","Sign-in steps")}>
          <span data-current={!sent}><i>{sent ? <Check size={15}/> : "1"}</i>{t(lang,"شماره موبایل","Mobile number")}</span><span className="step-line"/><span data-current={sent}><i>2</i>{t(lang,"تأیید کد","Verify code")}</span>
        </div>
        <div className="auth-icon">{sent ? <ShieldCheck size={28} aria-hidden="true"/> : <Smartphone size={28} aria-hidden="true"/>}</div>
        <h1>{phone ? t(lang,"ورود به حساب","Sign in") : sent ? t(lang,"کد تأیید را وارد کن","Enter verification code") : t(lang,"ورود / ثبت‌نام","Sign in / Register")}</h1>
        {phone ? <Link className="button" href={"/"+lang+"/account"}>{t(lang,"حساب کاربری","My account")}</Link> : <form onSubmit={(e) => {
          e.preventDefault();
          if (!sent) { send(); return; }
          setError("");
          const verified = login(mobile, code);
          if (!verified.ok) { setError(commerceErrorText(lang, verified.code)); return; }
          notify({ title:t(lang,"ورود آزمایشی انجام شد","Demo sign-in complete") });
          router.push("/"+lang+"/account");
        }}>
          {!sent ? <>
            <p className="muted">{t(lang,"برای ورود به حساب آزمایشی، شماره نمونه را وارد کنید.","Enter a sample number to sign in to the demo account.")}</p>
            <label>{t(lang,"شماره موبایل نمونه","Sample mobile")}
              <input ref={inputRef} dir="ltr" type="tel" inputMode="tel" autoComplete="tel-national"
                maxLength={20} aria-invalid={Boolean(error)} aria-describedby={error ? "login-error" : undefined}
                placeholder="09120000000" value={mobile} onChange={(e) => {setError("");setMobile(normalizeMobile(e.target.value).replace(/\D/g,"").slice(0,11));}}/>
            </label>
          </> : <>
            <div className="auth-edit"><b dir="ltr">{mobile}</b><button type="button" className="text-link" onClick={() => {
              setError(""); moved.current = true; setSent(false); setCode("");
            }}><Pencil size={16}/>{t(lang,"تغییر شماره","Change number")}</button></div>
            <label>{t(lang,"کد آزمایشی: "+DEMO_OTP,"Demo code: "+DEMO_OTP)}
              <div className="otp-boxes" dir="ltr" data-invalid={Boolean(error)}>
                <div className="otp-cells" aria-hidden="true">{Array.from({length:6},(_,i) => <span key={i} data-next={i === Math.min(code.length,5)}>{code[i] ?? ""}</span>)}</div>
                <input key="otp" ref={inputRef} dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
                  aria-invalid={Boolean(error)} aria-describedby={error ? "login-error" : undefined}
                  value={code} onChange={(e) => {setError("");setCode(normalizeDigits(e.target.value).replace(/\D/g,"").slice(0,6));}}/>
              </div>
            </label>
            <div className="auth-resend"><span dir="ltr"><Clock3 size={17}/>{timerText}</span>
              <button type="button" className="text-link" disabled={remaining > 0 || !ready} onClick={() => { send(); inputRef.current?.focus(); }}>
                <RefreshCw size={16}/>{t(lang,"دریافت مجدد کد","Get code again")}</button></div>
          </>}
          {error && <p id="login-error" role="alert">{error}</p>}
          <button className="button" disabled={!ready} type="submit">
            {sent ? t(lang,"تأیید کد","Verify code") : t(lang,"دریافت کد آزمایشی","Get demo code")}<ArrowUpRight size={18}/>
          </button>
          <p className="demo-note auth-demo-note"><Info size={19}/><span>{t(lang,"ورود آزمایشی؛ پیامکی ارسال نمی‌شود. کد نمونه: ","Demo sign-in; no SMS is sent. Sample code: ")}<b dir="ltr">{DEMO_OTP}</b></span></p>
          <small className="auth-terms">{t(lang,"پیش از ادامه، ","Before continuing, read the ")}<Link href={"/"+lang+"/terms"}>{t(lang,"قوانین و مقررات","terms and conditions")}</Link>{t(lang," را بخوانید.","." )}</small>
        </form>}
      </div>
    </div>
  </div>;
}
