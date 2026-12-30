import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  endpointUrl,
  withinEndpoint,
  paymentRedirect,
  readBoundedJson,
} from "../src/lib/security/transport";
import {
  createReader,
  MAX_CATALOG_RESPONSE_BYTES,
} from "../src/commerce/adapters/remote/http";
import { safeUrl } from "../src/commerce/adapters/remote/schema";
import { createRemoteSession } from "../src/commerce/session/remote-session";
import { products } from "../src/commerce/adapters/demo";
import { totals } from "../src/commerce/adapters/demo-pricing";
import { restoreDemo, empty } from "../src/commerce/demo-storage";
import {
  securityHeaders,
  staticHeaders,
} from "../scripts/security-headers.mjs";

describe("transport boundaries", () => {
  it("only accepts HTTPS or HTTP loopback and canonical directory endpoints", () => {
    expect(endpointUrl("https://api.example/api").href).toBe(
      "https://api.example/api/",
    );
    expect(endpointUrl("http://127.0.0.1:3193/rest").href).toBe(
      "http://127.0.0.1:3193/rest/",
    );
    for (const raw of [
      "http://merchant.example",
      "https://u:p@api.example",
      "https:api.example",
      "https://api.example/api?key=secret",
      "https://api.example/api#fragment",
      "https://api.example/\npath",
    ])
      expect(() => endpointUrl(raw)).toThrow();
  });
  it("prevents credential-bearing catalog requests escaping the base origin or path", async () => {
    const base = endpointUrl("https://api.example/v1");
    const fetcher = vi.fn(async () => Response.json({ ok: true }));
    const read = createReader(base, "Bearer fixture", fetcher);
    for (const path of [
      "https://elsewhere.example/x",
      "//elsewhere.example/x",
      "../admin",
      "%2e%2e/admin",
      "/v1/products",
      "products#fragment",
      "products\\..\\admin",
    ]) {
      await expect(read(path, z.unknown())).rejects.toMatchObject({
        code: "configuration",
      });
    }
    expect(fetcher).not.toHaveBeenCalled();
    expect(withinEndpoint(base, "products?page=1").href).toBe(
      "https://api.example/v1/products?page=1",
    );
    await expect(read("products", z.unknown())).resolves.toMatchObject({
      data: { ok: true },
    });
  });
  it("parses bounded JSON by actual bytes, including split UTF-8 and missing content length", async () => {
    const bytes = new TextEncoder().encode('{"name":"پودوین"}');
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
        controller.close();
      },
    });
    await expect(
      readBoundedJson(
        new Response(stream, {
          headers: { "Content-Type": "application/json; charset=utf-8" },
        }),
        bytes.length,
      ),
    ).resolves.toEqual({ name: "پودوین" });
    const cancel = vi.fn();
    const oversized = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(33));
      },
      cancel,
    });
    await expect(
      readBoundedJson(
        new Response(oversized, {
          headers: { "Content-Type": "application/json" },
        }),
        32,
      ),
    ).rejects.toThrow("too large");
    expect(cancel).toHaveBeenCalled();
    await expect(
      readBoundedJson(
        new Response("<html>error</html>", {
          headers: { "Content-Type": "text/html" },
        }),
        1024,
      ),
    ).rejects.toThrow("Expected JSON");
    await expect(
      readBoundedJson(
        new Response("{broken", {
          headers: { "Content-Type": "application/json" },
        }),
        1024,
      ),
    ).rejects.toThrow();
  });
  it("normalizes oversized catalog responses without exposing raw data", async () => {
    const read = createReader(
      endpointUrl("https://api.example/v1"),
      "Bearer fixture",
      async () =>
        new Response("secret", {
          headers: {
            "Content-Type": "application/json",
            "Content-Length": String(MAX_CATALOG_RESPONSE_BYTES + 1),
          },
        }),
    );
    await expect(read("products", z.unknown())).rejects.toMatchObject({
      code: "invalid-response",
      message: expect.not.stringContaining("secret"),
    });
  });
  it("accepts only canonical allowlisted payment URLs and rejects ambiguous catalog URLs", () => {
    expect(
      paymentRedirect("https://PAY.example:443/pay?q=1", [
        "https://pay.example",
      ]),
    ).toBe("https://pay.example/pay?q=1");
    for (const url of [
      "https:pay.example/pay",
      "https://pay.example.evil/pay",
      "https://user:pass@pay.example/pay",
      "https://pay.example/\npay",
      "//pay.example/pay",
      "javascript:alert(1)",
      "https://pay.example\\@evil.example",
    ])
      expect(paymentRedirect(url, ["https://pay.example"])).toBeUndefined();
    expect(safeUrl("https:cdn.example/photo.webp")).toBe(false);
    expect(safeUrl("https://cdn.example/photo.webp")).toBe(true);
  });
});

describe("session and persisted demo validation", () => {
  const config = {
    url: "https://api.example/session/",
    paymentOrigins: ["https://pay.example"],
  };
  it("does not send invalid mutation, checkout or quote inputs", async () => {
    const fetcher = vi.fn(async () => Response.json({ ok: true, value: {} }));
    const adapter = createRemoteSession(config, fetcher);
    const checkout = {
      customer: { name: "Ali", phone: "09120000000" },
      locale: "fa" as const,
      quoteReference: "quote_1",
    };
    expect(await adapter.addItem("", "v")).toEqual({
      ok: false,
      code: "invalid-product",
    });
    expect(await adapter.setQuantity("p", "v", -1)).toEqual({
      ok: false,
      code: "invalid-quantity",
    });
    expect(await adapter.setQuantity("p", "v", 10000)).toEqual({
      ok: false,
      code: "invalid-quantity",
    });
    expect(await adapter.toggleWishlist("p".repeat(201))).toEqual({
      ok: false,
      code: "invalid-product",
    });
    expect(await adapter.quote("x".repeat(101))).toEqual({
      ok: false,
      code: "invalid-coupon",
    });
    expect(await adapter.quote("", "x".repeat(1001))).toEqual({
      ok: false,
      code: "shipping-required",
    });
    expect(
      await adapter.checkout({
        ...checkout,
        customer: { name: " ", phone: "bad" },
      }),
    ).toEqual({ ok: false, code: "invalid-customer" });
    expect(
      await adapter.checkout({
        ...checkout,
        shippingAddress: "x".repeat(1001),
      }),
    ).toEqual({ ok: false, code: "shipping-required" });
    expect(
      await adapter.checkout({ ...checkout, coupon: "x".repeat(101) }),
    ).toEqual({ ok: false, code: "invalid-coupon" });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("rejects oversized or non-JSON session responses", async () => {
    for (const response of [
      new Response("<html>private error</html>", {
        headers: { "Content-Type": "text/html" },
      }),
      new Response(" ".repeat(2 * 1024 * 1024 + 1), {
        headers: { "Content-Type": "application/json" },
      }),
    ]) {
      const adapter = createRemoteSession(config, async () => response);
      expect(await adapter.addItem("p", "v")).toEqual({
        ok: false,
        code: "unavailable",
      });
    }
  });
  it("rejects unsafe integer totals and non-demo local order codes", () => {
    const p = {
      ...products[0],
      variants: [
        {
          ...products[0].variants[0],
          price: Number.MAX_SAFE_INTEGER,
          stock: 2,
        },
      ],
    };
    expect(() =>
      totals(
        [{ productId: p.id, variantId: p.variants[0].id, quantity: 2 }],
        [p],
        "",
      ),
    ).toThrow("Invalid cart total");
    const order = {
      id: "DEMO-0123456789",
      createdAt: new Date().toISOString(),
      lines: [],
      total: 0,
      status: "paid-demo",
      codes: [{ name: "Sample", code: "NOT-A-DEMO-CODE" }],
    };
    expect(
      restoreDemo(JSON.stringify({ ...empty, orders: [order] }), products)
        .orders,
    ).toEqual([]);
    expect(restoreDemo(" ".repeat(2 * 1024 * 1024 + 1), products)).toEqual(
      empty,
    );
    expect(
      restoreDemo(
        JSON.stringify({
          ...empty,
          orders: [
            { ...order, codes: [{ name: "Sample", code: "DEMO-1234567890" }] },
          ],
        }),
        products,
      ).orders,
    ).toHaveLength(1);
  });
});

describe("deployment headers", () => {
  it("limits browser API connections to the configured public session origin and omits catalog credentials", () => {
    const env = {
      POODVIN_PROVIDER: "rest",
      POODVIN_REST_URL: "https://private.example",
      POODVIN_REST_TOKEN: "secret",
      POODVIN_SESSION_URL: "https://gateway.example/session/",
      POODVIN_PAYMENT_ORIGINS: "https://pay.example",
    };
    const content = staticHeaders(env);
    expect(content).toContain("connect-src 'self' https://gateway.example");
    for (const hidden of [
      "private.example",
      "secret",
      "pay.example",
      "unsafe-eval",
    ])
      expect(content).not.toContain(hidden);
    expect(content).toContain("frame-ancestors 'none'");
    expect(content).toContain("X-Content-Type-Options: nosniff");
    expect(content).toContain("Referrer-Policy: no-referrer");
    expect(staticHeaders({ ...env, POODVIN_PROVIDER: "demo" })).not.toContain(
      "gateway.example",
    );
    expect(() =>
      securityHeaders({
        ...env,
        POODVIN_SESSION_URL: "https://user:secret@gateway.example",
      }),
    ).toThrow("Invalid public session gateway URL");
  });
});
