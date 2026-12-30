# Getting started and delivery — v1.0.0

## Quick start

Requirements: Node.js 24 LTS (see .nvmrc) and npm, plus network access to the configured npm registry.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000/fa/ or http://localhost:3000/en/. The default provider is Demo. Use fictional information: OTP, payment, orders and digital codes are simulated in this browser.

## Provider configuration

Edit .env.local and restart the development server or rebuild after changes. Never commit secrets or prefix private credentials with NEXT_PUBLIC. See the [complete catalog contract](../integrations/commerce-contract.md) and [external session gateway](../integrations/session-gateway.md).

| Setting | Meaning |
| --- | --- |
| POODVIN_PROVIDER | demo (default), woocommerce or rest |
| POODVIN_WOO_URL | WooCommerce store root, HTTPS except loopback test fixtures |
| POODVIN_WOO_KEY / POODVIN_WOO_SECRET | Server/build-only read-only WooCommerce credentials |
| POODVIN_WOO_CURRENCY | IRT or IRR, must match store currency |
| POODVIN_REST_URL | HTTPS base path implementing Poodvin REST catalog v1 |
| POODVIN_REST_TOKEN | Optional server/build-only REST bearer token |
| POODVIN_SESSION_URL | Optional public session gateway base URL for connected providers |
| POODVIN_PAYMENT_ORIGINS | Comma-separated exact allowed payment origins |
| POODVIN_SITE_URL | Public HTTPS origin for canonical SEO URLs |
| POODVIN_ALLOW_INDEXING | Set to 1 only when intentionally publishing |

The REST adapter requires the documented Poodvin v1 contract; it does not automatically support every REST API. Without the optional session gateway, connected catalogs are read-only. Catalog, price and stock are snapshots generated during build; changes and new routes require a rebuild. Gateway calls can be live, but gateway implementation, payment confirmation and real OTP are external responsibilities.

## Deploy

### Node

```sh
npm ci
npm run build
npm start
```

Use a consistent environment at build and start. Configure HTTPS and production headers at the host; see [security audit](../quality/security-audit.md). A Node process runs the Next.js application; this project does not ship a separate commerce backend.

### Docker

```sh
docker build -t poodvin .
docker run --rm -p 3000:3000 poodvin
```

For a connected catalog, use BuildKit's build secret and provide runtime environment separately:

```sh
docker build --secret id=poodvin_env,src=.env.local -t poodvin .
docker run --env-file .env.local --rm -p 3000:3000 poodvin
```

The image configuration runs as a non-root user. Container execution has not yet been validated in the development environment; verify it on the target host.

### Static Export

```sh
npm ci
npm run build:static
```

Publish only the generated out/ directory with directory-index support. Configure the generated out/_headers as actual HTTP response headers when supported; otherwise configure equivalent headers at the host. Static Export has no server-side secret storage or dynamic server functionality. Use an external backend for protected session and payment operations. Do not publish .env files, source, or .next.

## Customization

- Gaming tokens: src/themes/gaming/tokens.css; storefront styles: src/themes/gaming/storefront.css.
- Persian and English routes: /fa/ and /en/. Check both directions after layout changes; use logical CSS properties for direction-sensitive spacing.
- Fonts are local: Dastkhat under public/fonts, Space Grotesk via the installed font package. Review included notices and actual redistribution permissions before distribution.
- Preserve contrast, keyboard focus and reduced-motion behavior when editing tokens and animation. Theme isolation is evolving; some shared components remain coupled to the Gaming implementation.
- Demo products and simulated flows must be clearly labeled; connected catalogs and gateway capabilities are configured separately.

## Verification

```sh
npm run typecheck
npm test
npx playwright install chromium
npm run build
npm run test:e2e
npm run build:static
```

For Static browser testing, serve out/ with directory indexes and set POODVIN_STATIC=1 and TEST_BASE_URL to that server. A test-only header-aware server is available with `python3 tests/fixtures/serve-static.py 3102`; set TEST_SECURITY_HEADERS=1 to test headers. Run the Node suite before the static build because both use .next/.

## Delivery checklist

- [ ] Verify actual marketplace acceptance, license rules and proposed per-project terms.
- [ ] Review font, icon and image redistribution rights and keep applicable notices.
- [ ] Replace or clear prototype imagery and provisional mark for commercial distribution.
- [ ] Verify actual WooCommerce/custom API and gateway compatibility with test accounts.
- [ ] Test payment verification, actual auth and fulfillment on the external backend before real use.
- [ ] Verify Docker runtime, HTTPS, CSP/headers and static hosting on target infrastructure.
- [ ] Review accessibility, performance, responsive layouts and both languages.
- [ ] Remove secrets, development artifacts and fixture servers from the distributed package.
