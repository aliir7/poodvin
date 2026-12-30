# Commerce integration boundary — v0.7.0

## Capability matrix

| Capability | Demo | WooCommerce v3 | Custom REST v1 |
| --- | --- | --- | --- |
| Product/category catalog, variants, search, filters, sorting, pagination | Sample data | Build-time read-only API | Build-time read-only API |
| Native purchase page | — | Same-origin HTTPS product permalink, if present | Optional HTTPS purchaseUrl supplied by provider |
| Cart, quote, coupon, checkout | Simulated | Optional external session gateway | Optional external session gateway |
| Wishlist | Simulated, browser-only | Optional external session gateway | Optional external session gateway |
| Account/OTP, order history, digital codes | Simulated, browser-only | Disabled | Disabled |
| Payment status | Simulated | Optional external session gateway | Optional external session gateway |
| Reviews | Disabled | Disabled | Disabled |

The storefront uses normalized public data from the selected adapter, not provider HTTP calls in React. Remote catalogs remain read-only by default. An optional [session gateway](session-gateway.md) enables the implemented operations if advertised by the gateway. Authentication, order history and digital entitlements outside Demo remain disabled. Remote mode never uses Demo localStorage or simulates a paid order. Changing providers requires rebuilding.

## Setup

Copy .env.example to .env.local (never commit). Select exactly one POODVIN_PROVIDER: demo (default), woocommerce, or rest. Non-demo builds fail explicitly if configuration, authorization, catalog schema or pagination is invalid; there is no silent fallback to sample products.

### WooCommerce

- POODVIN_WOO_URL: store root (may include WordPress subdirectory), HTTPS, no query/hash.
- POODVIN_WOO_KEY / POODVIN_WOO_SECRET: a read-only WooCommerce REST API key for a user authorized to read products, categories and the currency setting. Basic Authorization is used server-side only; URLs never contain keys.
- POODVIN_WOO_CURRENCY: IRR (rial) or IRT (toman); the configured value must match GET settings/general/woocommerce_currency. Other currencies, including plugin-specific alternative codes, are not supported without mapping.
- Endpoints relative to /wp-json/wc/v3/: products?status=publish, products/categories, products/{id}/variations, settings/general/woocommerce_currency. Page size 100, X-WP-TotalPages required; a product may have at most 1,000 variations. See [WooCommerce REST API v3](https://woocommerce.github.io/woocommerce-rest-api-docs/).
- Supports published simple and variable products visible in the catalog (visible/catalog), published priced variants, images, localized domain fields, multiple category slugs and verified same-origin HTTPS purchase permalinks. External/grouped/hidden/search-only/unpriced products and mixed physical/digital variants are omitted in this version. Woo supplies its own source language; v0.3 copies it to fa/en rather than invent translations. Platform is not inferred.
- Integer IRT prices; IRR must divide exactly by 10. Decimal zeros accepted, fractional toman or unsupported currencies fail rather than round. Managed stock uses provided quantities; untracked stock is an availability indicator (1), not actual inventory. Backorders are not represented as available. WordPress HTML descriptions are reduced to plain text, not rendered as HTML. Missing/unsafe images use a neutral placeholder.
- Payment, shipping, coupons, real customer identity and digital entitlements are managed by the source shop. The external link is a product page, not an add-to-cart or payment-completion guarantee.

### Custom REST API — Poodvin contract v1

The client implements a concrete public-catalog contract, not arbitrary REST discovery. It does not include a backend server, admin panel or database. A customer's backend must implement these endpoints or translate its existing API to this contract. The base path is configurable via POODVIN_REST_URL, e.g. https://api.example.com/poodvin/v1. POODVIN_REST_TOKEN is optional server-only Bearer authorization.

GET capabilities returns:

```json
{"cart":false,"checkout":false,"otpDemo":false,"wishlist":false,"reviews":false,"coupon":false,"digitalDelivery":false}
```

All keys must exist and be boolean. Catalog capabilities do not directly enable session operations: only the configured gateway’s versioned capability handshake does. No gateway means a read-only catalog.

GET products?page=1&pageSize=100 returns:

```json
{
  "items": [{
    "id": "p1",
    "slug": "headset",
    "name": {"fa":"هدست","en":"Headset"},
    "description": {"fa":"توضیحات","en":"Description"},
    "category": "audio",
    "categorySlugs": ["audio"],
    "kind": "physical",
    "image": "https://cdn.example.com/headset.webp",
    "price": 2500000,
    "stock": 10,
    "platform": "PC",
    "variants": [{"id":"black","label":{"fa":"مشکی","en":"Black"},"price":2500000,"stock":10}],
    "purchaseUrl": "https://shop.example.com/products/headset"
  }],
  "total": 1,
  "page": 1,
  "pageSize": 100,
  "pageCount": 1
}
```

GET categories?page=1&pageSize=100 returns the same envelope with items of the shape:

```json
{"slug":"audio","name":{"fa":"صوتی","en":"Audio"},"image":"https://cdn.example.com/audio.webp"}
```

- Stable pagination, pageSize exactly 100, total/pageCount consistent on every page, empty catalog pageCount 0. Products and categories must have unique identifiers/route slugs and valid references. Slugs allow letters (including Persian), digits, marks, hyphens and underscores; no path traversal or encoded path separators. category can be empty, categorySlugs optional. At least one uniquely identified variant. Amounts and stock are nonnegative safe integers; prices in toman, no currency conversion. Names/descriptions are plain text. Optional purchaseUrl is HTTPS (no embedded credentials). All catalog fields are public; do not include sensitive data in them.
- Remote response validation uses Zod, strips unknown fields, and rejects broken references. Each endpoint allows at most 100 pages (10,000 rows). Catalog reads time out after 15 seconds per request, reject redirects, normalize errors without raw response bodies or credentials. HTTP is only accepted for loopback fixtures. Paths must stay within the configured API base before credentials are attached. JSON responses are limited to 16 MiB per response at the application reader; the framework cache may buffer the response earlier, so this is not a network-level request-size limit.
- Both profiles consume the complete public snapshot; filters and searches run on that local snapshot. This is optimized for small/medium catalogs, not unlimited inventory; large catalog support requires a different pagination and revalidation strategy.

## Deployment and next integration boundary

| Operation | Node / Docker | Static Export |
| --- | --- | --- |
| Demo | Supported | Supported |
| Remote catalog | Prerendered snapshot | Prerendered snapshot |
| Catalog/new routes update | Rebuild | Rebuild |
| Secrets | Server/build environment | Build environment only, never serve .next or source |
| Live cart, checkout and session operations | Optional external session gateway | Same optional external session gateway |

Use the same profile at build and Node start. Docker supports BuildKit secret mounting for the build (see README); the static host serves only out/. No NEXT_PUBLIC private credentials.

CommerceSessionAdapter now has a remote implementation for the [session gateway contract](session-gateway.md). The recipient backend must implement it, including inventory, prices, quote references, shipping/coupons, idempotency, verified payment status and secure session ownership. Never treat browser storage or a returned redirect as proof of payment. Real OTP and digital code entitlement delivery remain outside the approved demo scope.

Fixture tests exercise actual v3/REST-shaped HTTP mappings and contract errors; no external merchant account, gateway or payment has been tested. Live compatibility requires a test WooCommerce shop / specified custom API and credentials. Do not send production secrets in chat or commit them.

## Local integration verification

Run the fixture server separately with `node tests/fixtures/catalog-server.mjs` (port 3193). In a second terminal configure either REST with URL `http://127.0.0.1:3193/rest` and token `poodvin_fixture_token_not_a_real_secret`, or Woo with URL `http://127.0.0.1:3193`, key `ck_poodvin_fixture_not_a_real_secret`, secret `cs_poodvin_fixture_not_a_real_secret`, and currency IRR. These are deliberately fake fixture values.

Run `npm run build && npm start` or `npm run build:static` and serve out/. Execute `TEST_BASE_URL=http://127.0.0.1:3000 node tests/fixtures/verify-connected.mjs` against the appropriate served URL after installing Playwright Chromium. The smoke check verifies a fixture product and category, capability-gated links, and the disabled remote checkout. Both build commands clear the Next fetch data cache before and after the build to avoid stale catalogs and persisted upstream response caches. Do not serve or commit build caches.
