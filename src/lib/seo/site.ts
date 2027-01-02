import { isFashion } from "../../config/theme";
import type { Locale, Localized } from "@/commerce/contracts";

// A template cannot assume a customer's hostname or index their preview.
export function seoSettings(
  env: Record<string, string | undefined> = process.env,
) {
  const raw = env.POODVIN_SITE_URL?.trim();
  let origin: string | undefined;
  if (raw) {
    const url = new URL(raw);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    ) {
      throw new Error(
        "POODVIN_SITE_URL must be an HTTPS origin without a path, credentials or query",
      );
    }
    origin = url.origin;
  }
  const indexable = env.POODVIN_ALLOW_INDEXING === "1";
  if (indexable && !origin)
    throw new Error("POODVIN_SITE_URL is required to enable indexing");
  return { origin, indexable, trailingSlash: env.POODVIN_STATIC === "1" };
}
export function localPath(
  lang: Locale,
  route = "",
  trailingSlash = seoSettings().trailingSlash,
) {
  const path =
    "/" + lang + (route ? "/" + route.replace(/^\/+|\/+$/g, "") : "");
  return trailingSlash ? path + "/" : path;
}
export function absolutePath(path: string) {
  const { origin } = seoSettings();
  return origin ? new URL(path, origin).href : undefined;
}
export function localizedUrls(route: string) {
  return {
    fa: absolutePath(localPath("fa", route)),
    en: absolutePath(localPath("en", route)),
  };
}
export const publicPages = ["", "shop", "about", "contact", "help", "terms"] as const;
export type PublicPage = (typeof publicPages)[number];
export type PageText = { title: Localized; description: Localized };

export const publicText: Record<PublicPage, PageText> = {
  "": {
    title: { fa: "فروشگاه گیمینگ پودوین", en: "Poodvin Gaming Store" },
    description: {
      fa: "تجهیزات گیمینگ، کنسول، کیبورد، هدست و بازی‌های دیجیتال؛ محصولات پودوین را بررسی کنید.",
      en: "Explore gaming gear, consoles, keyboards, headsets and digital games at Poodvin.",
    },
  },
  shop: {
    title: {
      fa: "فروشگاه تجهیزات و بازی‌های دیجیتال",
      en: "Shop gaming gear and digital games",
    },
    description: {
      fa: "محصولات فیزیکی و دیجیتال را بر اساس نوع، پلتفرم و قیمت بررسی و مقایسه کنید.",
      en: "Browse physical gear and digital games by product type, platform and price.",
    },
  },
  about: {
    title: { fa: "درباره پودوین", en: "About Poodvin" },
    description: {
      fa: "با پودوین و ساختار فروشگاه هدلس و دوزبانه آن آشنا شوید.",
      en: "Meet Poodvin, a bilingual headless commerce storefront.",
    },
  },
  contact: {
    title: { fa: "تماس و پشتیبانی", en: "Contact and support" },
    description: {
      fa: "اطلاعات تماس و راهنمای دریافت پشتیبانی خرید و سفارش در پودوین.",
      en: "Find contact and shopping support information for the Poodvin storefront.",
    },
  },
  help: {
    title: { fa: "سوالات متداول و راهنمای خرید", en: "FAQ and shopping guide" },
    description: {
      fa: "راهنمای انتخاب محصول، سبد خرید، پرداخت و پیگیری سفارش در پودوین.",
      en: "Learn how to select products, use the cart and check order and payment information.",
    },
  },
  terms: {
    title: { fa: "قوانین و مقررات", en: "Terms and conditions" },
    description: { fa: "شرایط استفاده نمونه، سفارش، پرداخت، ارسال و حریم خصوصی پودوین.", en: "Sample storefront terms covering orders, payment, shipping and privacy." },
  },
};
if(isFashion){
 publicText[""]={title:{fa:"فروشگاه پوشاک و اکسسوری پودوین",en:"Poodvin Fashion · Couture Geometry"},description:{fa:"کالکشن پوشاک زنانه، مردانه و اکسسوری پودوین؛ استایل با برش‌های دقیق و رنگ‌های گرم.",en:"Explore Poodvin clothing and accessories collections in a warm couture palette."}};
 publicText.shop={title:{fa:"فروشگاه پوشاک پودوین",en:"Shop Poodvin Fashion"},description:{fa:"پوشاک و اکسسوری را بر اساس سایز، رنگ و قیمت بررسی کنید.",en:"Browse clothing and accessories by size, color and price."}};
}
export const privateText: Record<string, Localized> = {
  search: { fa: "جستجوی محصولات", en: "Search products" },
  cart: { fa: "سبد خرید", en: "Cart" },
  checkout: { fa: "تسویه حساب", en: "Checkout" },
  login: { fa: "ورود", en: "Sign in" },
  account: { fa: "حساب کاربری", en: "Account" },
  orders: { fa: "سفارش‌ها", en: "Orders" },
  wishlist: { fa: "علاقه‌مندی‌ها", en: "Wishlist" },
  "payment-result": { fa: "نتیجه پرداخت", en: "Payment result" },
};
