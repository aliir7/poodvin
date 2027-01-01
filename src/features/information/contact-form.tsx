"use client";
import { useEffect, useState } from "react";
import { Send, Info, CircleCheck } from "lucide-react";
import { t } from "@/lib/i18n";
import type { Locale } from "@/commerce/contracts";

export function ContactForm({ lang }: { lang: Locale }) {
  const [success,setSuccess] = useState(false);
  const [hydrated,setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return <form className="form-panel contact-form" onSubmit={(event) => {
    event.preventDefault();
    event.currentTarget.reset();
    setSuccess(true);
  }} onInput={() => setSuccess(false)}>
    <h2>{t(lang,"ارسال پیام آزمایشی","Sample contact form")}</h2>
    <p className="demo-note"><Info size={19}/>{t(lang,"اطلاعات ساختگی وارد کنید. هیچ پیام یا تیکت واقعی ارسال نمی‌شود.","Use fictional details. No real message or ticket will be sent.")}</p>
    <label>{t(lang,"نام نمونه","Sample name")}<input required minLength={2} maxLength={100} autoComplete="off"/></label>
    <label>{t(lang,"ایمیل نمونه","Sample email")}<input type="email" dir="ltr" placeholder="demo@example.com" required maxLength={200} autoComplete="off"/></label>
    <label>{t(lang,"موضوع","Subject")}<select defaultValue="" required><option value="" disabled>{t(lang,"انتخاب موضوع","Choose subject")}</option>{[["order","سفارش","Order"],["product","محصول","Product"],["other","سایر","Other"]].map(([v,fa,en]) => <option key={v} value={v}>{t(lang,fa,en)}</option>)}</select></label>
    <label>{t(lang,"متن پیام نمونه","Sample message")}<textarea required minLength={5} maxLength={1000} rows={4} placeholder={t(lang,"پیام نمونه خود را بنویسید…","Write a sample message…")}/></label>
    <button className="button" type="submit" disabled={!hydrated}><Send size={18}/>{t(lang,"آزمایش ارسال پیام","Simulate sending")}</button>
    {success && <p className="coupon-success" role="status"><CircleCheck size={19}/>{t(lang,"فرم آزمایشی با موفقیت تکمیل شد. پیامی ارسال یا ذخیره نشده است.","Sample form completed. No message has been sent or stored.")}</p>}
  </form>;
}
