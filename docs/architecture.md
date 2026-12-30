# Poodvin v0.7.0 — Gaming commerce foundation

- Product: multi-purpose Persian-first headless storefront. Gaming first, Electronics and Fashion planned.
- Design: approved Blue + Lime palette, expressive gradients and geometry; Dastkhat and Space Grotesk. Design tokens in src/themes/gaming/tokens.css. Theme components still share the demo implementation and will be separated as other themes are developed.
- ADR 001: CommerceAdapter exposes catalog queries, pagination and capabilities. CommerceSessionAdapter defines session operations and normalized results. The demo implementation owns checkout/OTP simulation and the demo provider persists its browser snapshots. WooCommerce v3 and REST v1 catalog adapters are selectable at build time with runtime Zod validation and normalized errors. The external session gateway is opt-in and shared across WooCommerce and REST. A separate asynchronous adapter handles authoritative snapshots, quotes, checkout redirects and verified payment-status reads. No production merchant gateway is bundled.
- ADR 002: Node/Docker and Static Export; known paths are prerendered in both profiles. Private API credentials remain in the server/build environment. Both profiles use a build-time snapshot; live pricing and availability are deferred.
- ADR 003: external administration only.
- ADR 004: planned per-project commercial license; marketplace rules and final terms pending.
- ADR 005: real payments must be initiated and verified by backend. This demo simulates success/failure and generates fake digital codes.
- ADR 006: independent theme tokens; reusable component styling to be expanded.
- ADR 007: feature modules now separate products/catalog, cart, checkout, account, orders and wishlist. Layout and shared UI are separate. Route files compose features; components consume the provider instead of the demo pricing/session engine.
- Pending: real merchant gateway implementation/validation, real inventory/provider compatibility, reviews where supported, commercial asset review, logo vector refinement and other themes.

See [Commerce integration boundary](integrations/commerce-contract.md) for the current interface and requirements for the next integration phase.

- Security baseline: shared endpoint and response validation, server-only catalog credentials, validated payment redirects and session data, Node response headers and equivalent exported static-host configuration. See [security audit](quality/security-audit.md).
- SEO: localized canonical metadata, sitemap, robots, and structured data are implemented; production indexing is opt-in. See [SEO and performance](quality/seo-performance.md).
