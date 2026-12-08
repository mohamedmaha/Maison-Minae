# Changelog

## 1.1.0 — 8 December 2026 · engineering, QA and hardening (unreleased, branch `fix/engineering-hardening`)

### Fixed
- **Booking request — elapsed times (BUG-001):** times already past in Rabat can no longer be requested; the date and time lists follow the Africa/Casablanca clock (time-zone database, Ramadan offset included), refresh when the page is revisited, every minute on the date step and at midnight, and the review re-checks everything before copy, Instagram or send.
- **Booking request — phone (BUG-003):** letters and malformed numbers are refused with a specific message; Moroccan national, `+212`/`00212` and international (E.164) numbers accepted.
- **Copy and Instagram (BUG-004):** two separate actions; clipboard fallback; distinct success and failure states; failure message usable on phones.
- **Optional endpoint (BUG-007):** one request at a time, no resubmission after success, 15 s timeout, `Idempotency-Key`, explicit "new request", payload marked as an appointment request.
- **Hours (BUG-006):** one configuration (`site.hours`, `site.bookingRules`) generates every displayed hour, the time list and the JSON-LD; the hint no longer says 19h30 when the last time is 19h00.
- **Local server (BUG-002, BUG-005, BUG-008):** no crash on malformed URLs (400); 403 outside the root (symbolic links included); 405 for other methods; HEAD; query kept on redirects; no protocol-relative redirect; correct font MIME types and `nosniff`; clear port-conflict messages for PowerShell, Command Prompt and Bash; invalid `PORT` refused; listens on 127.0.0.1 by default.
- **Accessibility:** language button name contains its visible label; contrast of step and drawer numbers; 24 px touch targets; duplicate heading on the diagnosis page; heading order on the brands page; announcement and mobile booking bar inside landmarks; Enter on a choice continues.
- **Without JavaScript:** filters and menu button hidden, dropdowns open on hover/focus.
- **Performance:** removed a layout-forcing reveal fallback and a startup layout read; mega-menu photos load when the menu opens; the booking page no longer initialises the Rabat clock (Intl time-zone data) during page load, and the formatter is created once per zone.

### Added
- Content-Security-Policy (hash-based, no `unsafe-inline`) and security headers in `_headers` (Netlify, Cloudflare Pages) and a generated `vercel.json` (Vercel redirects and headers); applied by the local server too.
- Root `vercel.json` for Vercel Git deployments (build command, `dist/`, generated headers and redirects), regenerated with `node build.mjs --write-vercel-json` and checked by the build on Vercel.
- Local server compresses text responses (Brotli, gzip) like the static hosts, with `Vary: Accept-Encoding`.
- Build-time validation of `SITE_URL`, `INDEXABLE`, `BOOKING_ENDPOINT`, `OUT_DIR` (`src/content/env.js`); `.env.example`.
- Tests: `npm test` (unit, HTTP server, build configurations A/B/C, localisation, security, reproducibility), extended `npm run e2e` (27 viewports, axe-core WCAG 2.2 AA, keyboard, fake-clock booking, clipboard, mocked endpoint, no-JS, HTTP), `npm run lint`, `npm run a11y`, `npm run lighthouse` (`--runs=N` keeps the median run), `npm run qa`; GitHub Actions QA workflow (read-only, no deployment).
- Docs: ENGINEERING_AUDIT, BUG_REPORT, PERFORMANCE_REPORT, PRODUCTION_READINESS; TEST_RESULTS updated.

### Changed
- `npm run e2e` and `npm run shots` start their own server on a free port (no need to run `npm run serve`; `BASE_URL` / `--base` still target a running one).
- Dev dependency: `axe-core` (tests only; the site still has no runtime dependency).

## 1.0.0 — 8 December 2026 · Maison Minaé
- Transformation of the MIEL Paris-inspired prototype into the Maison Minaé site (commit `15c7d74`).
