# Commerce integration boundary — v0.2.0

## Current implementation

The Gaming storefront runs using the local Demo Adapter only. The public catalog is the source of static product/category routes. Catalog queries use normalized Persian and English search, common filters, sorting and a bounded page size. The demo provider uses the same in-memory query implementation.

- `src/commerce/contracts.ts` defines catalog entities, pagination, cart quotes, checkout inputs/outcomes, customer details, reviews, normalized operation errors and a session interface.
- `src/commerce/adapters/demo.ts` supplies the catalog and its supported capabilities.
- `src/commerce/adapters/demo-session.ts` owns the simulated session, variant quantities, wishlist, OTP challenge and checkout. `demo-pricing.ts` contains the sample shipping and coupon rules.
- `src/commerce/store-provider.tsx` connects the demo engine to React and persists validated snapshots in the user's browser. Pages do not calculate payment results or create codes. It is the demo-specific provider. A remote provider must support async loading, failure, retries and synchronization before switching away from Demo.
- Product reviews have a typed contract and capability flag. The demo does not offer reviews.

All sample monetary values are integer toman (IRT). The demo does not reserve or decrement global stock, store personal checkout details or authenticate real users.

## Provider integration specification

These are proposed requirements for the real adapters, not existing remote routes or promises of provider support.

| Domain | Input | Normalized output |
| --- | --- | --- |
| Catalog | search, category, product kind, sort, page, page size | `Page<Product>`, categories, product details |
| Cart | product and variant identifier, requested quantity | updated server-authoritative cart snapshot, availability error if rejected |
| Quote | coupon and relevant checkout context | subtotal, shipping, discount, currency, final total, coupon status |
| Checkout | validated customer information and required address | backend-issued payment redirect and opaque reference, normalized failure |
| Account | provider-supported session and identity operations | session-scoped customer and order access |
| Orders | authenticated customer or backend-issued guest access | order status, line snapshots and verified digital entitlements when supported |
| Wishlist / reviews | provider-supported operations | optional capability-gated data |

The final adapter must map provider identifiers, money units and variations explicitly, validate remote responses at runtime and normalize transport/application errors. A provider with missing optional features must return an unsupported capability. Real order retrieval may require a separate paginated operation rather than the demo's compact browser snapshot.

Never reuse the demo engine to handle real payment or OTP. A real checkout reference is not proof of payment. The backend must recalculate prices, enforce inventory, validate the customer/session, initiate payment, verify the result, prevent duplicate charges/orders and issue digital delivery only when authorized. Client storage and a successful browser redirect have no payment authority.

### Deployment profiles

| Operation | Node / Docker | Static Export |
| --- | --- | --- |
| Demo catalog and simulation | supported | supported |
| Catalog connected to an external provider | planned server adapter | planned build-time public catalog or browser-safe public API |
| Real checkout and session operations | planned secure server integration | remote backend or browser-safe commerce gateway required |
| Secrets | server-side configuration only | never bundled in exported files |
| New product/category routes | depends on eventual route/cache strategy | rebuild required for generated paths |

### Information required before validating real adapters

- WooCommerce integration: a test shop, provider-supported public catalog and secure checkout/session approach, supported products and variations, currency/unit, shipping, coupon and payment behavior, and permission to exercise test orders.
- Custom REST: the actual API specification or a sample service, authentication/session strategy, response schemas, pagination/known errors, inventory and checkout lifecycle, and optional capability list.
- Both: a test environment and documented boundary for verified digital delivery. The actual SMS and payment services are outside the approved demo scope.

No production credentials should be committed or stored in browser code. Use separate test credentials in the secure backend when an integration is approved.
