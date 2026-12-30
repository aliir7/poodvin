# Gaming storefront UI/UX refinement — v0.9.0

## Changes

- At mobile widths the catalog always exposes search; type, platform and sorting use a disclosure with an active-filter count. Desktop retains the full filter panel. URL state and selection are preserved on reload and across breakpoints.
- At a 390px CSS viewport, the first card in the Persian shop screenshot moved from y=588px to y=318px (270px earlier). Compact mobile controls free space for browsing. Search placeholder text is shortened for narrow screens.
- Product detail uses a more compact mobile image ratio and a full available-width purchase action. Remote catalog images use containment without the demo-only decorative masks.
- Header and bottom navigation retain visible cart counts and accessible names. Bottom links use their native visible text and count in the accessible name; counts over 99 have a bounded badge and full count for assistive technology. Shop, account and checkout navigation reflect the corresponding area.
- OTP returns focus to the current field following errors and step changes. Checkout error messages have explicit input associations.
- Empty home and related-product sections are omitted. No new dependencies, brand colors or typography were introduced. Existing CSS transitions respect reduced-motion preferences.

## Verification method

The browser audit rendered the Persian and English home, shop, product, login, cart and checkout screen at 390px and 1440px, plus home and shop at 320px and 768px. The automated responsive suite also checks 1024px; it checks document width and main content visibility. The browser audit uses axe-core checks tagged WCAG 2 A/AA and WCAG 2.1 A/AA. Automated checks cover only part of accessibility and do not establish full WCAG compliance or replace physical-device testing.

The catalog and session integration smoke tests use synthetic local services; no real merchant credentials, payment provider, OTP or physical-device final visual review were involved. The provisional logo/asset licensing review and release approval remain separate.

## Results (2026-12-30)

- TypeScript: pass; Vitest: 45/45.
- Production Node and Static Export: both builds passed; Playwright: 16/16 in each profile, including three new polish checks.
- Rendered audit: 32 views, no document horizontal overflow or broken images; axe-core reported zero violations in the 24 scanned views after remediation (initial audit had 20 affected views for visible label/name mismatch).
- Connected REST read-only Node fixture and WooCommerce-shaped Static Export session fixture both passed in the refinement phase. The final change to the cart link's native accessible name and search placeholder was rechecked with both full demo browser suites.
