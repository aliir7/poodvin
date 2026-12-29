import { describe, it, expect } from "vitest";
import { products } from "../src/commerce/adapters/demo";
import { totals } from "../src/commerce/adapters/demo-pricing";
import { restoreDemo, empty } from "../src/commerce/demo-storage";
import { normalizeMobile, validMobile, searchKey } from "../src/lib/input";

describe("demo data recovery", () => {
  const line = { productId: "nova-headset", variantId: "pro", quantity: 3 };
  it("drops malformed records and caps merged lines at variant stock", () => {
    const recovered = restoreDemo(
      JSON.stringify({
        cart: [line, null, line, { ...line, quantity: 0 }],
        orders: [{}],
        favorite: ["stale", "nova-headset", "nova-headset"],
        phone: "invalid",
      }),
      products,
    );
    expect(recovered).toEqual({
      ...empty,
      cart: [{ ...line, quantity: 4 }],
      favorite: ["nova-headset"],
    });
  });
  it("recovers from invalid JSON", () =>
    expect(restoreDemo("{", products)).toEqual(empty));
  it("rejects duplicate variant lines when calculating an order", () =>
    expect(() => totals([line, line], products, "")).toThrow());
});
describe("localized inputs", () => {
  it("normalizes Iranian mobile numbers", () => {
    expect(normalizeMobile("+۹۸ ۹۱۲-۰۰۰-۰۰۰۰")).toBe("09120000000");
    expect(validMobile("٠٩١٢٠٠٠٠٠٠٠")).toBe(true);
    expect(validMobile("+++++++++++")).toBe(false);
  });
  it("treats common letter variants and half spaces consistently", () => {
    expect(searchKey("كیبورد بی‌سیم")).toBe(searchKey("کیبورد بيسيم"));
  });
});
