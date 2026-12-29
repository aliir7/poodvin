import type { CommerceErrorCode, Locale, Localized } from "./contracts";

const messages: Record<CommerceErrorCode, Localized> = {
  "not-ready": {
    fa: "فروشگاه در حال آماده‌سازی است.",
    en: "The store is loading.",
  },
  "invalid-product": {
    fa: "محصول یا نسخه نامعتبر است.",
    en: "Invalid product or edition.",
  },
  "invalid-quantity": {
    fa: "تعداد واردشده معتبر نیست.",
    en: "Invalid quantity.",
  },
  "stock-limit": {
    fa: "به سقف موجودی این نسخه رسیدی",
    en: "Stock limit reached",
  },
  "invalid-cart": {
    fa: "سبد خرید نیاز به بررسی دارد.",
    en: "Review your cart.",
  },
  "empty-cart": { fa: "سبد خرید خالی است.", en: "Your cart is empty." },
  "invalid-coupon": {
    fa: "کد معتبر نیست. آن را اصلاح یا حذف کنید.",
    en: "Invalid coupon. Correct or remove it.",
  },
  "invalid-customer": {
    fa: "اطلاعات نمونه را بررسی کنید.",
    en: "Check the sample customer details.",
  },
  "shipping-required": {
    fa: "نشانی نمونه را وارد کنید.",
    en: "Enter a sample shipping address.",
  },
  "quote-expired": {
    fa: "مبلغ سفارش تغییر کرده است. خلاصه سفارش را دوباره بررسی کنید.",
    en: "Your quote has expired. Review the updated summary.",
  },
  "payment-failed": {
    fa: "پرداخت آزمایشی ناموفق بود. دوباره تلاش کنید.",
    en: "Test payment failed. Try again.",
  },
  "invalid-otp": { fa: "کد صحیح نیست.", en: "Incorrect code." },
  unsupported: {
    fa: "این قابلیت در این فروشگاه فعال نیست.",
    en: "This feature is unavailable.",
  },
  unavailable: {
    fa: "فروشگاه موقتاً در دسترس نیست.",
    en: "The store is temporarily unavailable.",
  },
};

export function commerceErrorText(lang: Locale, code: CommerceErrorCode) {
  return messages[code][lang];
}
