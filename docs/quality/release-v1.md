# v1.0.0 Gaming demo — release verification

Date: 2026-12-30. This is the local acceptance milestone for Poodvin Gaming, not a commercial publication.

## Fresh-install verification

An isolated directory was extracted from the candidate Git tree, without node_modules, .next, out or private environment files. Node 24.24.0 and npm 11.21.3 were used. Dependencies were installed from the existing lockfile with npm ci --prefer-offline (the npm cache was available). The final documentation-only changes followed this run. No dependency versions changed relative to v0.9.0. Chromium already available in the test environment was used for browser validation.

| Check | Result |
| --- | --- |
| Clean npm ci | Passed (81 packages installed on the test platform) |
| npm ls --depth=0 | Passed |
| npm audit | 0 known advisories reported at scan time |
| TypeScript | Passed |
| Vitest | 45/45 |
| Node production build | Passed |
| Node Playwright, default Demo/noindex | 16/16 |
| Static Export build | Passed |
| Static Playwright, local header-aware host, default Demo/noindex | 16/16 |
| Synthetic credential artifact scan | Node 998 files; Static 320 files; passed |

Static output: 320 files, 4,231,417 bytes of file contents (not network transfer size). The build uses no real provider credentials. The separate indexable SEO tests, connected REST catalog and WooCommerce-shaped gateway fixture were exercised in v0.9.0; the v1.0.0 build repeats the default Demo checks. The code is unchanged from the audited v0.9.0 apart from package version metadata.

## Acceptance

- [x] Locked installation and both build profiles verified in a clean source directory.
- [x] Automated demo, responsive, keyboard, security and SEO regressions passed.
- [x] Manual Persian test instructions supplied.
- [ ] User acceptance on local desktop and physical mobile devices.
- [ ] Docker runtime and actual hosting verification.
- [ ] Actual merchant integration, OTP, real payment verification and fulfillment.
- [ ] Final branding, asset redistribution rights and marketplace rules.
- [ ] Electronics and Fashion demo development.

No deployment, main merge, GitHub Release or commercial sale is part of this acceptance milestone. Review the [local QA guide](local-qa.fa.md) before approving the next step.
