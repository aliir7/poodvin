# SEO, accessibility and performance — v0.6.0

## Build-time SEO configuration

- `POODVIN_SITE_URL`: the actual public HTTPS origin (no path, query, credentials or hash).
- `POODVIN_ALLOW_INDEXING=1`: explicitly enables indexing for public catalog and information pages. Without it, every page defaults to noindex; without a configured origin, absolute canonical/social URLs are omitted. No placeholder hostname is shipped.
- Rebuild after changing these variables or the catalog. Node uses slashless canonical routes; Static Export uses directory-index URLs with trailing slashes.
- The root Persian duplicate canonicalizes to the Persian locale home. Each public locale route has reciprocal fa/en/x-default alternates. Search, cart, checkout, account, login, orders, wishlist and payment-result are noindex and excluded from the sitemap. Filter/sort query URLs canonicalize to their base listing. The sitemap lists published catalog routes independently of client pagination.
- Robots permits retrieval so crawlers can see noindex. This is not a security or authentication mechanism.
- Product and breadcrumb JSON-LD uses visible catalog data, with script-safe serialization. No offers, invented ratings, shipping terms or actual purchase claims are emitted: demo prices are fictional and connected catalog price/stock are build-time snapshots. Product rich-result eligibility requires further, accurate merchant data and external validation.

For SEO regression tests against an indexable build, pass the same variables to the test process and the build. Use a reserved test origin, not a customer's domain. Example on a POSIX shell:

```sh
export POODVIN_SITE_URL=https://poodvin.example
export POODVIN_ALLOW_INDEXING=1
npm run build
npm run test:e2e
npm run build:static
# Serve out/ with a directory-index static HTTP server, e.g. port 3120.
POODVIN_STATIC=1 TEST_BASE_URL=http://127.0.0.1:3120 npm run test:e2e
```

## Accessibility and performance

- Unfiltered category/shop content is included in initial HTML even without JS; query-aware filtering remains a client-side boundary. More initial HTML is an intentional trade-off for crawlable catalog links.
- Responsive WebP hero uses a 640-pixel derivative and original 1250-pixel asset with correct srcset, sizes and high priority. Below-fold category/product images load lazily. Existing fonts are self-hosted with swap; no new font or optimizer service.
- Store session startup loads the existing storage validator only for saved demo state and the remote gateway only when configured. Demo persistence validation, backend ownership, error handling and gateway retry semantics remain unchanged.
- Reduced speculative prefetch of product/category links, preserving their navigability. Hero text remains visible during its short movement.
- Focusable main landmark, mobile Escape focus return, accessible language links, heading hierarchy, breadcrumb navigation and linked OTP validation errors.

## Local measurement

Compared v0.5.0 and v0.6.0 on static home pages using Chromium, 390×844 viewport, DPR 1, empty browser context, cache disabled, 100 ms emulated latency, 200 kB/s download, 4× CPU slowdown. Single lab navigation per language; not field CWV or Lighthouse scores.

| Metric | v0.5.0 | v0.6.0 |
|---|---:|---:|
| Persian LCP sample | 2,760 ms | 1,704 ms |
| English LCP sample | 2,724 ms | 1,536 ms |
| Persian estimated CLS (observed shifts) | 0.0015 | 0.0015 |
| English estimated CLS (observed shifts) | 0.0008 | 0.0008 |
| JS resource encodedBodySize (local uncompressed delivery) | 621,122 B | 508,462 B |
| Initial referenced JS, gzip build estimate | 222,023 B | 189,382 B |
| Image resource encodedBodySize | 230,712 B | 166,236 B |
| Mobile hero asset | 89,806 B | 25,330 B |

These measurements indicate the direction of change under the tested setup, not guaranteed metrics on real devices or networks. INP, production field data, Lighthouse scores, external rich-results validation, Search Console/indexation and complete WCAG conformance are not established. The product requires a live-domain audit after deployment.
