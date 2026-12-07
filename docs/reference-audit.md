# MIEL Paris — Reference audit

Source: https://mielparis.fr/ — inspected in a real browser on 3 December 2026 (rendered DOM, computed styles, live interactions).
This document is the specification the rebuild follows. Values are measured, not guessed, unless marked *derived*.

## 1. Access log

| Area | Status |
| --- | --- |
| Home, Services, Le studio, Shop (“La sélection MIEL”), Réserver, Privacy policy | Inspected at 1440×900 (full scroll, computed styles) |
| EN variant (`?lang=en`) | Inspected. Same routes, translated copy. Some blocks (FAQ heading, “Parlons de votre soin”) stay in French on the reference. |
| RU variant (`?lang=ru`) | Exists (language switcher). Not crawled in depth. |
| Tablet 1024×768 | Inspected: hamburger header, off-canvas drawer opened and measured. |
| Mobile (390×844, mobile UA) | **Blocked**: the site served a “Confirm you are human” bot check (HTTP 403). Not bypassed. Mobile behaviour below comes from the site's own media-query rules, read from its stylesheets. |
| Product detail pages, cart | None exist. The shop page is editorial (no products); a cart drawer is present in markup but unused. |
| Booking | Every “Réserver” goes to `/reserver/?service=…`, which hands off to Planity (`planity.com/miel-paris-manucure-75008`). No on-site checkout. |

## 2. Routes

| Route | Sections, in order |
| --- | --- |
| `/` | Hero · centered intro · “La carte des soins” 3 cards · trust bar · studio split · 3-up gallery + Instagram link · reviews (pale) · FAQ · booking band |
| `/services/` | Centered intro + anchor chips · pale 3-up gallery · treatment menu (5 collapsible sets) · trust bar · FAQ · booking band |
| `/le-studio/` | Split (image left, copy + numbered list) · pale 4-up gallery · “Nous rendre visite” (`#venir`) details + facade image · reviews · booking band |
| `/shop/` | Split (image left, copy, CTA → WhatsApp) · pale 4-up gallery with captions + CTA · trust bar · booking band |
| `/reserver/` | Centered intro + “Ouvrir directement Planity” · treatment menu · trust bar · FAQ |
| `/privacy-policy/` | Page intro + short legal paragraphs · booking band |

Global chrome on every page: announcement bar, sticky header, footer, off-canvas menu (<1100px), welcome modal (first visit), cookie banner, sticky booking bar (<1024px).

## 3. Colour tokens (from `:root`)

| Token | Hex | Use |
| --- | --- | --- |
| ink | `#3d2e1f` | Text, primary button bg |
| muted | `#6b5843` | Body copy, eyebrows, meta |
| paper | `#fffdf7` | Page bg, header bg |
| yellow | `#fdf4c5` | Announcement bar, secondary buttons |
| pale | `#f7efd4` | Alternating section bg, trust bar, chips |
| gulsopp | `#fdecc4` | Menu set summary bar |
| line | `#e8d9c0` | Hairlines and borders |
| honey | `#d5ab72` | Dropdown hover border |
| caramel | `#be8b49` | Review stars, link underline accent |
| overlay | `rgba(45,32,22,.55)` | Modal overlay, mobile hero gradient |
| photo shade | `rgba(45,32,22,.32)` | Hero image shade |

No gradients on desktop, no shadows except a faint one on the language menu. Radius is 2px throughout.

## 4. Typography

Three families: **Satoshi** (body/UI, variable 300–900), **Kefa III** (headings, a commercial serif self-hosted by the site), **Dancing Script** (single script line in the hero).

| Role | Family | Size / line-height | Details |
| --- | --- | --- | --- |
| Hero H1 | Kefa | 76 / 1.08 | uppercase, ls .01em, white. Mobile 49px |
| Hero script | Dancing Script 500 | 39 / 1.2 | mt 8. Mobile 32px |
| Section title | Kefa | 42 / 1.15 | uppercase, ls .01em, mb 18 |
| Card title | Kefa | 24 / 1.33 | uppercase, ls .025em, mb 10 |
| Review quote | Kefa | 21 / 1.5 | sentence case |
| FAQ question | Kefa | 20 / 1.5 | sentence case |
| Footer tagline | Kefa | 22 / 1.35 | |
| Footer column title | Kefa | 18 | uppercase, ls .025em |
| Menu set title | Kefa | 16.8 | uppercase, ls .08em |
| Menu item name | Kefa | 16 / 1.35 | uppercase, ls .025em |
| Eyebrow | Satoshi 400 | 12 / 1.5 | uppercase, ls .14em, muted, mb 14 |
| Section copy | Satoshi 400 | 16 / 1.65 | muted, max 672 |
| Nav link | Satoshi 500 | 12 | uppercase, ls .12em |
| Button | Satoshi 500 | 12 | ls .04em, padding 13×25, 1px border |
| Text link CTA | Satoshi 500 | 14 | underline, offset 3px, ↗ glyph |
| Announcement | Satoshi 400 | 12 | ls .04em |
| Meta / captions | Satoshi 400 | 10–13 | muted |

## 5. Layout and spacing

- Two containers coexist:
  - **Frame**: max-width 1280, horizontal padding 5% of viewport. Used by header, hero content, trust bar and reviews.
  - **Section**: padding 92px 48px, inner max-width 1400. Used by everything else.
- Section rhythm: 92px vertical (56px under 768px). Booking band 65px (48px mobile).
- Header: 33px announcement + 96px bar = 129px sticky chrome. Grid: logo | centered nav (gap 28) | language + CTA (gap 10).
- Hero: full-bleed image, about 670px tall at 900px viewport height; content anchored bottom-left with 70px padding; address bottom-right.
- Cards: 3 columns, gap 28, image 3:4, 18px below image.
- Gallery: 3 or 4 columns, gap 16, image 3:4.
- Split: 2 equal columns, gap 48, image 4:5, copy vertically centered.
- Trust bar: 4 columns, gap 26, 23px line icons (Lucide set), 38px vertical padding.
- Reviews: header row (intro max 576 · link), 3 columns gap 40, each with top hairline and 22px padding.
- FAQ: list max 760 centered, hairline under each item, 20px summary padding, +/− marker.
- Treatment menu: white set with hairline border, `#fdecc4` summary bar; item rows are a grid (copy · duration/price · Réserver button) with 16×22 padding and a top hairline.
- Footer: 4 columns (1.2fr 1fr 1fr 1fr), gap 32, bottom bar with hairline.

## 6. Breakpoints (from the reference stylesheet)

| Query | Change |
| --- | --- |
| ≤1099 | Desktop nav hidden; hamburger left, logo centered (96px), language + compact CTA right |
| ≤1023 | Trust bar 2 columns; sticky booking bar fixed at bottom |
| ≤899 | Split, cards → 1 column; gallery → 2 columns; footer → 1 column |
| ≤767 | Section padding 56/20; hero = 100svh − 174 (460–690), bottom gradient instead of flat shade, H1 49px, address hidden; reviews stack |
| ≤640 | Language toggle shows icon only |
| ≤479 | Header CTA loses its arrow, 9×12 padding |

## 7. Interactions and motion

The reference motion is restrained, and the rebuild keeps it that way:

- Nav links: opacity → .7 on hover.
- Buttons: opacity → .88 on hover. Secondary (yellow) buttons flip to white on hover.
- Service card: image scales to 1.03 over .45s on hover.
- Language selector: bordered toggle (globe · code · caret); menu fades and slides in on hover, focus or click; caret rotates 180°.
- Off-canvas drawer: 400px panel slides from the left (transform .3s); black overlay at .45; body scroll locked. Contents: logo, close, Réserver/Boutique buttons, 6 links, FR / EN / RU.
- FAQ and treatment menu use native `<details>` with +/− and chevron markers.
- Welcome modal on first visit: split image/text, “Échanger avec le studio” goes to WhatsApp.
- No scroll-triggered reveal animations and no page transitions on the reference.

## 8. Rebuild decisions

- **Fonts**: Satoshi (Fontshare, free licence) and Dancing Script (OFL) are used as on the reference. Kefa III is commercial and is not reused; the closest free serif is substituted (see `src/assets/css/tokens.css`).
- **Photography**: the brand's photos are not reused. Freely licensed Unsplash photos stand in, all listed in `src/content/images.js` so they can be swapped for the brand's own.
- **Copy**: section copy is newly written in the same voice. Facts (address, phone, services, durations, prices, review excerpts and rating, links) match the reference as checked on 3 December 2026.
- **Logo**: typeset wordmark, not the brand's artwork.
- **Cookie banner**: omitted, because the rebuild sets no cookies and loads no analytics. Add consent before adding any tracking.
- **Languages**: path-based (`/`, `/en/`, `/ru/`) instead of `?lang=`, so each language has its own crawlable URL with `hreflang`.
