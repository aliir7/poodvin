import type { CartLine, Product } from "./contracts";
export function totals(lines: CartLine[], products: Product[], coupon: string) {
  let subtotal = 0,
    shippingRequired = false;
  for (const l of lines) {
    const p = products.find((x) => x.id === l.productId);
    const v = p?.variants.find((x) => x.id === l.variantId);
    if (
      !p ||
      !v ||
      l.quantity < 1 ||
      l.quantity > v.stock ||
      !Number.isInteger(l.quantity)
    )
      throw new Error("Invalid cart line");
    subtotal += v.price * l.quantity;
    shippingRequired ||= p.kind === "physical";
  }
  const discount =
    coupon.trim().toUpperCase() === "POOD10" ? Math.floor(subtotal * 0.1) : 0;
  const shipping = shippingRequired ? 85000 : 0;
  return {
    subtotal,
    discount,
    shipping,
    shippingRequired,
    total: subtotal - discount + shipping,
  };
}
