"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleCheck, CircleAlert, X, ChevronLeft } from "lucide-react";
import type { Locale } from "@/commerce/contracts";
import { t } from "@/lib/i18n";

export type ToastMessage = {
  title: string;
  detail?: string;
  error?: boolean;
  href?: string;
  action?: string;
};
export type ToastNotice = ToastMessage & { id: number };

export function CommerceToast({ notice, dismiss, lang }: {
  notice: ToastNotice;
  dismiss: () => void;
  lang: Locale;
}) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (hover || focus || notice.error) return;
    const timer = window.setTimeout(dismiss, 5000);
    return () => window.clearTimeout(timer);
  }, [notice.id, notice.error, hover, focus, dismiss]);
  return (
    <aside className="commerce-toast" data-error={Boolean(notice.error)}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false);
      }}>
      <span className="toast-symbol" aria-hidden="true">
        {notice.error ? <CircleAlert size={22}/> : <CircleCheck size={22}/>}
      </span>
      <div className="toast-content">
        <div role={notice.error ? "alert" : "status"}>
          <strong>{notice.title}</strong>
          {notice.detail && <small>{notice.detail}</small>}
        </div>
        {notice.href && notice.action &&
          <Link href={notice.href} onClick={dismiss} className="toast-action">
            {notice.action}<ChevronLeft size={15} aria-hidden="true"/>
          </Link>}
      </div>
      <button type="button" className="toast-close" onClick={dismiss}
        aria-label={t(lang, "بستن اعلان", "Dismiss notification")}><X size={18}/></button>
    </aside>
  );
}
