# Poodvin | پودوین

Headless commerce storefront — Gaming demo v0.2.0.

## Local development

Node.js 24 LTS and npm. Run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000/fa/ (Persian) or /en/ (English).

## Demo journey

Add physical and digital products to cart. Apply coupon POOD10. Enter sample checkout details, select simulated payment success or failure, then review the simulated order and digital code. OTP login accepts sample phone 09120000000 and code 123456; no SMS, actual payment, account security or digital entitlement exists. Use fictional information. Data persists in this browser only.

Phone and OTP inputs accept Persian, Arabic and Latin digits. Checkout requires a sample shipping address only for physical items. A failed test payment leaves the cart intact. Demo orders are shared within the current browser profile. With storage blocked, data resets on page reload.

## Verification

Run the following checks after installing dependencies.

```sh
npm run typecheck
npm test
npx playwright install chromium
npm run build
npm run test:e2e
npm run build:static
```

For the static browser suite, serve `out/` with directory indexes and set `TEST_BASE_URL` to that server's URL before running `npm run test:e2e`. Run the Node suite before the static build because both builds use `.next/`.

## Deployment

- Node: npm run build, then npm start.
- Static: npm run build:static, then serve out/ with directory-index support. Dynamic product and category URLs are generated at build time. New product pages require rebuilding. Live price and stock require a future external commerce API.
- Docker: docker build -t poodvin . && docker run --rm -p 3000:3000 poodvin.

## Scope

Demo Adapter only. WooCommerce and custom REST integrations are planned, not implemented. Reviews are disabled by capability; actual OTP service and payment integration are out of scope for the demo. Prototype imagery is AI-generated, including fictional names, and needs similarity/licensing review before commercial distribution. The header and footer use a provisional interwoven mark. Final concept B lettering and vector refinement are pending. Font licenses are included.

See [architecture](docs/architecture.md) and [commerce integration boundary](docs/integrations/commerce-contract.md) for decisions, current capabilities and integration requirements.
