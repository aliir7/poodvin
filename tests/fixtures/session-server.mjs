// Test-only session/payment simulator. No merchant credentials or real payments.
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
const port = Number(process.env.SESSION_FIXTURE_PORT || 3194);
const ownOrigin = "http://127.0.0.1:" + port;
const allowed = new Set([
  "http://127.0.0.1:3100",
  "http://127.0.0.1:3102",
  "http://127.0.0.1:3103",
]);
const sessions = new Map();
const capabilities = {
  sessionVersion: 1,
  cart: true,
  checkout: true,
  otpDemo: true,
  wishlist: true,
  reviews: true,
  coupon: true,
  digitalDelivery: true,
};
const success = (value) => ({ ok: true, value });
const fail = (code) => ({ ok: false, code });
const json = (res, value, status = 200) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(value));
};
const html = (res, value) => {
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(value);
};
const snapshot = (state) => ({ cart: state.cart, favorite: state.favorite });
const body = async (req) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString() || "{}");
};
const product = (id, variant) =>
  (id === "fixture" && variant === "fixture-v1") ||
  (id === "29" && variant === "29");
function session(req) {
  return sessions.get(
    (req.headers.cookie ?? "").match(
      /(?:^|;\s*)poodvin_fixture_sid=([^;]+)/,
    )?.[1],
  );
}
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, ownOrigin);
    const origin = req.headers.origin;
    if (origin && allowed.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type,X-Poodvin-Request,Idempotency-Key",
      );
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,OPTIONS");
      res.setHeader("Vary", "Origin");
    }
    if (req.method === "OPTIONS")
      return json(res, {}, origin && allowed.has(origin) ? 200 : 403);
    if (url.pathname === "/capabilities" && req.method === "GET")
      return json(res, capabilities);
    if (url.pathname === "/health") return json(res, { ok: true });
    let state = session(req);
    if (url.pathname === "/payment" && req.method === "GET") {
      const ref = url.searchParams.get("reference");
      const order = state?.orders.get(ref);
      if (!order) return json(res, fail("unavailable"), 404);
      // The fixture only simulates gateway confirmation, never a real payment.
      return html(
        res,
        `<html><title>Fixture payment</title><h1>Fixture gateway</h1><a href="${order.origin}/en/payment-result/?reference=${ref}&status=paid">Return without confirmation</a><form action="/payment/confirm?reference=${ref}" method="post"><button>Confirm simulated payment</button></form></html>`,
      );
    }
    if (url.pathname === "/payment/confirm" && req.method === "POST") {
      const ref = url.searchParams.get("reference");
      const order = state?.orders.get(ref);
      if (!order || origin !== ownOrigin)
        return json(res, fail("unavailable"), 403);
      order.status = "paid";
      state.cart = [];
      res.writeHead(303, {
        Location: order.origin + "/en/payment-result/?reference=" + ref,
      });
      return res.end();
    }
    if (
      !origin ||
      !allowed.has(origin) ||
      req.headers["x-poodvin-request"] !== "1"
    )
      return json(res, fail("unavailable"), 403);
    if (url.pathname === "/session" && req.method === "GET") {
      if (!state) {
        const sid = randomUUID();
        state = {
          cart: [],
          favorite: [],
          quotes: new Map(),
          orders: new Map(),
          attempts: new Map(),
        };
        sessions.set(sid, state);
        res.setHeader(
          "Set-Cookie",
          `poodvin_fixture_sid=${sid}; HttpOnly; SameSite=Lax; Path=/`,
        );
      }
      return json(res, success(snapshot(state)));
    }
    if (!state) return json(res, fail("unavailable"), 401);
    if (
      url.pathname === "/session/cart/items" &&
      ["POST", "PUT"].includes(req.method)
    ) {
      const { productId, variantId, quantity } = await body(req);
      if (!product(productId, variantId))
        return json(res, fail("invalid-product"), 400);
      const old = state.cart.find(
        (l) => l.productId === productId && l.variantId === variantId,
      );
      const count = req.method === "POST" ? (old?.quantity ?? 0) + 1 : quantity;
      if (!Number.isInteger(count) || count < 0)
        return json(res, fail("invalid-quantity"), 400);
      if (count > 4) return json(res, fail("stock-limit"), 409);
      state.cart = state.cart.filter((l) => l !== old);
      if (count) state.cart.push({ productId, variantId, quantity: count });
      state.quotes.clear();
      return json(res, success(snapshot(state)));
    }
    if (url.pathname === "/session/wishlist" && req.method === "POST") {
      const { productId } = await body(req);
      if (!["fixture", "29"].includes(productId))
        return json(res, fail("invalid-product"), 400);
      state.favorite = state.favorite.includes(productId)
        ? state.favorite.filter((id) => id !== productId)
        : [...state.favorite, productId];
      return json(res, success(snapshot(state)));
    }
    if (url.pathname === "/session/quote" && req.method === "POST") {
      const { coupon, shippingAddress } = await body(req);
      if (!state.cart.length) return json(res, fail("empty-cart"), 400);
      const subtotal = state.cart.reduce((n, l) => n + l.quantity * 45000, 0);
      const couponStatus = !coupon
        ? "none"
        : ["LIVE5", "RETRY5"].includes(coupon)
          ? "applied"
          : "invalid";
      const discount = couponStatus === "applied" ? 5000 : 0;
      const shipping = shippingAddress?.trim().length >= 5 ? 1000 : 0;
      const reference = randomUUID();
      const quote = {
        subtotal,
        discount,
        shipping,
        total: subtotal - discount + shipping,
        shippingRequired: true,
        currency: "IRT",
        couponStatus,
        reference,
        checkoutReady: !!shipping && couponStatus !== "invalid",
      };
      state.quotes.set(reference, {
        quote,
        coupon,
        shippingAddress,
        cart: JSON.stringify(state.cart),
      });
      return json(res, success(quote));
    }
    if (url.pathname === "/session/checkout" && req.method === "POST") {
      const data = await body(req);
      const key = req.headers["idempotency-key"];
      if (!key) return json(res, fail("unavailable"), 400);
      const previous = state.attempts.get(key);
      if (previous)
        return json(
          res,
          previous.input === JSON.stringify(data)
            ? success(previous.result)
            : fail("quote-expired"),
          previous.input === JSON.stringify(data) ? 200 : 409,
        );
      const q = state.quotes.get(data.quoteReference);
      if (
        !q ||
        !q.quote.checkoutReady ||
        q.cart !== JSON.stringify(state.cart) ||
        q.coupon !== data.coupon ||
        q.shippingAddress !== data.shippingAddress
      )
        return json(res, fail("quote-expired"), 409);
      if (!data.customer?.name || !/^09\d{9}$/.test(data.customer.phone))
        return json(res, fail("invalid-customer"), 400);
      const reference = randomUUID();
      const result = {
        kind: "redirect",
        url: ownOrigin + "/payment?reference=" + reference,
        reference,
      };
      state.attempts.set(key, { input: JSON.stringify(data), result });
      state.orders.set(reference, { origin, status: "pending" });
      state.quotes.delete(data.quoteReference);
      // Simulate a lost response after creating one pending order. The retry must
      // use the same idempotency key and receive the existing redirect.
      if (data.coupon === "RETRY5") return json(res, fail("unavailable"), 503);
      return json(res, success(result));
    }
    if (url.pathname === "/session/checkout/status" && req.method === "GET") {
      const reference = url.searchParams.get("reference");
      const order = state.orders.get(reference);
      return order
        ? json(res, success({ reference, status: order.status }))
        : json(res, fail("unavailable"), 404);
    }
    return json(res, fail("unsupported"), 404);
  } catch {
    return json(res, fail("unavailable"), 500);
  }
});
server.listen(port, "127.0.0.1", () =>
  console.log("Session fixture ready:", port),
);
