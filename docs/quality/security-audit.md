# Architecture and security audit — v0.7.0

## Scope and outcomes

This is a repository-level hardening pass for the Gaming storefront, not a penetration test or approval for live payments. The existing provider architecture, static snapshot strategy, design and simulated OTP/payment flows remain unchanged.

| Area | Implemented control |
| --- | --- |
| Credential isolation | Catalog HTTP stays server/build-side; normalized relative API paths remain within the configured origin/base; redirects rejected. Architecture tests check literal import paths and built artifacts are scanned using fake fixture credentials. |
| Untrusted upstream data | Zod contracts, JSON media-type and byte limits (catalog 16 MiB, browser session 2 MiB), pagination bounds, Woo variation count limit, plain text descriptions and safe URLs. |
| Checkout and payment | Bounded outgoing input schemas, safe-integer amounts, exact payment-origin allowlist, duplicate return-reference rejection and stale session-result guards. |
| Demo data | Bounded and validated local storage snapshots; fake order/code formats; no real authentication, payment or digital entitlement implied. |
| Deployment | Shared production response headers for Node and exported static-host configuration; non-root Docker runtime; no telemetry; build caches excluded from the delivered static directory. |
| Dependencies | Full npm audit found zero known advisories on 2026-12-30. No dependencies added in this phase. |

Application reader limits do not guarantee that the framework, proxy or network transport will avoid buffering before parsing. The import-graph check is a conservative literal-import guard, not a whole-program security proof. Artifact scans use intentionally fake test credentials and do not establish that arbitrary production secrets can never leak.

## Deployment policy

Node production serves Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy and Permissions-Policy. Static Export writes equivalent policy into `out/_headers`. Hosts that do not interpret this file must explicitly configure equivalent **HTTP response headers**; uploading the file alone is insufficient. Serve only `out/` on static hosts.

The current CSP permits inline scripts/styles to preserve prerendered Next.js hydration; it is not a strict nonce-based CSP or complete defense against XSS. No arbitrary external script sources or unsafe-eval are permitted. Browser connections are limited to the storefront and, in connected mode, the configured public session origin. HTTPS images and data images are allowed. The default frame policy denies embedding; explicitly review trusted marketplace preview origins before changing it. Referrers are disabled. Configure TLS and HSTS at the actual production HTTPS edge after deployment review.

Never expose private API keys as NEXT_PUBLIC values or deploy source files, .env files, build caches or fixture servers. Keep runtime/build provider settings consistent. Docker runtime was not executed in this environment; verify the image and actual hosting configuration before release.

## Validation

- TypeScript and Vitest, including architecture and security regression coverage.
- Production Node and Static Export browser suites, including actual response headers, hydration and unknown route rejection.
- Local REST and WooCommerce-shaped fixture integration with a simulated external session gateway. Tests cover live authoritative quotes, retries, verified reference matching, rejected forged references, and denied direct browser access to the catalog origin.
- Built artifact credential scans using fake fixture values; synthetic untrusted HTML/JSON-LD content checked in the REST integration.

Run:
```sh
npm ci
npm run typecheck
npm test
npm audit
npx playwright install chromium
npm run build
npm run test:e2e
npm run build:static
```

Serve the static output in another terminal for HTTP header tests:
```sh
python3 tests/fixtures/serve-static.py 3102
```

```sh
POODVIN_STATIC=1 TEST_SECURITY_HEADERS=1 TEST_BASE_URL=http://127.0.0.1:3102 npm run test:e2e
```

See the [catalog](../integrations/commerce-contract.md) and [session gateway](../integrations/session-gateway.md) fixture instructions for connected paths. These are local simulations, not live merchant service validation.

## Release boundaries

The external backend must implement real authentication/session security, CSRF and CORS, throttling, inventory and quote ownership, idempotency, payment-provider verification, order authorization and fulfillment, logging, secret rotation, and operational incident response. Review actual provider compatibility and deployment headers with test merchant credentials before enabling real checkout. No real OTP provider, live financial payment, full security penetration test, or commercial asset/license clearance was verified in this phase.

References:
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
- [Cloudflare Pages response headers](https://developers.cloudflare.com/pages/configuration/headers/)
- [npm security audit](https://docs.npmjs.com/getting-started/running-a-security-audit/)
