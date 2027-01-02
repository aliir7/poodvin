"use client";
import { isFashion } from "@/config/theme";
import { useEffect, useRef, useState } from "react";
import { WifiOff, RefreshCw, ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/commerce/contracts";
import { t } from "@/lib/i18n";

// No service-worker cache for accounts, checkout, payment requests, RSC or HTML
// storefront pages. The offline worker only caches public fallback documents.
export function OfflineGuard({lang}: {lang:Locale}) {
  const path = usePathname();
  const paymentFlow = /\/(checkout|payment-result)\/?$/.test(path ?? "");
  const [blocked,setBlocked] = useState(false);
  const [connected,setConnected] = useState(true);
  const target = useRef<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const offline = () => { setConnected(false); setBlocked(true); };
    const online = () => setConnected(true);
    if (!navigator.onLine) offline();
    window.addEventListener("offline",offline);
    window.addEventListener("online",online);
    const sw = navigator.serviceWorker;
    const message = (event: MessageEvent) => {
      if (event.source !== sw?.controller || event.data?.type !== "POODVIN_NAVIGATION_UNAVAILABLE") return;
      try {
        const url = new URL(event.data.url, location.origin);
        if (url.origin !== location.origin) return;
        url.searchParams.delete("_rsc");
        target.current = url.pathname + url.search;
        setConnected(navigator.onLine);
        setBlocked(true);
      } catch { /* ignore malformed messages */ }
    };
    if (sw && window.isSecureContext && process.env.NODE_ENV === "production") {
      sw.addEventListener("message",message);
      // Registration failures must never block the normal storefront.
      void sw.register(isFashion?"/poodvin-sw.js?theme=fashion":"/poodvin-sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
    return () => {
      window.removeEventListener("offline",offline);
      window.removeEventListener("online",online);
      sw?.removeEventListener("message",message);
    };
  }, []);
  useEffect(() => {
    if (!blocked) return;
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => { if (element?.open) element.close(); };
  }, [blocked]);
  if (!blocked) return null;
  return <dialog className="offline-dialog" ref={dialog} aria-labelledby="offline-title"
    onCancel={(e) => e.preventDefault()}>
    <div className="offline-content info-geometric">
      <div className="offline-art" aria-hidden="true"><WifiOff size={120} strokeWidth={1.35}/></div>
      <p className="offline-status"><i/>{connected ? t(lang,"اتصال را بررسی کن","Check connection") : t(lang,"آفلاین","Offline")}</p>
      <h1 id="offline-title">{connected ? t(lang,"ارتباط برقرار نشد","Connection unavailable") : t(lang,"اتصال اینترنت قطع است","You are offline")}</h1>
      <p>{t(lang,"اتصال اینترنت را بررسی کنید و دوباره تلاش کنید. عملیات خرید یا پرداخت به‌صورت خودکار تکرار نمی‌شود.","Check your internet connection and try again. Purchases and payments will not be retried automatically.")}</p>
      <button className="button" type="button" onClick={() => {
        if (paymentFlow) {
          // Preserve the existing checkout request and idempotency key. Do not reload or replay a payment.
          setConnected(navigator.onLine);
          if (navigator.onLine) { target.current = null; setBlocked(false); }
          return;
        }
        if (target.current) location.assign(target.current);
        else location.reload();
      }} autoFocus><RefreshCw size={20}/>{t(lang,"تلاش مجدد","Retry")}</button>
      <button className="secondary-button" type="button" onClick={() => {
        target.current = null; setBlocked(false);
      }} disabled={!connected}><ArrowLeft size={19}/>{t(lang,"بازگشت به صفحه فعلی","Back to current page")}</button>
    </div>
  </dialog>;
}
