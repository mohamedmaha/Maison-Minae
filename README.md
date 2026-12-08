# Maison Minaé — website

Static, bilingual (French by default, English) website for **Maison Minaé**, a beauty and wellbeing house in Hay Riad, Rabat. Business facts come from the Maison’s verified Instagram profile; see [docs/BRAND_AUDIT.md](docs/BRAND_AUDIT.md).

> **Private demonstration.** The build is `noindex` and photography is licensed stand-in imagery until the owner authorises publication and supplies brand assets. See [docs/MISSING_BUSINESS_INFORMATION.md](docs/MISSING_BUSINESS_INFORMATION.md).

## Commands

Node 22+. The site has no runtime dependency; `npm ci` installs one dev tool (axe-core, for the accessibility tests).

```
npm ci              # install (once)
npm run dev         # build, then serve dist/ on http://127.0.0.1:4321
npm run build       # write the static site to dist/
npm run serve       # serve dist/ (PORT, HOST: see below)
npm run check       # build, then verify links, anchors, headings, alt text, images, fonts, legacy-brand references
npm run lint        # syntax of every script, unsafe DOM/CSP patterns, CSS variables, JSON
npm test            # unit, HTTP-server, build-configuration, localisation and security tests (node:test)
npm run e2e         # build, then headless-browser tests: 27 viewports, axe WCAG 2.2 AA, keyboard, booking, no-JS, HTTP
npm run e2e:quick   # the same without the long responsive sweep
npm run a11y        # accessibility and keyboard sections only
npm run qa          # everything above, in order — the command to run before any release
npm run shots       # full-page screenshots into docs/screenshots/latest
npm run lighthouse  # Lighthouse (fetched by npx on first use) into lighthouse/
```

Lab scores vary between runs; for numbers to compare, take the median of several runs: `node scripts/lighthouse.mjs --runs=3 --form=mobile / /reservation/` (Git Bash: prefix with `MSYS_NO_PATHCONV=1` so the `/…` paths are not rewritten).

The browser tests and screenshots drive a locally installed Edge or Chrome (`BROWSER=/path/to/chrome` to choose one) and start their own server on a free port. `node scripts/e2e.mjs --only=booking,endpoint` runs chosen sections (`responsive, a11y, keyboard, interactions, booking, clipboard, endpoint, nojs, http`). Failures leave a screenshot in `test-results/e2e/`.

### Local server

`npm run serve` listens on `127.0.0.1:4321`. Another port or interface:

| Shell | Command |
| --- | --- |
| PowerShell | `$env:PORT=4322; npm run serve` |
| Command Prompt | `set PORT=4322&& npm run serve` |
| Bash / Git Bash | `PORT=4322 npm run serve` |

`HOST=0.0.0.0` exposes the server to the local network (only if you need to test on a phone). If the port is taken, the server says so and prints these commands.

## Configuration

Build-time environment variables (see `.env.example`; the build refuses invalid values):

| Variable | Default | Effect |
| --- | --- | --- |
| `SITE_URL` | empty | Origin of the deployed site (`https://www.example.ma`, no path). Enables canonical URLs, `hreflang`, `og:url`, Open Graph images and `sitemap.xml`. |
| `INDEXABLE` | `false` | `true` removes `noindex` (meta and `X-Robots-Tag`) and opens `robots.txt`. Requires `SITE_URL`. **Only once the owner has approved publication.** |
| `BOOKING_ENDPOINT` | empty | `https://` URL receiving appointment requests as JSON (`POST`). Adds a “Send the request” button and allows the origin in the CSP `connect-src`. The service must answer CORS for the site’s origin with `Content-Type, Accept, Idempotency-Key` allowed, and should de-duplicate on `Idempotency-Key`. No credentials in the URL. |
| `OUT_DIR` | `dist` | Output folder (relative). |

Opening hours and booking rules (interval, last request time, booking window, lead time) live in `site.hours` and `site.bookingRules` in `src/content/site.js`: every hour shown on the site, the time list and the structured data are generated from them.

## Deployment

1. Build with the production environment, e.g. in PowerShell:

   ```
   $env:SITE_URL="https://www.your-domain.ma"; $env:INDEXABLE="true"; npm run build
   ```

2. Upload `dist/` to a static host. The build writes the host configuration:
   - **Netlify, Cloudflare Pages:** `_redirects` (301 from the previous site’s addresses) and `_headers` (CSP, security and cache headers).
   - **Vercel (Git integration):** the root `vercel.json` tells Vercel to run `npm run build`, serve `dist/`, and apply the same redirects and headers. It is generated: after changing headers or redirects, or before setting `SITE_URL`, `INDEXABLE` or `BOOKING_ENDPOINT` in Vercel, run `node build.mjs --write-vercel-json` with the same variables and commit the file (a build on Vercel stops if it does not match). Uploading `dist/` itself also works: it carries its own `vercel.json`.
   - **Other hosts (nginx, Apache, S3 + CloudFront):** HTML redirect pages are generated at every old address; copy the headers from `dist/_headers` into the server configuration and serve `404.html` for unknown paths.
3. Run `npm run qa` before each deployment. See [docs/PRODUCTION_READINESS.md](docs/PRODUCTION_READINESS.md) for the release checklist.

## Structure

```
build.mjs                   Static generator: pages × locales → dist/, redirects, headers, robots, sitemap
serve.mjs                   Hardened local static server (importable; mirrors a static host, 404 included)
scripts/fonts.mjs           Downloads and self-hosts Cormorant Garamond + Manrope (OFL)
scripts/check-links.mjs     Static QA over dist/
scripts/lint.mjs            Zero-dependency lint
scripts/e2e.mjs             Headless-browser QA (responsive, axe, keyboard, booking, endpoint mock, no-JS, HTTP)
scripts/screenshots.mjs     Full-page screenshots
scripts/lighthouse.mjs      Lighthouse runner (optional)
scripts/lib/cdp.mjs         Minimal DevTools-protocol driver used by the browser scripts
tests/                      node:test suites (booking rules, env, server, build configurations, repository)
.github/workflows/qa.yml    CI: lint, check, test, e2e (read-only, never deploys)
src/content/env.js          Validated build environment
src/content/site.js         Business facts with their sources, hours, booking rules and channels, routes
src/assets/js/booking-rules.js  Appointment-request rules shared by the browser, the build and the tests
src/content/services.js     Universes, verified services (price/duration fields), brands
src/content/images.js       Image registry (sources, alt text, gallery tags) + responsive <img>
src/content/i18n/fr.js, en.js  All copy
src/templates/              Layout (header, services menu, drawer, footer) and every page
src/assets/css/main.css     Design tokens, components, motion, breakpoints
src/assets/js/main.js       Drawer, dropdowns, reveals, gallery + lightbox, price filter, booking request
src/public/                 Copied as-is: favicon, manifest, self-hosted photos (images/)
docs/                       Audits, inventories, test results, screenshots
```

## Routes

| French | English |
| --- | --- |
| `/` | `/en/` |
| `/la-maison/` | `/en/la-maison/` |
| `/prestations/` and `/prestations/{coiffure, head-spa, onglerie, soins-visage, diagnostic}/` | `/en/prestations/…` |
| `/nos-marques/` · `/galerie/` · `/tarifs/` · `/reservation/` · `/contact/` · `/politique-de-confidentialite/` | `/en/…` |

## Updating content

- **Business facts** (phone, hours, address, links): `src/content/site.js`.
- **Services and prices**: `src/content/services.js`. A service is published only with `verification: 'verified'`. Set `price` (in MAD) and `duration` (minutes) when the Maison supplies them; otherwise the site shows « Tarif sur demande ». Prices and booking links then update on the universe page, the price list and the booking form.
- **Copy**: `src/content/i18n/fr.js` and `en.js`.
- **Booking channels**: `site.booking` in `site.js`. WhatsApp stays disabled until a WhatsApp number is verified.
- **Reviews**: add verified, authorised entries to `site.reviews` (the section is hidden while the list is empty).

## Replacing photography

1. Put the Maison’s photos in `src/brand-photos/` (JPG, PNG or WebP, at least 2560 px on the long side).
2. In `src/content/images.js`, add `original: 'brand-photos/<file>'` to the entry you are replacing, and update its `alt` text.
3. `npm install sharp` (once), then `npm run build`: every size is cropped (subject-aware) and converted to WebP.
4. When every photo is the Maison’s own, set `imagery: 'brand'` in `site.js` to remove the “illustrative” notes.

## Logo

The header uses a typeset wordmark because no logo file was supplied. Replace `logo()` in `src/templates/components.js` with the official SVG, and `src/public/favicon.svg` with the lotus mark.

## Documentation

- [docs/MAISON_MINAE_TRANSFORMATION_PLAN.md](docs/MAISON_MINAE_TRANSFORMATION_PLAN.md) — what was preserved, changed, removed and added
- [docs/BRAND_AUDIT.md](docs/BRAND_AUDIT.md) — sources and verified facts
- [docs/SERVICE_INVENTORY.md](docs/SERVICE_INVENTORY.md) — published and excluded services
- [docs/ASSET_INVENTORY.md](docs/ASSET_INVENTORY.md) — every asset, its licence and status
- [docs/MISSING_BUSINESS_INFORMATION.md](docs/MISSING_BUSINESS_INFORMATION.md) — what the owner needs to supply
- [docs/VISUAL_QUALITY_REPORT.md](docs/VISUAL_QUALITY_REPORT.md) — before/after comparison and scoring
- [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md) — automated and manual test results
- [docs/ENGINEERING_AUDIT.md](docs/ENGINEERING_AUDIT.md) — engineering, security, accessibility and deployment audit
- [docs/BUG_REPORT.md](docs/BUG_REPORT.md) — BUG-001 … BUG-008 and further findings, with their tests
- [docs/PERFORMANCE_REPORT.md](docs/PERFORMANCE_REPORT.md) — Lighthouse before/after
- [docs/PRODUCTION_READINESS.md](docs/PRODUCTION_READINESS.md) — release checklist and verdict
- [CHANGELOG.md](CHANGELOG.md)
- [docs/reference-audit.md](docs/reference-audit.md) — the original design benchmark (historical)
