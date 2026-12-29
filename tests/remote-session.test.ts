import { describe, it, expect, vi } from "vitest";
import { createRemoteSession } from "../src/commerce/session/remote-session";
const config = {
  url: "https://api.example/session-v1/",
  paymentOrigins: ["https://gateway.example"],
};
const snap = {
  cart: [{ productId: "p", variantId: "v", quantity: 2 }],
  favorite: ["p"],
};
const quote = {
  subtotal: 100,
  discount: 20,
  shipping: 10,
  total: 90,
  shippingRequired: true,
  currency: "IRT",
  couponStatus: "applied",
  reference: "quote_1",
  checkoutReady: true,
};
const checkout = {
  customer: { name: "Ali", phone: "۰۹۱۲۰۰۰۰۰۰۰" },
  shippingAddress: "Sample address",
  locale: "fa" as const,
  coupon: "X",
  quoteReference: "quote_1",
};
const success = (value: unknown) => Response.json({ ok: true, value });
describe("remote session transport", () => {
  it("uses only cookies and CSRF header; maps snapshots without real account data", async () => {
    const fetcher = vi.fn(async () =>
      success({ ...snap, orders: [{ codes: ["hidden"] }], phone: "secret" }),
    );
    const adapter = createRemoteSession(config, fetcher);
    expect(await adapter.snapshot()).toEqual({
      ...snap,
      orders: [],
      phone: "",
    });
    expect(await adapter.addItem("p", "v")).toEqual({
      ok: true,
      value: { ...snap, orders: [], phone: "" },
    });
    expect(await adapter.setQuantity("p", "v", 0)).toMatchObject({ ok: true });
    expect(await adapter.toggleWishlist("p")).toMatchObject({ ok: true });
    const calls = fetcher.mock.calls as unknown as [URL, RequestInit][];
    expect(calls.map((c) => c[0].pathname)).toEqual([
      "/session-v1/session",
      "/session-v1/session/cart/items",
      "/session-v1/session/cart/items",
      "/session-v1/session/wishlist",
    ]);
    expect(calls[2][1].method).toBe("PUT");
    for (const [, init] of calls) {
      expect(init.credentials).toBe("include");
      expect(init.cache).toBe("no-store");
      expect(init.redirect).toBe("error");
      expect(new Headers(init.headers).get("x-poodvin-request")).toBe("1");
      expect(new Headers(init.headers).has("authorization")).toBe(false);
    }
  });
  it("rejects malformed, duplicate or untrusted snapshots", async () => {
    for (const bad of [
      { ...snap, cart: [snap.cart[0], snap.cart[0]] },
      { ...snap, cart: [{ ...snap.cart[0], quantity: -1 }] },
    ]) {
      const adapter = createRemoteSession(config, async () => success(bad));
      await expect(adapter.snapshot()).rejects.toThrow("Session unavailable");
    }
  });
  it("validates authoritative quote arithmetic and checkout readiness", async () => {
    expect(
      await createRemoteSession(config, async () => success(quote)).quote(
        "X",
        "Address",
      ),
    ).toEqual({ ok: true, value: quote });
    for (const bad of [
      { ...quote, total: 123 },
      { ...quote, currency: "IRR" },
      { ...quote, reference: "bad/url" },
      { ...quote, couponStatus: "invalid" },
    ]) {
      expect(
        await createRemoteSession(config, async () => success(bad)).quote(),
      ).toEqual({ ok: false, code: "unavailable" });
    }
  });
  it("uses one idempotency key for an identical retry and changes it when input changes", async () => {
    const fetcher = vi.fn(
      async (_input: URL | RequestInfo, _init?: RequestInit) =>
        success({
          kind: "redirect",
          url: "https://gateway.example/pay",
          reference: "order_1",
        }),
    );
    const adapter = createRemoteSession(config, fetcher);
    expect(await adapter.checkout(checkout)).toMatchObject({
      ok: true,
      value: { kind: "redirect" },
    });
    await adapter.checkout(checkout);
    await adapter.checkout({ ...checkout, quoteReference: "quote_2" });
    const headers = fetcher.mock.calls.map((c) => new Headers(c[1]?.headers));
    expect(headers[0].get("Idempotency-Key")).toBeTruthy();
    expect(headers[0].get("Idempotency-Key")).toEqual(
      headers[1].get("Idempotency-Key"),
    );
    expect(headers[2].get("Idempotency-Key")).not.toEqual(
      headers[0].get("Idempotency-Key"),
    );
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({
      ...checkout,
      customer: { name: "Ali", phone: "09120000000" },
    });
    expect(
      await adapter.checkout({ ...checkout, quoteReference: undefined }),
    ).toEqual({ ok: false, code: "quote-expired" });
  });
  it("rejects unexpected redirect origins, insecure URLs and fake completion", async () => {
    for (const value of [
      {
        kind: "redirect",
        url: "https://gateway.example.evil/pay",
        reference: "order_1",
      },
      {
        kind: "redirect",
        url: "http://gateway.example/pay",
        reference: "order_1",
      },
      {
        kind: "redirect",
        url: "https://user:pass@gateway.example/pay",
        reference: "order_1",
      },
      { kind: "demo-complete", order: {} },
    ])
      expect(
        await createRemoteSession(config, async () => success(value)).checkout(
          checkout,
        ),
      ).toEqual({ ok: false, code: "unavailable" });
  });
  it("normalizes explicit domain errors and does not trust success on HTTP error", async () => {
    expect(
      await createRemoteSession(config, async () =>
        Response.json(
          { ok: false, code: "stock-limit", secret: "x" },
          { status: 409 },
        ),
      ).addItem("p", "v"),
    ).toEqual({ ok: false, code: "stock-limit" });
    expect(
      await createRemoteSession(config, async () =>
        Response.json({ ok: true, value: snap }, { status: 500 }),
      ).addItem("p", "v"),
    ).toEqual({ ok: false, code: "unavailable" });
    expect(
      await createRemoteSession(config, async () => {
        throw Error("private upstream");
      }).addItem("p", "v"),
    ).toEqual({ ok: false, code: "unavailable" });
  });
  it("only accepts gateway status for the requested reference", async () => {
    const adapter = createRemoteSession(config, async () =>
      success({ reference: "order_1", status: "paid" }),
    );
    expect(await adapter.paymentStatus("order_1")).toEqual({
      ok: true,
      value: { reference: "order_1", status: "paid" },
    });
    expect(await adapter.paymentStatus("order_2")).toEqual({
      ok: false,
      code: "unavailable",
    });
    expect(await adapter.paymentStatus("../order")).toEqual({
      ok: false,
      code: "unavailable",
    });
  });
});
