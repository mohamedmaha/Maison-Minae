# Maison Minaé — transformation plan

Starting point: the static MIEL-Paris-inspired site on branch `main` (checkpoint `dc8af1f`). Work happens on branch `maison-minae`. Before screenshots: `docs/screenshots/before/`.

## 1. Codebase audit

| Area | Current state | Decision |
| --- | --- | --- |
| Stack | Zero-dependency Node static generator (`build.mjs`), template literals, plain CSS and JS | **Keep** — no migration needed |
| Routes | `/`, `/services/`, `/le-studio/`, `/shop/`, `/reserver/`, `/privacy-policy/` × FR/EN/RU | **Replace** with the Maison Minaé architecture; old paths redirect |
| Shared components | Header, language menu, off-canvas drawer, hero, split, cards, trust bar, gallery, reviews, FAQ, booking band, footer, welcome dialog, sticky booking bar | **Keep and restyle**; reviews and trust bar dropped (no verified data); new components added |
| Design tokens | MIEL palette (yellow `#fdf4c5`, ink `#3d2e1f`) in `main.css` | **Replace** with the Maison Minaé palette |
| Typography | Satoshi + Petrona + Dancing Script (MIEL-like) | **Replace** with Cormorant Garamond (matches the brand’s social serif) + Manrope (matches the logo’s geometric capitals); hierarchy and scale kept |
| Animations | Hover image zoom, drawer slide, dropdown fade, dialog fade | **Keep**; add a reduced-motion-aware reveal, nav dropdown, gallery filter/lightbox, booking step transitions |
| Booking | Planity links on every “Réserver” | **Remove**; replace with phone, Instagram message and a request form that never claims a confirmed slot |
| E-commerce | Editorial “shop” page, no cart in use | **Remove**; replaced by “Nos marques” (in-salon brands) |
| Images | 57 self-hosted WebP stock photos (nails, cream interiors) | **Re-curate** around hair, Head Spa, nails, facial care, diagnosis, interiors; all labelled as illustrative |
| Metadata | MIEL titles, NailSalon JSON-LD, Paris address | **Replace** with Maison Minaé, `BeautySalon`, Rabat; site set to `noindex` until publication is authorised |
| Translations | FR / EN / RU | **Keep FR (default) + EN; remove RU** |
| Tests | `npm run check` (links, anchors, headings, alt, images, fonts) | **Extend** with a legacy-brand audit; add headless-browser end-to-end tests |

### MIEL Paris references found

`src/content/site.js` (name, Paris address, +33 phone, Planity, Google, Instagram, reviews), `src/content/services.js` (50 MIEL treatments in €), `src/content/i18n/*` (all copy), `src/content/images.js` (alt text), `src/templates/*` (logo “miel / Paris”, JSON-LD NailSalon), `src/public/favicon.svg` and `site.webmanifest` (“MIEL Paris”), `package.json` name, `README.md`, `docs/reference-audit.md` (historical — kept, it documents the design inspiration).

## 2. Preserve / modify / remove / add

**Preserve:** frame/section layout system, sticky chrome with announcement bar, centred desktop navigation, off-canvas mobile menu, language menu, hero composition (full-bleed image, bottom-left editorial block, corner detail), split layouts, hover zoom, FAQ accordion, booking band, four-column footer, sticky mobile booking bar, self-hosted images and fonts, QA script.

**Modify:** palette, typefaces, wordmark, favicon, all copy, hero, cards (into an editorial “universes” layout), gallery (filters + lightbox), FAQ (verified answers only), footer (Rabat details, hours), booking band, metadata and structured data, robots/sitemap.

**Remove:** Planity, Paris address, +33 numbers, euro prices, MIEL reviews and rating, trust bar, Russian locale, shop page, Dancing Script, Satoshi, Petrona.

**Add:** pages `/la-maison/`, `/prestations/`, five service pages, `/nos-marques/`, `/galerie/`, `/tarifs/`, `/reservation/`, `/contact/`, `/politique-de-confidentialite/`; nav dropdown for services; Head Spa signature section (dark, used once); haircare and diagnosis features; request-form booking journey; gallery lightbox; redirects from old routes; `docs/*` reports.

## 3. Route map

| New route | Replaces | Content |
| --- | --- | --- |
| `/` | `/` | Home |
| `/la-maison/` | `/le-studio/` | The Maison, approach, address |
| `/prestations/` | `/services/` | Five universes |
| `/prestations/coiffure/`, `/head-spa/`, `/onglerie/`, `/soins-visage/`, `/diagnostic/` | — | Dedicated service pages |
| `/nos-marques/` | `/shop/` | ORIBE, Tokio Inkarami, Esthemax (no online sales) |
| `/galerie/` | — | Filterable gallery |
| `/tarifs/` | — | Menu by category, « Tarif sur demande » |
| `/reservation/` | `/reserver/` | Phone, Instagram message, request form |
| `/contact/` | — | Address, phone, hours, map |
| `/politique-de-confidentialite/` | `/privacy-policy/` | Privacy |

English mirrors every route under `/en/`. Russian routes redirect to English.

## 4. Publication safety

- The build is `noindex` and `robots.txt` disallows crawling until `INDEXABLE=true` is set.
- `SITE_URL` must be set for canonical URLs, Open Graph and the sitemap (no domain is known yet).
- Every photograph is a licensed stand-in and is labelled as illustrative on the gallery and in the footer, until the Maison supplies its own.
