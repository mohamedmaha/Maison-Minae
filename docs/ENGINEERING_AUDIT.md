# Maison Minaé — engineering audit

Audit, debugging and hardening pass of 8 December 2026. Base: `main` = `15c7d74` ("Transform the site into Maison Minaé"). Work branch: `fix/engineering-hardening` (not committed, not pushed, not deployed).

## 1. Scope and method

1. **Discovery and baseline** — clean install (`npm ci`), build, static checks, the existing browser suite (31/31) and Lighthouse on three pages, all recorded before any change.
2. **Reported bugs** — each of BUG-001 … BUG-008 reproduced (fake clock in the browser, raw HTTP requests, typed input) or proven from the code, then fixed and covered by a regression test that fails on the original behaviour.
3. **Independent audit** — every page, both languages; navigation, services menu, language switch, drawer, gallery and lightbox, price filter, booking journey, reveals, no-JavaScript behaviour; HTTP behaviour; build configurations; repository hygiene. 19 additional findings (NEW-01 … NEW-19, see [BUG_REPORT.md](BUG_REPORT.md)).
4. **Verification** — unit/integration tests (`node:test`), static checks, axe-core (WCAG 2.2 A/AA) on every page and interactive state, responsive sweep on 27 viewports, keyboard checks, Lighthouse before/after.

Tools: Node 26 locally (CI: Node 22), headless Microsoft Edge driven by the project's own DevTools-protocol driver (`scripts/lib/cdp.mjs`), axe-core 4.14 (dev dependency), Lighthouse 12 via `npx` (not installed). Playwright was allowed but not needed: the existing driver covers fake clocks (`addScriptToEvaluateOnNewDocument`), device time zones, request interception (`Fetch`), blocked external requests and screenshots without adding a dependency.

## 2. Architecture (unchanged)

Zero-runtime-dependency static site generator: `build.mjs` renders template-literal pages (`src/templates/`) from content modules (`src/content/`) into `dist/` for French (default) and English. Vanilla CSS and one deferred script; self-hosted WebP images and WOFF2 fonts. The visual identity, page structure and content were preserved; no framework was introduced.

Added in this pass:

| Module | Role |
| --- | --- |
| `src/content/env.js` | Validates `SITE_URL`, `INDEXABLE`, `BOOKING_ENDPOINT`, `OUT_DIR` once; the build stops with a clear message on invalid values |
| `src/assets/js/booking-rules.js` | Pure appointment-request rules (time zone, slots, dates, phone), loaded by the browser as a classic script and imported by the build and the tests: one implementation everywhere |
| `serve.mjs` (rewritten) | Importable hardened static server (`createStaticServer`, `parsePort`, `isInside`), CLI only when run directly |
| Deployment headers | `build.mjs` writes `_headers` (Netlify, Cloudflare Pages) and `vercel.json` (Vercel) with the same CSP and security headers |
| Tests | `tests/*.test.mjs` (node:test), `scripts/e2e.mjs` (9 sections), `scripts/lint.mjs`, `scripts/lighthouse.mjs`, `.github/workflows/qa.yml` |

## 3. Findings by area

### Booking request (the most important flow)

The form prepares an **appointment request**; it never claims a confirmed appointment (disclaimer on the review step, the success message of the optional endpoint, the endpoint payload `kind: "appointment-request"`). Defects fixed: elapsed times accepted (BUG-001), time zone handling (device date vs Rabat date, Ramadan offset), letters in phone numbers (BUG-003), copy and Instagram fused with unseen failures (BUG-004), three sources of truth for hours (BUG-006), duplicate submissions (BUG-007), stale review not re-checked, Enter on a choice doing nothing (NEW-11).

### Local server and HTTP

Crash on malformed URLs, permissive methods, lost query string on redirect, all-interfaces bind, unhandled port conflicts, wrong font MIME type, open redirect through `/.//dir` (BUG-002, BUG-005, BUG-008, NEW-01, NEW-15). Static hosts do not run `serve.mjs`; their behaviour is configured by the generated `_headers`, `_redirects` and `vercel.json`.

### Security and privacy

- **CSP** without `unsafe-inline`: the only inline script (`document.documentElement.classList.add('js')`) is allowed by its SHA-256 hash, which the build computes from the same constant the template prints; page data is JSON in `<script type="application/json">` escaped against `</script>` breakout. No inline event handlers or style attributes (tested on every page). `connect-src` gains the endpoint's origin only when one is configured.
- Other headers: `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment, USB off), `X-Frame-Options: DENY` + `frame-ancestors 'none'`, `Cross-Origin-Opener-Policy: same-origin`, HSTS (one year, no `preload`, no `includeSubDomains` — a decision for the owner once the domain is known).
- No third-party requests at all (fonts and images are self-hosted); the browser tests block every `https://` request and fail if one is attempted.
- No secrets in the repository (tested by pattern scan); `.env*` ignored; `.env.example` documents every variable; the endpoint URL refuses embedded credentials and `http:`.
- Personal data: the form sends nothing unless an endpoint is configured; copy/Instagram/phone keep the visitor in control. The privacy page must be reviewed by the owner before an endpoint is enabled.

### Accessibility (WCAG 2.2 AA)

axe-core reports **0 violations** on 28 pages × 2 widths and on 9 interactive states (menu, language menu, lightbox, drawer, booking steps with errors, review), and **0 best-practice notes** after the fixes. Fixed: label-in-name (NEW-04), contrast (NEW-05), target size (NEW-06), duplicate heading and landmark names (NEW-07), heading order (NEW-08), content outside landmarks (NEW-09). Keyboard: skip link, visible focus, menu by keyboard with Escape returning focus, focus contained in the drawer with the page behind made `inert`, radio choices with arrows + Enter, errors linked with `aria-describedby` and announced, focus moved to the first invalid field. Not automated: screen-reader passes (NVDA/VoiceOver) — see PRODUCTION_READINESS.md.

### Performance

See [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md). Three main-thread problems were found and fixed: a layout-forcing "safety net" in the reveal code (700 ms task), a startup `scrollY` read forcing a full layout before the first paint (~200 ms throttled), and, on the booking page, the first `Intl.DateTimeFormat` with a time zone created during page load to set date bounds the visitor cannot see yet (~490 ms of script on a 4× throttled CPU; NEW-18). Mega-menu photos are now loaded on demand. The local server now compresses text responses (Brotli/gzip) like the static hosts do, so local measurements reflect what visitors download (NEW-19).

### Responsive

27 viewports — the 14 sizes of the brief (320×568 … 2560×1440), the 9 edges of the stylesheet's breakpoints (359/360, 479/480, 767/768, 899/900, 1023/1024, 1179/1180) and 4 phones in landscape — on all 28 pages (key pages for edges and landscape): no horizontal scroll, header fits, every image loads, exactly one `h1`, no console error or CSP violation.

### Without JavaScript

All content visible (reveals only hide content once the `js` class is set), footer navigation covers every page, dropdowns open on hover/focus, filters and the menu button hidden, booking form replaced by a message with the phone number (NEW-10).

### SEO and deployment

Private by default: `noindex, nofollow` meta on every page, `X-Robots-Tag` header, `robots.txt` `Disallow: /`, no sitemap, no canonical URLs (none can be correct without the real domain). Production-equivalent build (`SITE_URL=https://www.example.com INDEXABLE=true`, isolated folder) verified: canonical, `og:url`, `hreflang` fr/en/x-default on every page, sitemap with alternates, JSON-LD matching the configured hours. Indexing remains off until the owner authorises it.

| Host | Redirects (old addresses) | Headers / CSP | 404 |
| --- | --- | --- | --- |
| Netlify | `_redirects` (301) | `_headers` | `404.html` (English 404 under `/en/` needs a `_redirects` rule `/en/* /en/404.html 404` if wanted) |
| Cloudflare Pages | `_redirects` (301) | `_headers` | nearest `404.html` (French at root, English under `/en/`) |
| Vercel | `vercel.json` (`permanent`) | `vercel.json` | `404.html` at the root (French) |

Vercel reads `vercel.json` from the folder it builds. With the Git integration that is the repository root, so a root `vercel.json` (build command, `dist` as output, the generated redirects and headers) is committed; `node build.mjs --write-vercel-json` regenerates it, a build test checks it equals the generated configuration, and a build running on Vercel stops if it does not match (e.g. `BOOKING_ENDPOINT` set in Vercel without regenerating the file), so deployed headers cannot drift. The generated `dist/vercel.json` still applies when `dist/` itself is uploaded. Before this file existed, every build of the repository's Vercel project failed (it looked for an output folder named `public`).
| Generic (nginx, Apache, S3) | HTML redirect pages generated at every old address | must be copied from `_headers` into the server config | configure `404.html` |

## 4. Residual risks

1. Real-device clipboard behaviour (iOS Safari, Android Chrome) — verified only in headless Chromium with stubs.
2. Lighthouse numbers are lab measurements on this machine with simulated throttling; field data will differ. Mobile performance is below the 95 target on the home page (median 94) and the booking page (median 91, runs 85–96); LCP and CLS targets are met everywhere (PERFORMANCE_REPORT.md).
3. The endpoint path is tested against a mock; a real provider must accept JSON with an `Idempotency-Key` header and answer CORS for the site's origin.
4. Business data still missing (owner photos, logo, prices, durations, WhatsApp, legal mentions) — unchanged from MISSING_BUSINESS_INFORMATION.md.
5. Time-zone correctness depends on the browser's time-zone database being current (Morocco has changed its rules several times).
