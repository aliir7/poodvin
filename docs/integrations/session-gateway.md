# Poodvin session gateway — v1 (storefront v0.7.0)

This is an external backend contract, not a server implementation bundled with the storefront. Use it with either WooCommerce or custom REST catalog adapters. Both Node/Docker and Static Export call the same browser-facing HTTPS API. No Next.js Route Handler, independent database, private gateway key or WooCommerce write credential is exposed by the storefront. The test fixture is not suitable for deployment.

## Configuration and capability negotiation

- POODVIN_SESSION_URL: public base URL including a path if needed (e.g. https://commerce.example.com/poodvin/session-v1). Only HTTPS, or HTTP loopback for local fixtures. Without it connected profiles are read-only. Demo never connects.
- POODVIN_PAYMENT_ORIGINS: comma-separated exact HTTPS origins for permitted checkout redirects (e.g. https://pay.example.com). Paths/wildcards/credentials not allowed. Required if checkout is enabled. Loopback HTTP only for fixtures.
- GET capabilities (public build-time read; no session cookie needed) returns:
  ```json
  {"sessionVersion":1,"cart":true,"checkout":true,"otpDemo":false,"wishlist":true,"reviews":false,"coupon":true,"digitalDelivery":false}
  ```
  The storefront enables cart, wishlist, coupon (only with cart), checkout (only with cart), and payment status (only with checkout). Real OTP, reviews, account orders and digital delivery are not activated even if advertised. Catalog capabilities and session gateway capabilities are distinct; configure a gateway for the exact same merchant/catalog. Rebuild if gateway capabilities/configuration change. No catalog, gateway or payment secrets are transmitted with public config.

## Transport, cookies and security

The storefront validates outgoing session inputs, bounds JSON responses to 2 MiB at the application reader, and restricts browser API access to the configured endpoint. The CSP connect-src includes only the storefront and the configured public session origin; private catalog APIs are not allowed as browser connections. Session responses must not be cached by the gateway or CDN. The backend must enforce its own validation, authentication, rate limiting, CSRF, ownership and payment verification; these frontend checks are not a security boundary for the backend.

All browser calls use credentials: include, cache: no-store, redirect: error, X-Poodvin-Request: 1 and JSON for mutations; checkout also sends Idempotency-Key. The configured gateway must establish/maintain an anonymous or authenticated **server-owned session** using HttpOnly, Secure cookies. Prefer a same-origin reverse proxy or same-site HTTPS subdomain; cross-site cookies may be denied by browsers. For a cross-site deployment use appropriate SameSite cookie settings and validate browser support; never work around browser restrictions with exposed private credentials.

For cross-origin requests, explicitly allow trusted storefront origins, credentials, GET/POST/PUT/OPTIONS, Content-Type, X-Poodvin-Request and Idempotency-Key; send Vary: Origin. Reject wildcard/null or untrusted origins, enforce Origin checks and custom-header CSRF protection (with stronger token-based protection if required), and reject simple cross-site mutation requests. Cookie security, session fixation/rotation, expiry and rate limiting remain gateway responsibilities. Every response containing user/session data must be private and non-cacheable. See [OWASP CORS headers](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) and [payment integration](https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Payment_Gateway_Integration_Cheat_Sheet.html).

Successful operations return HTTP 2xx with `{"ok":true,"value":...}`. Validation/conflict errors (4xx) return `{"ok":false,"code":"stock-limit"}` using an allowed normalized code: invalid-product, invalid-quantity, stock-limit, invalid-cart, empty-cart, invalid-coupon, invalid-customer, shipping-required, quote-expired, payment-failed, unsupported, unavailable. Unknown/malformed/5xx/network errors become unavailable. Never include secret data in the response. Frontend timeouts are 15s. No automatic mutation retry; after ambiguous mutations the frontend reads a fresh authoritative snapshot. Failed session load offers retry instead of simulating a cart.

## Endpoints

| Method and relative path | Request JSON/parameters | Success value |
|---|---|---|
| GET session | — | Snapshot (below); create session cookie if needed |
| POST session/cart/items | productId, variantId | Updated snapshot; add 1 |
| PUT session/cart/items | productId, variantId, quantity | Updated snapshot; quantity 0 removes |
| POST session/wishlist | productId | Updated snapshot; toggle |
| POST session/quote | coupon, shippingAddress (strings; blank allowed) | Authoritative quote |
| POST session/checkout | customer, shippingAddress, coupon, locale, quoteReference | Payment redirect |
| GET session/checkout/status?reference=... | Opaque reference | Authorized payment status |

### Snapshot
```json
{"cart":[{"productId":"p1","variantId":"black","quantity":2}],"favorite":["p1"]}
```
Identifiers match the catalog provider; quantity positive integer, unique product/variant pair. No account data, paid order or digital entitlement in this guest session contract. Max 200 lines, quantity 9999, up to 1000 unique favorites. Backend enforces actual stock, permissions, per-order limits and valid IDs. Real browser storage holds no cart or order snapshot. The storefront never computes line prices from stale catalog amounts for connected sessions.

### Quote
```json
{"subtotal":90000,"discount":5000,"shipping":1000,"total":86000,"currency":"IRT","shippingRequired":true,"couponStatus":"applied","reference":"quote_9b6","checkoutReady":true}
```
Integer toman, total = subtotal - discount + shipping, discount <= subtotal. Coupon status none/applied/invalid. Recalculate server-side using the current session, inventory, quantity, merchant shipping policy, address and coupons. A preliminary quote (missing address or unresolved delivery price) sets checkoutReady=false. A valid final quote sets checkoutReady=true and issues a short-lived opaque quoteReference bound to that session, exact cart, pricing/coupon, address, and expiration. No personal data in references. References use ASCII letters/digits/underscore/hyphen up to 200 chars. Address and coupon changes issue a fresh quote; UI ignores stale asynchronous responses. For more complex shipping requirements (city, postal code, delivery options/tax) extend the versioned contract and UI before enabling checkout.

### Checkout
```json
{"customer":{"name":"Sample customer","phone":"09120000000"},"shippingAddress":"Sample address","coupon":"LIVE5","locale":"fa","quoteReference":"quote_9b6"}
```
The frontend submits only customer data and quoteReference, not an amount, payment simulation flag, or success status. Enforce ownership and expiry, recheck all authoritative amounts, status, inventory and shipping, and prevent duplicate order creation. For a stale quote return 409 quote-expired without initiating payment; for network ambiguity support retry with the **same** idempotency key and payload. The storefront retains that key for unchanged attempts while mounted. Backend must enforce idempotency per session and key, atomically consume quotes, and recover existing pending checkout attempts even when the browser reloads or obtains a new quote. A key alone (especially one generated in a browser) is not sufficient. Store the payment amount/currency/order ID server-side, initiate payment using the merchant’s authorized gateway and return:
```json
{"kind":"redirect","url":"https://pay.example.com/checkout/opaque","reference":"order_d4"}
```
Only an allowlisted exact origin and HTTPS (or local fixture) is accepted; no embedded credentials. Backend configures a trusted return URL for the requested locale, e.g. https://store.example.com/fa/payment-result/?reference=order_d4, not a user-selected arbitrary return URL. Customer information remains in the current UI/backend requests; no browser-saved real checkout form or payment key. The frontend doesn't automatically charge or complete an order.

### Payment result

GET session/checkout/status?reference=order_d4 returns:
```json
{"reference":"order_d4","status":"pending"}
```
Status enum pending, paid, failed, cancelled. Restrict reads to the originating authorized session even if a reference is guessed. Return 404/403 if unauthorized; verify callbacks with payment provider and match amount/currency/order ID before reporting paid. The UI only trusts this gateway API, not redirect query parameters such as status=paid. It rejects duplicate reference parameters and accepts a result only when the returned reference matches the current session request. Verification failures and missing references display an unverified state, not payment success. Payment-result routes are noindex and do not render digital codes. Backend remains responsible for verified fulfillment, webhook idempotency, expiry/reconciliation, preventing duplicate charges and handling refunds. Live gateway and callbacks require real merchant integration testing.

## WooCommerce mapping

Use the catalog's actual Woo numeric product IDs as strings. For simple products variantId equals productId; for variable products variantId is the Woo variation ID. The gateway must securely map these identifiers to Woo cart/checkout and use compatible Woo session, pricing/stock/tax/shipping/order/payment APIs; the read-only v3 catalog key is not a browser cart credential. Woo checkout fields and Iranian payment plugins vary: do not advertise checkout until the gateway contract is fully supported. Without POODVIN_SESSION_URL the native external product link remains available when provided. No WordPress plugin or real merchant gateway has been implemented in this release; the external gateway can implement a Woo-specific server connector later.

## Integration smoke test

Run `node tests/fixtures/catalog-server.mjs` (3193) and `node tests/fixtures/session-server.mjs` (3194) separately. Use the catalog fixture settings in [commerce-contract.md](commerce-contract.md), plus:
```dotenv
POODVIN_SESSION_URL=http://127.0.0.1:3194
POODVIN_PAYMENT_ORIGINS=http://127.0.0.1:3194
```
Build and serve Node on 3103 or Static Export on 3102 with host 127.0.0.1 (fixture CORS only permits those origins and 3100). Run `TEST_BASE_URL=http://127.0.0.1:3103 node tests/fixtures/verify-session.mjs` after installing Chromium. The fixture verifies a server price different from the catalog, session persistence, wishlist, checkout quote/coupon, redirect, pending/paid state, and a forged query/reference. Its payment is simulated; do not deploy the fixture or use it with real customer data.
