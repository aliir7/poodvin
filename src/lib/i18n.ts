import type { Locale } from "@/commerce/contracts";
export const locales = ["fa", "en"] as const;
export const t = (lang: Locale, fa: string, en: string) =>
  lang === "fa" ? fa : en;
export const money = (lang: Locale, n: number) =>
  new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US").format(n) +
  " " +
  t(lang, "تومان", "Toman");
