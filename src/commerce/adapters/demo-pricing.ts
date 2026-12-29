import type { CartLine, Product } from "../contracts";
export const isCouponValid = (coupon: string) =>
  coupon.trim().toUpperCase() === "POOD10";
export function totals(lines: CartLine[], products: Product[], coupon: string) {
  let subtotal = 0,
    shippingRequired = false;
  const seen = new Set<string>();
  for (const l of lines) {
    const p = products.find((x) => x.id === l.productId);
    const v = p?.variants.find((x) => x.id === l.variantId);
    const key = JSON.stringify([l.productId, l.variantId]);
    if (
      seen.has(key) ||
      !p ||
      !v ||
      l.quantity < 1 ||
      l.quantity > v.stock ||
      !Number.isInteger(l.quantity)
    )
      throw new Error("Invalid cart line");
    seen.add(key);
    subtotal += v.price * l.quantity;
    shippingRequired ||= p.kind === "physical";
  }
  const discount = isCouponValid(coupon) ? Math.floor(subtotal * 0.1) : 0;
  const shipping = shippingRequired ? 85000 : 0;
  return {
    subtotal,
    discount,
    shipping,
    shippingRequired,
    total: subtotal - discount + shipping,
  };
}
