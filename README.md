# Poodvin | پودوین

Headless commerce storefront — Gaming demo v0.1.0.

## Local development

Node.js 24 LTS and npm. Run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000/fa/ (Persian) or /en/ (English).

## Demo journey

Add physical and digital products to cart. Apply coupon POOD10. Enter sample checkout details, select simulated payment success or failure, then review the simulated order and digital code. OTP login accepts sample phone 09120000000 and code 123456; no SMS, actual payment, account security or digital entitlement exists. Use fictional information. Data persists in this browser only.

## Deployment

- Node: npm run build, then npm start.
- Static: npm run build:static, then serve out/ with directory-index support. Dynamic product and category URLs are generated at build time. New product pages require rebuilding. Live price and stock require a future external commerce API.
- Docker: docker build -t poodvin . && docker run --rm -p 3000:3000 poodvin.

## Scope

Demo Adapter only. WooCommerce and custom REST integrations are planned, not implemented. Reviews are disabled by capability; actual OTP service and payment integration are out of scope for the demo. Prototype imagery is AI-generated, including fictional names, and needs similarity/licensing review before commercial distribution. The finalized concept B vector logo is pending. Font licenses are included.

See docs/architecture.md for decisions, scope and limitations.
