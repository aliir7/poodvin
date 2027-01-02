# Poodvin | پودوین

Headless commerce storefront — Gaming demo v1.0.1 — customer experience and UI/UX polish.

See the [installation, deployment and customization guide](docs/guides/getting-started.md) for a complete handoff.

See the [v1.0.1 customer experience QA checklist](docs/quality/customer-experience-v1.0.1.fa.md) and the [Persian local QA checklist](docs/quality/local-qa.fa.md), [changelog](CHANGELOG.md) and [release verification](docs/quality/release-v1.md). This is the first Gaming demo milestone, not a cleared commercial release.

## Local development

Node.js 24 LTS and npm. Run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000/fa/ (Persian) or /en/ (English).

## Gaming visual theme

The dark Blue + Lime Gaming profile is separated into theme tokens and storefront styles under `src/themes/gaming/`. See [theme notes](docs/design/gaming-theme.md) and [UI/UX refinement and verification](docs/quality/ui-ux-polish.md).

## Commerce provider

Copy .env.example to .env.local and configure the provider. See [catalog integration](docs/integrations/commerce-contract.md) and [session gateway contract](docs/integrations/session-gateway.md). Never use NEXT_PUBLIC for credentials.

## Demo journey

Add physical and digital products to cart. Apply coupon POOD10. Enter sample checkout details, select simulated payment success or failure, then review the simulated order and digital code. OTP login accepts sample phone 09120000000 and code 123456; no SMS, actual payment, account security or digital entitlement exists. Use fictional information. Data persists in this browser only.

Phone and OTP inputs accept Persian, Arabic and Latin digits. Checkout requires a sample shipping address only for physical items. A failed test payment leaves the cart intact. Demo orders are shared within the current browser profile. With storage blocked, data resets on page reload.

## SEO and preview safety

Indexing is disabled by default. Set the build-time `POODVIN_SITE_URL` to the actual HTTPS origin and `POODVIN_ALLOW_INDEXING=1` only for an intentional public release. See [SEO configuration, tests and performance measurements](docs/quality/seo-performance.md).

## Security baseline

See [architecture and security audit](docs/quality/security-audit.md) for credential isolation, response limits, payment redirect validation, deployment headers and remaining production responsibilities. Static Export emits `out/_headers`; configure equivalent response headers on hosts that do not interpret this file.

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

For the static browser suite, serve `out/` with directory indexes and set `POODVIN_STATIC=1` and `TEST_BASE_URL` to that server's URL before running `npm run test:e2e`. For local header verification, run `python3 tests/fixtures/serve-static.py 3102` and set `POODVIN_STATIC=1 TEST_SECURITY_HEADERS=1 TEST_BASE_URL=http://127.0.0.1:3102` for the browser suite. The fixture is for tests only. Run the Node suite before the static build because both builds use `.next/`.

## Deployment

- Node: npm run build, then npm start.
- Static: npm run build:static, then serve out/ with directory-index support. Dynamic product and category URLs are generated at build time. New product pages require rebuilding. Remote catalogs are built from the selected API. Price and stock are build-time snapshots in both profiles.
- Docker (non-root runtime; container execution still requires verification): docker build -t poodvin . && docker run --rm -p 3000:3000 poodvin. For remote catalogs use BuildKit: docker build --secret id=poodvin_env,src=.env.local -t poodvin .; start with docker run --env-file .env.local --rm -p 3000:3000 poodvin.

## Scope

Demo, WooCommerce v3 catalog and Custom REST v1 catalog adapters are selectable via environment variables. Remote catalogs default to read-only. Configure an optional external browser-session gateway for authoritative cart, wishlist, quote, checkout redirects and backend-verified payment status. Actual account authentication, order history and digital entitlements remain disabled outside Demo. Reviews are disabled by capability; actual OTP service and payment integration are out of scope for the demo. Prototype imagery is AI-generated, including fictional names, and needs similarity/licensing review before commercial distribution. The header and footer use a provisional interwoven mark. Final concept B lettering and vector refinement are pending. Font licenses are included.

See [architecture](docs/architecture.md) and [commerce integration boundary](docs/integrations/commerce-contract.md) for decisions, current capabilities and integration requirements.

### Fashion demo (v1.1.0)
`POODVIN_THEME=fashion npm run dev` selects the Burgundy Couture storefront. Gaming remains default. For setup and test commands see [Fashion guide (Persian)](docs/design/fashion-theme.fa.md).
