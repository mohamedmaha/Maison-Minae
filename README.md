# MIEL Paris — website rebuild

A static, multilingual (FR / EN / RU) rebuild of [mielparis.fr](https://mielparis.fr/), reproducing its layout, type scale, colour system, spacing and interactions. The measured specification is in [docs/reference-audit.md](docs/reference-audit.md).

No dependencies: Node 18+ is the only requirement.

```
npm run dev     # build, then serve dist/ on http://localhost:4321
npm run build   # write the static site to dist/
npm run check   # build, then verify links, anchors, headings, alt text, images, fonts and copy
```

`dist/` can be deployed to any static host (Netlify, Vercel, Cloudflare Pages, S3, nginx). Clean URLs (`/services/`) map to `index.html` files, and `404.html` is the not-found page.

## Self-hosted images and fonts

The built site loads nothing from third parties: no image CDN, no font CDN, no analytics.

- **Images.** `img()` in `src/content/images.js` points every photo at `/images/<name>-<ratio>-<width>.webp`. On build, any size not yet in `src/public/images/` is downloaded once and kept there (57 files, about 5 MB). Hero photos are preloaded.
- **Fonts.** `scripts/fonts.mjs` downloads Satoshi (Fontshare, ITF Free Font License), Petrona and Dancing Script (Google Fonts, SIL Open Font License) as WOFF2 into `src/assets/fonts/` (9 files, about 270 KB) and writes their `@font-face` rules, which the build puts in front of `main.css`. The three fonts used above the fold are preloaded.

Both caches are meant to be committed, so builds and deploys work offline. The first build without them needs a network connection. Delete `src/assets/fonts/` to re-fetch fonts; delete an image file to re-fetch that size.

## Structure

```
build.mjs                 Static generator: every page × every locale → dist/
serve.mjs                 Local static server (mirrors a static host)
scripts/fonts.mjs         Downloads and self-hosts the web fonts
scripts/check-links.mjs   QA over the built HTML and stylesheet
src/content/site.js       Business facts: address, phone, links, rating, reviews, routes
src/content/services.js   Treatment menu (50 items, durations, prices, 3 languages)
src/content/images.js     Image registry and responsive <img> helper
src/content/i18n/*.js     All page copy per language
src/templates/            Layout (header, drawer, footer, dialog) and page templates
src/assets/css/main.css   Design tokens, components, breakpoints
src/assets/js/main.js     Drawer, language menu, first-visit dialog (pages work without it)
src/assets/fonts/         Self-hosted WOFF2 fonts + generated fonts.css
src/public/images/        Self-hosted photos (WebP), filled by the build
src/public/               Files copied as-is (favicon, manifest)
```

## Routes

| FR | EN | RU |
| --- | --- | --- |
| `/` | `/en/` | `/ru/` |
| `/services/` | `/en/services/` | `/ru/services/` |
| `/le-studio/` (`#venir` = address) | `/en/le-studio/` | `/ru/le-studio/` |
| `/shop/` | `/en/shop/` | `/ru/shop/` |
| `/reserver/` | `/en/reserver/` | `/ru/reserver/` |
| `/privacy-policy/` | `/en/privacy-policy/` | `/ru/privacy-policy/` |

Every page has a canonical URL, `hreflang` alternates, Open Graph tags, and a `sitemap.xml` entry. Home and Studio include `NailSalon` structured data.

## Before launch

These need a decision or material from the brand owner:

1. **Photography.** All photos are freely licensed Unsplash stand-ins, listed in `src/content/images.js`. They are not photos of the MIEL studio. Swap in the brand's own photography there: put the files in `src/public/images/` with the names `img()` expects, or change `variant()` to read local originals.
2. **Heading typeface.** The reference uses Kefa III, a commercial face, so Petrona (Google Fonts, OFL) stands in. If the brand holds a Kefa III web licence, change `--font-heading` in `main.css` and add its `@font-face`.
3. **Logo.** The wordmark is typeset in Dancing Script; it is not the brand's logo artwork. Replace `logo()` in `src/templates/components.js` with the official SVG.
4. **Russian typography.** None of the three font families includes Cyrillic, so Russian pages fall back to system fonts (Segoe UI / San Francisco for text, Times-like serif for headings). If Russian visitors matter, add Cyrillic-capable companions to the `--font-*` stacks.
5. **Facts to re-verify.** Rating (5.0 / 23 reviews), the three review excerpts, prices and durations were copied from mielparis.fr on 3 December 2026 and change over time (`src/content/site.js`, `src/content/services.js`).
6. **Privacy policy.** The text reflects this build, which sets no cookies. Have it reviewed, and add a consent banner before adding any analytics.
7. **Booking.** Every “Réserver” button opens the studio's Planity page. Planity deep links per service can be added to `services.js` if needed.
