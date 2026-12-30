# Changelog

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
