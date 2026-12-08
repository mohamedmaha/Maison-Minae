# Maison Minaé — test results

## Engineering and hardening pass (1.1.0) — 8 December 2026

Branch `fix/engineering-hardening`, uncommitted working tree. Windows 11 Pro, Node 26.13.1, npm 11.20.0, Microsoft Edge 158.0.4370.61 (headless, driven by `scripts/lib/cdp.mjs`), axe-core 4.14.1, Lighthouse 12.8.2 (via `npx`). The GitHub Actions workflow (`.github/workflows/qa.yml`, Ubuntu 24.04, Node 22, Chrome) first ran when the branch was pushed (pull request #1) and **failed before any job started**: line 35 (`name: Install (dev tools only: axe-core)`) was invalid YAML, so GitHub rejected the file. Fixed, with a regression test in `tests/repo.test.mjs` (now 8 tests, 159 in total); the workflow's next run is still to be observed.

Every browser test blocks all `https://` requests and fails if a page attempts one; the booking endpoint is a mock answered inside the browser. **No appointment request, Instagram message or other communication was sent.**

### 1. Commands and exit statuses (final run)

| Command | Exit status | Result |
| --- | --- | --- |
| `npm run qa` | **0** | 379 s. Runs the four commands below in order and stops at the first failure. Full log: [qa-logs/npm-run-qa.txt](qa-logs/npm-run-qa.txt) |
| ↳ `npm run lint` | 0 | 25 scripts and 2 stylesheets, no problems |
| ↳ `npm run check` | 0 | Build: 30 pages, 16 redirect pages, 162 image files. Static checks: 46 HTML files, 1,862 links, 18 stylesheet URLs, no problems |
| ↳ `npm test` | 0 | 158 tests in 18 suites: **156 passed, 0 failed, 2 skipped** (platform-specific, see §2) |
| ↳ `node scripts/e2e.mjs` | 0 | **110 / 110** browser checks passed |
| `node scripts/lighthouse.mjs --runs=3 --form=mobile / /prestations/ /galerie/ /reservation/ /en/` | 1 | Median results for all five pages ([PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md)). Exit 1 because 1 of the 15 Lighthouse runs (`/en/`) stopped with Lighthouse's own tracing error `NO_NAVSTART` ("Please run Lighthouse again"); the median uses the two complete runs |
| `node scripts/lighthouse.mjs / /prestations/ /galerie/ /reservation/ /en/` | 1 | Desktop: 100 on all five pages. `/reservation/` mobile: Lighthouse exited with code 1 (its message was not captured by the script at that time; it now prints it). That page was measured three times in the run above |
| `node scripts/lighthouse.mjs --root .tmp/build-b --form=mobile / /reservation/ /en/` (production-equivalent build, `https://www.example.com`, isolated folder) | not captured (output piped) | 3 runs completed, none failed: SEO 100, accessibility 100, best practices 100 on the three pages |
| `node scripts/screenshots.mjs --out docs/screenshots/hardening --pages /,/reservation/,/prestations/diagnostic/,/nos-marques/,/galerie/ --widths 1440,390` | not captured (output piped) | 10 screenshots, every image loaded; compared with `docs/screenshots/after/` (1.0.0) |

### 2. Unit and integration tests (`npm test`, node:test)

| File | Tests | Pass | Skipped | What it covers |
| --- | --- | --- | --- | --- |
| `tests/booking-rules.test.mjs` | 62 | 62 | 0 | BUG-001/003/006: configuration, slots, today/yesterday/tomorrow, 90-day window, lead time, Casablanca midnight, Ramadan offset change, 300 instants against `Intl`, cached formatter per zone, 39 phone cases |
| `tests/server.test.mjs` | 57 | 55 | 2 | BUG-002/005/008: MIME types, `nosniff`, `_headers`, hostile request lines over a raw socket, traversal, junction outside the root, HEAD, 405, query-preserving redirect, open-redirect guard, Brotli/gzip negotiation, port conflict messages, invalid ports, bind address |
| `tests/build.test.mjs` | 26 | 26 | 0 | Configurations A (private), A2 (reproducibility), B (`SITE_URL` + `INDEXABLE`), C (endpoint): robots, noindex, canonical/hreflang/sitemap, CSP hash and headers, `vercel.json`, hours consistency, localisation, performance budget, byte-identical rebuilds |
| `tests/env.test.mjs` | 6 | 6 | 0 | Validation of `SITE_URL`, `INDEXABLE`, `BOOKING_ENDPOINT`, `OUT_DIR` |
| `tests/repo.test.mjs` | 7 | 7 | 0 | `.gitignore`, secret patterns, `package.json`, CI workflow (read-only, no secrets, no deployment), escaping helpers, launch configuration |

Skipped on this machine, by design: *a file symbolic link pointing outside the root is refused* (Windows needs extra rights to create file symlinks; the directory-junction variant runs and passes) and *graceful shutdown on SIGTERM* (POSIX only). Both run on the Linux CI.

### 3. Browser tests (`node scripts/e2e.mjs`)

| Section | Checks | Result | Content |
| --- | --- | --- | --- |
| `responsive` | 27 | 27 pass | 14 viewports of the brief (320×568 … 2560×1440) × 28 pages; 9 breakpoint edges and 4 landscape phones on key pages: no horizontal scroll, header fits, images load, one `h1`, no console error or CSP violation |
| `a11y` | 11 | 11 pass | axe-core WCAG 2.2 A/AA: 28 pages at 1440 and 390 px, animations on, menus, lightbox, booking steps with errors, review, drawer — **0 violations**, 0 best-practice notes |
| `keyboard` | 6 | 6 pass | Skip link, visible focus, services menu by keyboard, radio choices + Enter, focus contained in the drawer |
| `interactions` | 18 | 18 pass | Menus, on-demand menu images, language switch, FAQ, gallery filters and lightbox (including a failed photo), price filter, booking deep links, reveals, reduced motion, drawer, mobile booking bar, no console error / CSP violation / external request |
| `booking` | 15 | 15 pass | Fake clock and a UTC+14 device: no clock work at page load, date bounds in Rabat, elapsed times (reported case 18:20), page left open, yesterday, tomorrow, 90 days, after the last time, midnight, Ramadan offset, stale review re-checked, phone validation with ARIA |
| `clipboard` | 7 | 7 pass | Clipboard API success / refusal / legacy fallback / total failure; Instagram link separate, blocked when invalid; nothing opened or sent |
| `endpoint` | 12 | 12 pass | Mock endpoint: double click, body and `Idempotency-Key`, success state, no resend, reset, HTTP 500, keyboard retry with the same key, network failure, new key after an edit, 15 s timeout, CSP |
| `nojs` | 7 | 7 pass | Without JavaScript at 1440 and 390 px: content visible, booking message with phone, gallery, language menu on focus |
| `http` | 7 | 7 pass | French and English 404 pages, old-address redirects, private robots + `noindex` + `X-Robots-Tag`, CSP and security headers, fonts as `font/woff2` (BUG-008), directory redirect keeps the query string (BUG-002) |
| **Total** | **110** | **110 pass** | |

### 4. Lighthouse summary

Mobile medians: `/` 94, `/prestations/` 97, `/galerie/` 97, `/reservation/` 91, `/en/` 96; desktop 100 everywhere; accessibility and best practices 100 everywhere; LCP 1.7–2.1 s; CLS 0. SEO 63–66 in the private build only because of the intended `noindex` (100 in the production-equivalent build). Details, baseline and causes: [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md).

### 5. Visual comparison

Screenshots in `docs/screenshots/hardening/` (home, booking, diagnostic, brands, gallery at 1440 and 390 px) against `docs/screenshots/after/` (1.0.0): layout, typography, colours and imagery unchanged. Intended differences only: the hours line on the booking page is generated from the single hours configuration ("Ouvert 7j/7, de 9h30 à 19h30", as in the footer); the diagnostic page's second section has its own title ("Ce que nous analysons") instead of repeating the first; the step and drawer numbers use the darker accent for contrast.

### 6. Not covered by automated tests

- Real phones (iOS Safari, Android Chrome), Firefox and Safari: Chromium (Edge) only, with device emulation.
- Screen readers (NVDA, VoiceOver, TalkBack).
- The real clipboard permission prompts of mobile browsers; the Instagram conversation itself.
- A real booking endpoint (none is configured; the mock covers the protocol).
- The deployed host: HTTPS, its compression and caching, 301s from `_redirects` / `vercel.json`, headers as served.
- A complete CI run on GitHub (the first run stopped on the invalid workflow file, see above).
- Deployment on Vercel: the repository is connected to a Vercel project whose preview build of this branch ran `npm run build` successfully, then failed because the project expects an output folder named `public` (the site builds into `dist/`). Nothing was published.

---

## History — transformation phase (1.0.0, commit 15c7d74)

Kept as recorded at the time; superseded by the section above.

Run on 8 December 2026, Windows 11, Node 26, headless Microsoft Edge (Chromium) via `scripts/lib/cdp.mjs`. Server: `npm run serve` (local static server, same behaviour as a static host including 404s). Playwright is not installed; the project’s own DevTools-protocol driver plays the same role.

### 1. Commands

| Command | Result |
| --- | --- |
| `npm run build` | 29 pages (14 routes × FR/EN + 404), 16 redirect pages, `_redirects`, `robots.txt`; 162 self-hosted image files, 6 font files |
| `npm run check` (static QA) | **Pass** — 45 HTML files, 1,806 links, 18 stylesheet URLs, no problems |
| `npm run e2e` (browser QA) | **Pass** — see §3 |
| TypeScript / linting | Not applicable: the project has no TypeScript and no linter configured (plain ES modules). Every module is parsed by Node on each build. |

### 2. Static checks (`scripts/check-links.mjs`)

For every built page: internal links and `#anchors` resolve; exactly one `<h1>`; `lang` set; every `<img>` has non-empty `alt`; no duplicate `id`; no `lorem`, `TODO`, `placeholder`, `undefined` or `NaN` in visible text; `target="_blank"` always has `rel="noopener"`; every local image in `src`, `srcset`, `imagesrcset` and lightbox data exists; no image or font CDN; preloaded fonts exist; every `url()` in the stylesheet exists; redirect pages point to existing pages.

**Legacy-brand audit** (pages, CSS and JS): no `miel`, `mielparis`, `Courcelles`, `+33` / French number, `Planity`, `€`, `Paris`, `75008`, former reviewer names, former fonts, or `NailSalon`. Result: **none found**. Source files keep three internal comments that explain the redirects from the former site’s addresses; `docs/reference-audit.md` keeps the design benchmark by design.

### 3. Browser tests (`scripts/e2e.mjs`)

#### Responsive sweep — 28 pages × 9 viewports

Every French and English page at 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×667 and 320×568: no horizontal scroll, header fits (logo, language, “Réserver”), every image loads, no console error.

| Viewport | Result |
| --- | --- |
| 1920, 1440, 1280, 1024, 768, 430, 390, 375, 320 | **Pass** (all 9) |

Defects found and fixed during testing: sideways scroll at 390/375/320 px on the diagnosis page and price list (long price label, long buttons), and at 320 px on the home and brands pages. Fixed by letting labels wrap on small screens.

#### Interactions

| Check | Result |
| --- | --- |
| Services mega menu opens on click (aria-expanded, 5 universes + 3 links), closes with Escape | Pass |
| Language menu links to the same page in the other language | Pass |
| FAQ accordion opens | Pass |
| Gallery filters (12 → 3 nails → 12), `aria-pressed` updated | Pass |
| Lightbox: opens, arrow keys navigate (“2 / 12”), alt text set, Escape closes and returns focus | Pass |
| Price list filter shows one universe; every price is « Tarif sur demande » or « Offert avec les soins capillaires » | Pass |
| Booking: cannot continue without a universe; services filtered to the universe (+ “conseil”); past date refused | Pass |
| Booking: review shows the request, the « pas une réservation confirmée » notice, Instagram (`ig.me/m/maisonminae.ma`) and phone (`tel:+212537565088`) only; no endpoint button unless configured | Pass |
| Booking: “copy and message” prepares the text (the Instagram link was intercepted, not followed) | Pass |
| Booking: back button; deep link `?service=soin-tokio-inkarami` preselects universe and service | Pass |
| Scroll reveals: all 26 home-page elements revealed after scrolling | Pass |
| Reduced motion: no content hidden by animations | Pass |
| No console errors on desktop pages | Pass |
| Mobile drawer: opens with focus inside, Escape closes and returns focus to the menu button | Pass |
| Mobile booking bar: hidden on the first screen, then “Réserver” + click-to-call | Pass |
| Unknown address returns the 404 page (HTTP 404) | Pass |
| Former addresses redirect (`/services/`, `/le-studio/`, `/shop/`, `/reserver/`, `/en/privacy-policy/`, `/ru/`) | Pass |
| Private demo not indexable (`robots.txt` Disallow + `noindex`) | Pass |

Defect found and fixed: hovering opened the services menu and the following click on its caret closed it again.

**Total: 31 / 31 checks passed** on the final build.

### 4. Performance (local server, headless Edge)

| Page | Viewport | Requests | Transfer | Images | Fonts | Largest paint |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 1440 | 15 | 511 KB | 97 KB (+ preloaded hero) | 100 KB | 1.09 s (hero image) |
| Home | 390 | 9 | 269 KB | 18 KB (+ preloaded hero) | 100 KB | 0.64 s |
| Galerie | 1440 | 24 | 602 KB | 398 KB | 100 KB | 1.00 s |
| Réservation | 390 | 7 | 204 KB | 0 | 100 KB | 0.60 s (heading) |

Every request goes to the site’s own origin (no third-party fonts, images, analytics or scripts). Local timings exclude network latency; measure again on the production host.

### 5. Accessibility

Covered by the tests above: skip link, landmarks, one `<h1>` per page, `lang`, alt text, labelled form fields with error messages, `aria-expanded` on menus, `aria-pressed` on filters, focus trapping in the drawer, focus return from drawer and lightbox, keyboard operation of menus, gallery and lightbox, reduced-motion support. Text colours: body `#63574C` and labels `#7D6549` on `#FBF8F4` meet WCAG AA for their sizes.

### 6. Not tested

- Real phones and tablets (tested in device emulation only).
- Screen readers (VoiceOver, NVDA, TalkBack).
- Safari and Firefox (Chromium only).
- Clipboard in a real browser session (headless fell back to the copy command), and the Instagram message flow itself: no message was sent.
- Calls (`tel:`) and the Google Maps link were checked for their address only.
- Production host behaviour (HTTP 301s from `_redirects`, caching, HTTPS).
