# Maison Minaé — test results

Run on 8 December 2026, Windows 11, Node 26, headless Microsoft Edge (Chromium) via `scripts/lib/cdp.mjs`. Server: `npm run serve` (local static server, same behaviour as a static host including 404s). Playwright is not installed; the project’s own DevTools-protocol driver plays the same role.

## 1. Commands

| Command | Result |
| --- | --- |
| `npm run build` | 29 pages (14 routes × FR/EN + 404), 16 redirect pages, `_redirects`, `robots.txt`; 162 self-hosted image files, 6 font files |
| `npm run check` (static QA) | **Pass** — 45 HTML files, 1,806 links, 18 stylesheet URLs, no problems |
| `npm run e2e` (browser QA) | **Pass** — see §3 |
| TypeScript / linting | Not applicable: the project has no TypeScript and no linter configured (plain ES modules). Every module is parsed by Node on each build. |

## 2. Static checks (`scripts/check-links.mjs`)

For every built page: internal links and `#anchors` resolve; exactly one `<h1>`; `lang` set; every `<img>` has non-empty `alt`; no duplicate `id`; no `lorem`, `TODO`, `placeholder`, `undefined` or `NaN` in visible text; `target="_blank"` always has `rel="noopener"`; every local image in `src`, `srcset`, `imagesrcset` and lightbox data exists; no image or font CDN; preloaded fonts exist; every `url()` in the stylesheet exists; redirect pages point to existing pages.

**Legacy-brand audit** (pages, CSS and JS): no `miel`, `mielparis`, `Courcelles`, `+33` / French number, `Planity`, `€`, `Paris`, `75008`, former reviewer names, former fonts, or `NailSalon`. Result: **none found**. Source files keep three internal comments that explain the redirects from the former site’s addresses; `docs/reference-audit.md` keeps the design benchmark by design.

## 3. Browser tests (`scripts/e2e.mjs`)

### Responsive sweep — 28 pages × 9 viewports

Every French and English page at 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×667 and 320×568: no horizontal scroll, header fits (logo, language, “Réserver”), every image loads, no console error.

| Viewport | Result |
| --- | --- |
| 1920, 1440, 1280, 1024, 768, 430, 390, 375, 320 | **Pass** (all 9) |

Defects found and fixed during testing: sideways scroll at 390/375/320 px on the diagnosis page and price list (long price label, long buttons), and at 320 px on the home and brands pages. Fixed by letting labels wrap on small screens.

### Interactions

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

## 4. Performance (local server, headless Edge)

| Page | Viewport | Requests | Transfer | Images | Fonts | Largest paint |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 1440 | 15 | 511 KB | 97 KB (+ preloaded hero) | 100 KB | 1.09 s (hero image) |
| Home | 390 | 9 | 269 KB | 18 KB (+ preloaded hero) | 100 KB | 0.64 s |
| Galerie | 1440 | 24 | 602 KB | 398 KB | 100 KB | 1.00 s |
| Réservation | 390 | 7 | 204 KB | 0 | 100 KB | 0.60 s (heading) |

Every request goes to the site’s own origin (no third-party fonts, images, analytics or scripts). Local timings exclude network latency; measure again on the production host.

## 5. Accessibility

Covered by the tests above: skip link, landmarks, one `<h1>` per page, `lang`, alt text, labelled form fields with error messages, `aria-expanded` on menus, `aria-pressed` on filters, focus trapping in the drawer, focus return from drawer and lightbox, keyboard operation of menus, gallery and lightbox, reduced-motion support. Text colours: body `#63574C` and labels `#7D6549` on `#FBF8F4` meet WCAG AA for their sizes.

## 6. Not tested

- Real phones and tablets (tested in device emulation only).
- Screen readers (VoiceOver, NVDA, TalkBack).
- Safari and Firefox (Chromium only).
- Clipboard in a real browser session (headless fell back to the copy command), and the Instagram message flow itself: no message was sent.
- Calls (`tel:`) and the Google Maps link were checked for their address only.
- Production host behaviour (HTTP 301s from `_redirects`, caching, HTTPS).
