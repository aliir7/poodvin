import { describe, expect, it } from "vitest";
import { demoAdapter, products } from "../src/commerce/adapters/demo";
import { createDemoSession } from "../src/commerce/adapters/demo-session";
import type { CheckoutRequest } from "../src/commerce/contracts";

const customer = { name: "Demo buyer", phone: "۰۹۱۲۰۰۰۰۰۰۰" };
const request: CheckoutRequest = {
  customer,
  locale: "en",
  coupon: "pood۱۰",
  shippingAddress: "Sample address",
};

describe("catalog contract", () => {
  it("normalizes bilingual search, filters and returns sorted pages", async () => {
    const first = await demoAdapter.listProducts({
      kind: "digital",
      sort: "low",
      pageSize: 2,
    });
    const second = await demoAdapter.listProducts({
      kind: "digital",
      sort: "low",
      pageSize: 2,
      page: 2,
    });
    expect(first).toMatchObject({
      total: 4,
      page: 1,
      pageCount: 2,
      pageSize: 2,
    });
    expect(second).toMatchObject({ total: 4, page: 2 });
    const all = [...first.items, ...second.items];
    expect(new Set(all.map((p) => p.id)).size).toBe(4);
    expect(all.map((p) => p.price)).toEqual(
      all.map((p) => p.price).sort((a, b) => a - b),
    );
    expect(
      (await demoAdapter.listProducts({ q: "كيبورد" })).items.map((p) => p.id),
    ).toEqual(["orbit-keyboard"]);
    expect(
      (await demoAdapter.listProducts({ kind: "physical", q: "neon" })).items,
    ).toEqual([]);
  });
  it("bounds invalid page inputs and never advertises reviews", async () => {
    expect(
      await demoAdapter.listProducts({ page: 100, pageSize: 2 }),
    ).toMatchObject({ page: 4, pageCount: 4 });
    expect(
      await demoAdapter.listProducts({ page: NaN, pageSize: -1 }),
    ).toMatchObject({ page: 1, total: 8 });
    expect(demoAdapter.capabilities.reviews).toBe(false);
    expect(demoAdapter.listReviews).toBeUndefined();
  });
});

describe("demo session", () => {
  it("validates quantities against the selected edition and isolates sessions", () => {
    const session = createDemoSession(products);
    const other = createDemoSession(products);
    expect(session.setQuantity("nova-headset", "pro", 4).ok).toBe(true);
    expect(session.addItem("nova-headset", "pro")).toEqual({
      ok: false,
      code: "stock-limit",
    });
    expect(session.setQuantity("nova-headset", "pro", 1.5)).toEqual({
      ok: false,
      code: "invalid-quantity",
    });
    expect(session.setQuantity("nova-headset", "missing", 1)).toEqual({
      ok: false,
      code: "invalid-product",
    });
    expect(session.snapshot().cart[0].quantity).toBe(4);
    expect(other.snapshot().cart).toEqual([]);
    expect(session.setQuantity("nova-headset", "pro", 0).ok).toBe(true);
    expect(session.snapshot().cart).toEqual([]);
  });
  it("rejects empty carts, invalid coupons and missing physical addresses", () => {
    const session = createDemoSession(products);
    expect(session.checkout(request)).toEqual({
      ok: false,
      code: "empty-cart",
    });
    session.addItem("nova-headset", "standard");
    expect(session.checkout({ ...request, coupon: "NOPE" })).toEqual({
      ok: false,
      code: "invalid-coupon",
    });
    expect(
      session.checkout({ ...request, shippingAddress: undefined }),
    ).toEqual({ ok: false, code: "shipping-required" });
    expect(
      session.checkout({ ...request, customer: { ...customer, name: "" } }),
    ).toEqual({ ok: false, code: "invalid-customer" });
    expect(session.snapshot().orders).toHaveLength(0);
    expect(session.snapshot().cart).toHaveLength(1);
  });
  it("retains a failed cart, emits only digital codes after success and prevents repeat checkout", () => {
    const session = createDemoSession(products);
    session.addItem("nova-headset", "standard");
    session.setQuantity("lost-horizon", "standard", 2);
    const before = session.snapshot();
    expect(session.checkout(request, "fail")).toEqual({
      ok: false,
      code: "payment-failed",
    });
    expect(session.snapshot()).toEqual(before);
    const quote = session.quote(request.coupon);
    expect(quote).toMatchObject({
      ok: true,
      value: { currency: "IRT", shipping: 85000, couponStatus: "applied" },
    });
    const paid = session.checkout(request, "success");
    expect(paid.ok).toBe(true);
    if (!paid.ok || !quote.ok) throw Error("Expected successful checkout");
    const order = paid.value.order;
    expect(order.total).toBe(quote.value.total);
    expect(order.status).toBe("paid-demo");
    expect(order.codes).toHaveLength(2);
    expect(order.codes.every((c) => c.code.startsWith("DEMO-"))).toBe(true);
    expect(new Set(order.codes.map((c) => c.code)).size).toBe(2);
    expect(session.snapshot().cart).toEqual([]);
    expect(session.snapshot().orders).toEqual([order]);
    expect(session.checkout(request)).toEqual({
      ok: false,
      code: "empty-cart",
    });
  });
  it("allows digital-only checkout without an address", () => {
    const session = createDemoSession(products);
    session.addItem("lost-horizon", "standard");
    expect(session.quote()).toMatchObject({
      ok: true,
      value: { shippingRequired: false, shipping: 0 },
    });
    expect(
      session.checkout({ ...request, shippingAddress: undefined }),
    ).toMatchObject({ ok: true });
  });
  it("requires a matching demo OTP challenge and normalizes digits", () => {
    const session = createDemoSession(products);
    expect(session.verifyOtp(customer.phone, "123456")).toEqual({
      ok: false,
      code: "invalid-otp",
    });
    expect(session.requestOtp("bad")).toEqual({
      ok: false,
      code: "invalid-customer",
    });
    expect(session.requestOtp(customer.phone)).toEqual({
      ok: true,
      value: { phone: "09120000000" },
    });
    expect(session.verifyOtp("09120000001", "123456")).toEqual({
      ok: false,
      code: "invalid-otp",
    });
    expect(session.verifyOtp(customer.phone, "111111")).toEqual({
      ok: false,
      code: "invalid-otp",
    });
    expect(session.verifyOtp(customer.phone, "۱۲۳۴۵۶").ok).toBe(true);
    expect(session.snapshot().phone).toBe("09120000000");
    session.logout();
    expect(session.snapshot().phone).toBe("");
    expect(session.verifyOtp(customer.phone, "123456")).toEqual({
      ok: false,
      code: "invalid-otp",
    });
  });
});
