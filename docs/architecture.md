# Poodvin v0.1.0 — Gaming demo

- Product: multi-purpose Persian-first headless storefront. Gaming first, Electronics and Fashion planned.
- Design: approved Blue + Lime palette, expressive gradients and geometry; Dastkhat and Space Grotesk. Design tokens in src/themes/gaming/tokens.css. Theme components still share the demo implementation and will be separated as other themes are developed.
- ADR 001: CommerceAdapter exposes catalog and capabilities; Demo Adapter implemented; general cart/checkout/account contracts and other adapter implementations will be expanded before real integration. Browser-only demo state lives in StoreProvider; no real authentication, payment or orders.
- ADR 002: Node/Docker and Static Export; known paths are prerendered in both profiles. No private credentials. Hybrid live pricing and availability deferred to real API stage.
- ADR 003: external administration only.
- ADR 004: planned per-project commercial license; marketplace rules and final terms pending.
- ADR 005: real payments must be initiated and verified by backend. This demo simulates success/failure and generates fake digital codes.
- ADR 006: independent theme tokens; reusable component styling to be expanded.
- ADR 007: feature-based architecture is the target; early demo consolidates several UI features in components to keep scope small.
- Pending: fully typed production adapters, reviews, deeper filter/pagination, live inventory, SEO sitemap/structured data, real auth/provider compatibility, commercial asset review, logo vector refinement, other themes.
