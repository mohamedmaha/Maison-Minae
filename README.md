# Maison Minaé — website

Static, bilingual (French by default, English) website for **Maison Minaé**, a beauty and wellbeing house in Hay Riad, Rabat. Business facts come from the Maison’s verified Instagram profile; see [docs/BRAND_AUDIT.md](docs/BRAND_AUDIT.md).

> **Private demonstration.** The build is `noindex` and photography is licensed stand-in imagery until the owner authorises publication and supplies brand assets. See [docs/MISSING_BUSINESS_INFORMATION.md](docs/MISSING_BUSINESS_INFORMATION.md).

## Commands

Node 22+ (no dependencies).

```
npm run dev     # build, then serve dist/ on http://localhost:4321
npm run build   # write the static site to dist/
npm run check   # build, then verify links, anchors, headings, alt text, images, fonts, legacy-brand references
npm run e2e     # headless-browser tests: 28 pages × 9 viewports + interactions (needs `npm run serve` running)
npm run shots   # full-page screenshots into docs/screenshots/latest (needs the server)
```

`npm run e2e` and `npm run shots` drive a locally installed Edge or Chrome (set `BROWSER=/path/to/chrome` if it is not found).

## Deployment

1. Set the production environment and build:

   ```
   SITE_URL=https://www.your-domain.ma INDEXABLE=true npm run build
   ```

   - `SITE_URL` enables canonical URLs, `hreflang`, Open Graph images and `sitemap.xml`.
   - `INDEXABLE=true` removes `noindex` and opens `robots.txt`. **Only set it once the owner has approved publication.**
   - Optional `BOOKING_ENDPOINT=https://…` (e.g. a Formspree form) adds a “Send the request” button to the booking form.
2. Upload `dist/` to any static host (Netlify, Cloudflare Pages, Vercel, S3 + CloudFront, nginx).
   - `dist/_redirects` gives Netlify and Cloudflare Pages real 301s from the previous site’s addresses (`/services/`, `/le-studio/`, `/shop/`, `/reserver/`, `/privacy-policy/`, `/ru/…`). Other hosts use the HTML redirect pages generated at the same paths.
   - Serve `404.html` for unknown paths.
3. Run `npm run check` (and `npm run e2e` against a local server) before each deployment.

## Structure

```
build.mjs                   Static generator: pages × locales → dist/, redirects, robots, sitemap
serve.mjs                   Local static server (mirrors a static host, 404 included)
scripts/fonts.mjs           Downloads and self-hosts Cormorant Garamond + Manrope (OFL)
scripts/check-links.mjs     Static QA over dist/
scripts/e2e.mjs             Headless-browser QA (responsive sweep + interactions)
scripts/screenshots.mjs     Full-page screenshots
scripts/lib/cdp.mjs         Minimal DevTools-protocol driver used by the two scripts above
src/content/site.js         Business facts with their sources, booking channels, routes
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
- [docs/reference-audit.md](docs/reference-audit.md) — the original design benchmark (historical)
