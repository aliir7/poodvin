# Changelog

## 1.1.0 — Fashion / Burgundy Couture
- Added a separate build-time Fashion demo with new catalog, variants, light/dark styling and original demo imagery.
- Shared commerce adapters, isolated browser state, capability-aware digital content and localized Fashion SEO/offline fallback.
- See docs/design/fashion-theme.fa.md for setup and limitations.


## 1.0.1 — Customer experience and UI/UX polish (2027-01-02)

- Expanded demo account, profile, addresses, orders and digital delivery, offers and support navigation.
- Shared coupon application/removal and accessible commerce notifications.
- Redesigned demo OTP and mobile drawer; bilingual About, Contact, FAQ and Terms.
- Branded 404 and production offline fallback; service worker caches only public, standalone offline documents.
- Both Node and Static Export profiles retained. No added dependencies or live authentication, SMS, payment or contact delivery.
- Typecheck, unit tests and production build checks; see the v1.0.1 QA checklist for browser verification status.

## 1.0.0 — Gaming demo handoff (2026-12-30)

First complete Gaming demo milestone for local acceptance testing.

- Persian-first RTL and English LTR responsive storefront; Blue + Lime Gaming design.
- Catalog, product details and variants, search, filters, sorting, wishlist, cart, checkout and demo account/orders.
- Simulated mobile OTP, coupon, failure/success checkout and digital delivery code.
- Provider-independent catalog and commerce session contracts. Demo, WooCommerce v3 and Custom REST v1 catalog adapters; optional external session gateway for supported connected operations.
- Node and Static Export build profiles; Dockerfile supplied.
- Local QA instructions, configuration, integration and deployment guides. The release preserves the locked dependency versions from v0.9.0.

## Previous refinements

- 0.9.0: responsive and accessibility refinements, compact mobile filters, cart badge, OTP focus and checkout error associations.
- 0.8.0: developer installation, customization and deployment guide.
- 0.7.0: architecture/security hardening, transport validation, deployment headers and security regression tests.
- 0.6.0: SEO, prerendered catalog metadata, performance and accessibility improvements.

## Known boundaries

This is a demo handoff. Live Woo/REST merchant compatibility, actual payment and OTP, real authentication and protected orders/digital delivery, reviews, Docker runtime testing, Electronics/Fashion themes, final logo and asset/license/marketplace clearance remain outside the verified milestone. Remote catalog snapshots require rebuilding. See the architecture and integration documentation for supported capabilities.
