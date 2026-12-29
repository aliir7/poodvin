# Gaming theme — v0.5.0

- Preserve the approved Blue + Lime direction and existing artwork. The dark navy surface is dominant; lime accents indicate selected states and important calls to action.
- Directional, beveled geometry, blue gradients and asymmetric section cuts distinguish the Gaming theme; avoid generic card-only composition.
- Theme tokens live in `src/themes/gaming/tokens.css`; the storefront presentation is in `src/themes/gaming/storefront.css`. Global styles load typography and foundations. Commerce contracts and adapters are unchanged.
- Responsive layout uses logical properties, RTL/LTR typography, a compact five-link mobile navigation and horizontal product cards at narrow widths.
- CSS motion is limited to short entrance and interactive transitions and respects reduced-motion preferences. No additional animation library is required.
- Forms and shopping flows share visible labels, focus states and status feedback; OTP remains simulated. Actual backend authentication and payment verification are not added by this phase.
- The provisional brand mark and existing prototype art remain pending final identity refinement and commercial asset review.

Verify both deployment profiles with the commerce E2E suite and the bilingual responsive layout suite. Final user visual approval and commercial release review remain separate gates.
