"use client";
import Link from "next/link";
import { UserRound, Package, LogOut } from "lucide-react";
import { useStore } from "@/commerce/store-provider";
import { t } from "@/lib/i18n";

export function AccountPage() {
  const { lang, phone, logout, capabilities } = useStore();
  if (!capabilities.otpDemo)
    return (
      <div className="container page">
        <p>
          {t(
            lang,
            "این قابلیت در فروشگاه متصل فعال نیست.",
            "This feature is not available for the connected store.",
          )}
        </p>
      </div>
    );
  return (
    <div className="container page account-page">
      <h1>{t(lang, "حساب کاربری", "Account")}</h1>
      <div className="form-panel account-panel">
        <div className="auth-icon">
          <UserRound size={28} aria-hidden="true" />
        </div>
        {phone ? (
          <>
            <p className="account-phone" dir="ltr">
              {phone}
            </p>
            <Link className="button" href={"/" + lang + "/orders"}>
              <Package size={20} aria-hidden="true" />
              {t(lang, "سفارش‌های من", "My orders")}
            </Link>
            <button className="secondary-button" onClick={logout}>
              <LogOut size={18} aria-hidden="true" />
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
