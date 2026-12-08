# Maison Minaé — bug report

Engineering and QA pass of 8 December 2026 on branch `fix/engineering-hardening` (base: `main` = `15c7d74`).
Statuses: **Confirmed** (reproduced or proven from the code) → **Fixed** (corrected and covered by a regression test), **Already resolved**, **Not reproducible**, **Requires manual verification**, **Blocked by external dependency**.

Severity: **High** = wrong information given to a visitor, crash, or security exposure; **Medium** = broken feature with a workaround, accessibility failure (WCAG A/AA); **Low** = robustness, polish, best practice.

## Reported bugs (BUG-001 … BUG-008)

### BUG-001 — Elapsed times could be requested for today · High · Fixed

- **Reproduction (before):** browser with a fake clock set to 17:20 UTC on 10 June 2026 (18:20 in Rabat); choose today and 10:00 → the request moved on to the review step.
- **Cause:** `main.js` only compared dates (`date >= today`); there was no check of the time of day. "Today" was computed once at page load, so a page left open past midnight kept yesterday as the minimum date.
- **Correction:** shared rules module `src/assets/js/booking-rules.js` (used by the browser, the build and the tests). Wall-clock time is resolved in `Africa/Casablanca` for each instant through the time-zone database (`Intl`), never with a fixed offset (Morocco alternates UTC+1 / UTC+0). Elapsed times are disabled in the list, a stale selection is cleared with an explicit "this time has passed" message, today is refused once no time is left, and the bounds are refreshed when the page becomes visible again, every minute on the date step, and before copy / Instagram / send (the review re-checks everything).
- **Regression tests:** `tests/booking-rules.test.mjs` (yesterday, today past and future, the reported 18:20 case, current minute, after the last slot, before opening, tomorrow, 90-day window, invalid dates, closed weekdays, lead time, month/year boundaries, Casablanca midnight, Ramadan offset change, 300 instants compared with `Intl`); `scripts/e2e.mjs` section `booking` (13 browser checks with a fake clock and a device time zone of UTC+14).

### BUG-002 — Malformed URLs crashed the local server; traversal handling was weak · High · Fixed

- **Reproduction (before):** `GET /%E0%A4%A` → `URIError` in an async handler → the server process exited.
- **Also found:** `POST`/`PUT`/`DELETE` were answered like `GET`; the `/dir` → `/dir/` redirect dropped the query string (breaking `/reservation?service=…` deep links); containment used `startsWith(root)` (prefix-sensitive; not exploitable thanks to `normalize`, but fragile); symbolic links were not checked; no `HEAD` handling; `/.//en` produced `Location: //en/` (protocol-relative redirect to another host — see NEW-01).
- **Correction:** `serve.mjs` rewritten as an importable module: origin-form targets only; backslashes checked on the raw target (the URL parser silently turns them into `/`); `400` for malformed percent-encoding, invalid UTF-8 and NUL; containment with `path.relative` on the real path (symbolic links and junctions included) → `403`; `405` + `Allow: GET, HEAD` for other methods; `HEAD` with `Content-Length` and no body; redirect keeps the query and collapses leading slashes; localised 404; sanitised `500` logging.
- **Regression tests:** `tests/server.test.mjs` (57 tests on an isolated fixture, compression included: 12 hostile request lines over a raw socket, dot segments, junction outside the root, file symlink (skipped on Windows without the right), HEAD, 405, query-preserving redirect, burst of bad requests then a normal request).

### BUG-003 — Letters were accepted in the phone number · Medium · Fixed

- **Reproduction (before):** `06 12 34 5a 78` passed (the check only counted digits after stripping everything else).
- **Correction:** `checkPhone()` in the shared rules: allowed characters are digits, spaces, `.`, `-`, `(`, `)` and a leading `+`; Moroccan national numbers `05/06/07/08` + 8 digits; `+212` / `00212` (with or without the trunk `0`); other international numbers 8–15 digits (E.164); specific messages (characters, `+` position, too short, too long, format). The normalised number (`+2126…`) is sent with endpoint requests.
- **Regression tests:** 39 unit cases (15 accepted, 24 refused, including full-width digits and repeated separators); e2e: 5 cases typed in the form + `aria-invalid` / `aria-describedby` / focus.

### BUG-004 — Copy and Instagram were one action with unreliable feedback · Medium · Fixed

- **Evidence (before, code):** a single "copy and message" link both started an asynchronous clipboard write and opened Instagram in a new tab; on failure the fallback selected the text in the tab the visitor had just left, so the failure message was not seen; success and failure were only distinguished by text; the clipboard path ignored non-secure contexts.
- **Correction:** two separate actions — **Copy the request** (Clipboard API in secure contexts → legacy `execCommand('copy')` → text left selected with instructions for keyboard *and* phone) and **Open Instagram** (a plain link, blocked only if the request has become invalid). Status states `copied` / `copy-failed` are styled differently (colour + border, not colour alone) and announced (`role="status"`).
- **Regression tests:** e2e section `clipboard` (7 checks: API success with exact text, API refused + legacy success, both fail, API absent and legacy throwing, Instagram link attributes and independence, Instagram blocked when invalid, no tab or request towards Instagram). **Requires manual verification** on real iOS Safari and Android Chrome (clipboard permissions differ from headless Chromium).

### BUG-005 — Port conflicts and invalid ports were not handled · Medium · Fixed

- **Reproduction (before):** a second `npm run serve` crashed with an `EADDRINUSE` stack trace; `PORT=abc` silently fell back to 4321; the server listened on every network interface.
- **Correction:** `parsePort()` (1–65535, exit code 2 with a message otherwise); `EADDRINUSE` prints the exact command for PowerShell (`$env:PORT=4322; npm run serve`), Command Prompt (`set PORT=4322&& npm run serve`) and Bash (`PORT=4322 npm run serve`) plus how to find the process (`netstat` / `lsof`), exit code 1, no stack; `EACCES` / `EADDRNOTAVAIL` messages; `HOST` defaults to `127.0.0.1`; graceful shutdown on SIGINT/SIGTERM. Test scripts start their own server on a free port, so they never collide with a running one.
- **Regression tests:** `tests/server.test.mjs` "command line" (invalid ports ×5, occupied port with the three syntaxes and no stack trace, missing build, default bind on 127.0.0.1, SIGTERM on POSIX).

### BUG-006 — Opening hours and booking times had several sources · Medium · Fixed

- **Evidence (before, code):** the time list was hard-coded in the template (09:30–19:00), the hours were written out in seven places in each dictionary, and the hint said "Entre 9h30 et 19h30" while the last selectable time was 19:00.
- **Correction:** `site.hours` (zone, days, opens, closes) and `site.bookingRules` (interval, last request time, window, lead time) are the only source. Every displayed hour (announcement, footer, contact, FAQ, meta descriptions, form hint, JSON-LD `openingHoursSpecification`) and the `<select>` options are generated from them; the configuration is validated at build time. The booking rules (30-minute interval, last request 19:00, 90 days) are configuration choices to confirm with the owner.
- **Regression tests:** unit (configuration valid, slots derived, displayed hours derived, invalid configurations rejected); build tests (both reservation pages list exactly the configured slots, page data equals the configuration, no hour in the copy disagrees, JSON-LD matches).

### BUG-007 — The optional endpoint allowed duplicate submissions · High (when an endpoint is configured) · Fixed

- **Evidence (before, code):** the button was re-enabled in `finally`, including after a success, so the same request could be sent again; no timeout; no validation before sending; no idempotency key; the request body did not say it was a request rather than a booking.
- **Correction:** explicit lifecycle idle → submitting → success | failure; the button is disabled and `aria-busy` while submitting and stays disabled after success; 15 s timeout (`AbortController`) with its own message; `Idempotency-Key` = request id, kept for retries of the same content and renewed when the content changes; "New request" is an explicit reset; the body carries `kind: "appointment-request"`, the locale, the time zone and the normalised phone; the success message says the request is *not yet a confirmed appointment*.
- **Regression tests:** e2e section `endpoint` (11 checks against a mock answered inside the browser with CDP `Fetch`: double click during a slow answer, body and key, success state, no resend by click / Enter / form submit, reset, HTTP 500, keyboard retry with the same key, network failure, new key after an edit, timeout after ~15 s, no CSP violation and nothing sent elsewhere). **Requires manual verification** against the real provider once chosen (CORS must allow `Content-Type, Accept, Idempotency-Key`).

### BUG-008 — Wrong MIME types, no `nosniff` · Medium · Fixed

- **Reproduction (before):** `GET /assets/fonts/manrope-latin.woff2` → `Content-Type: application/octet-stream`; no `X-Content-Type-Options` anywhere.
- **Correction:** complete MIME table (`font/woff2`, `font/woff`, `image/avif`, `.mjs`, `.jpeg`, `.webmanifest` with charset…), case-insensitive extensions, `nosniff` on every response (errors included); the deployment headers (`_headers`) are applied by the local server so the CSP is exercised locally too.
- **Regression tests:** 22 server tests (one per type, case-insensitivity, `nosniff` on errors, `_headers` applied, HSTS dropped locally); e2e `http` check on the real font.

## Additional findings of the independent audit

| ID | Finding | Severity | Status | Test |
| --- | --- | --- | --- | --- |
| NEW-01 | `GET /.//en` → `301 Location: //en/`: protocol-relative redirect to another host (existed in the original server too) | Medium | Fixed | `server.test.mjs` "a redirect can never point to another host" |
| NEW-02 | No Content-Security-Policy or security headers in any deployment target | Medium | Fixed — CSP (hash for the one inline script, no `unsafe-inline`), nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options, COOP, HSTS, generated for Netlify/Cloudflare (`_headers`) and Vercel (`vercel.json`) | `build.test.mjs` "security headers and CSP"; e2e: no CSP violation on 28 pages × 27 viewports |
| NEW-03 | README listed Vercel, which ignores `_redirects`: old addresses would 404 there | Medium | Fixed — `vercel.json` (redirects, headers, trailing slash) | `build.test.mjs` "_headers and vercel.json describe the same policy" |
| NEW-04 | Language button: accessible name did not contain its visible label "FR" (WCAG 2.5.3) | Medium | Fixed | e2e "Language button…", axe |
| NEW-05 | Booking progress numbers (2.54:1 on ivory) and drawer numbers (2.70:1 on paper) below the 4.5:1 text minimum (WCAG 1.4.3) | Medium | Fixed (`--accent` #7d6549: 4.87:1 on ivory, 5.18:1 on paper) | axe on all pages and booking states |
| NEW-06 | Touch targets under 24 px: services caret (22 px), "Réserver" links in price rows (WCAG 2.5.8) | Low | Fixed | axe `target-size` (WCAG 2.2) |
| NEW-07 | Diagnostic page showed "Comprendre, puis proposer." twice (analyses section reused the philosophy title), giving two landmarks the same name | Low | Fixed — the section uses its existing label "Ce que nous analysons" / "What we analyse" | axe best-practice (now 0 notes) |
| NEW-08 | Brands page jumped from h1 to h3 | Low | Fixed | axe best-practice |
| NEW-09 | Announcement bar and mobile booking bar outside any landmark | Low | Fixed (inside the banner; `aside` with a label) | axe best-practice |
| NEW-10 | Without JavaScript: gallery/price filters and the menu button shown but inert; language menu unreachable | Low | Fixed (hidden without JS; dropdowns open on hover/focus) | e2e section `nojs` (7 checks) |
| NEW-11 | Enter on a universe/service choice did nothing (browsers do not submit forms from radio buttons) | Low | Fixed | e2e "Keyboard: universe chosen with arrow keys…" |
| NEW-12 | A 700 ms long task on every page (reveal safety net forcing layout) — mobile TBT 818 ms on the home page | Medium | Fixed | Lighthouse, see PERFORMANCE_REPORT.md |
| NEW-13 | Mega-menu photos (5 images) downloaded on every page although the menu is closed | Low | Fixed (loaded when the menu opens) | e2e "Menu images load only when the menu opens" |
| NEW-14 | Copy-failure message only mentioned keyboard shortcuts (useless on a phone) | Low | Fixed | content |
| NEW-15 | Server listened on all interfaces by default | Low | Fixed (`127.0.0.1`, `HOST` to opt in) | `server.test.mjs` |
| NEW-16 | Build accepted any `SITE_URL` / `BOOKING_ENDPOINT` (paths, credentials, `http:`) | Low | Fixed (`src/content/env.js`, build stops with a clear message) | `tests/env.test.mjs` |
| NEW-17 | `.gitignore` did not cover `.env` files or test artefacts | Low | Fixed | `tests/repo.test.mjs` |
| NEW-18 | Booking page: the first time-zone `Intl.DateTimeFormat` was created during page load (date bounds for a step the visitor has not reached) — 494 ms of script on a 4× throttled CPU, the 744 ms long task behind a mobile TBT of 762 ms; every refresh also created a new formatter | Medium | Fixed — one cached formatter per zone; bounds computed when step 3 is shown, warmed up in idle time on the first interaction with the form | `booking-rules.test.mjs` "the cached formatter keeps zones apart"; e2e "Page load leaves the Rabat clock … until the visitor uses the form" + the other fake-clock checks; Lighthouse |
| NEW-19 | Local server sent text uncompressed while every target host compresses, so local transfer sizes and LCP were pessimistic and not representative | Low | Fixed — Brotli/gzip negotiation (q-values, `Vary: Accept-Encoding`, cached per file and modification time) | `server.test.mjs` "compression" |

## Not fixed / outside the code

| Item | Status |
| --- | --- |
| Clipboard and Instagram behaviour on real iOS Safari / Android Chrome | Requires manual verification |
| Real booking endpoint (provider, CORS, data retention, consent text) | Blocked by external dependency (owner decision) |
| Owner's own photographs and logo; prices and durations | Blocked by external dependency (see MISSING_BUSINESS_INFORMATION.md) |
| Screen-reader passes (NVDA, VoiceOver) | Requires manual verification |
