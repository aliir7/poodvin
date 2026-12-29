import { describe, it, expect } from "vitest";
import { totals } from "../src/commerce/adapters/demo-pricing";
import { products } from "../src/commerce/adapters/demo";
describe("demo totals", () => {
  it("does not ship digital-only orders", () => {
    expect(
      totals(
        [{ productId: "lost-horizon", variantId: "standard", quantity: 1 }],
        products,
        "",
      ).shipping,
    ).toBe(0);
  });
  it("charges physical shipping once and applies demo discount", () => {
    const s = totals(
      [
        { productId: "lost-horizon", variantId: "standard", quantity: 1 },
        { productId: "nova-headset", variantId: "standard", quantity: 1 },
      ],
      products,
      "POOD10",
    );
    expect(s.shipping).toBe(85000);
    expect(s.total).toBe(3757000);
  });
  it("rejects invalid quantities and variants", () => {
    expect(() =>
      totals(
        [{ productId: "lost-horizon", variantId: "standard", quantity: -1 }],
        products,
        "",
      ),
    ).toThrow();
    expect(() =>
      totals(
        [{ productId: "missing", variantId: "standard", quantity: 1 }],
        products,
        "",
      ),
    ).toThrow();
  });
});
