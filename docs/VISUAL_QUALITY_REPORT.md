# Maison Minaé — visual quality report

Screenshots: `docs/screenshots/before/` (MIEL-Paris-inspired site, checkpoint `dc8af1f`) and `docs/screenshots/after/` (Maison Minaé), full page, 1440 px (scaled 0.6) and 390 px. Captured headlessly with reduced motion so reveal animations do not hide content.

## 1. Before → after

| Area | Before | After |
| --- | --- | --- |
| Brand | “miel / Paris” script logo, nail studio, Paris 8e | “MAISON MINAÉ / BEAUTÉ ET BIEN-ÊTRE” spaced-capital wordmark echoing the official logo, Hay Riad, Rabat |
| Palette | Butter yellow `#fdf4c5`, ink brown `#3d2e1f` | Blush-white paper, warm ivory, sand, champagne accents, espresso; one dark section |
| Typography | Petrona caps headings, Satoshi body, Dancing Script | Cormorant Garamond (sentence case, italics, as in the Maison’s posts) + Manrope (spaced capitals, as in the logo) |
| Announcement | Yellow bar | Espresso bar: name, district, verified hours |
| Navigation | 4 links | La Maison · Nos prestations (editorial mega menu with five universes) · Nos marques · Galerie · Contact, plus “Réserver” |
| Hero | Interior photo, title “MIEL PARIS” + script line | Warm treatment-room photo, « L’art de révéler *votre beauté.* », staggered entrance |
| Services | Three identical nail cards | Five universes in an asymmetric 2 + 3 editorial grid with numbers |
| Signature | — | Dark Head Spa feature with the Maison’s own phrase as a pull quote |
| Haircare | — | ORIBE needs list, in-salon retail note (no partnership claim) |
| Diagnosis | — | Skin Analyzer + scalp analysis, four points |
| Gallery | Three nail photos | 12-photo filterable portfolio with lightbox, labelled illustrative |
| Reviews | Three Google excerpts | Omitted: no verified reviews |
| Booking | Planity links | Phone, Instagram message, five-step request that never claims a confirmed slot |
| Footer | Paris address, +33 | Rabat address, phone, hours, Instagram, services, privacy |

## 2. What was preserved

Frame/section grid, sticky two-part header, centred desktop navigation, off-canvas mobile menu, language selector, full-bleed hero with bottom-left editorial block and corner detail, image/text splits, hover zoom on photos, hairline-ruled FAQ, booking band, four-column footer, mobile booking bar, self-hosted fonts and images, generous section rhythm (now 112 px).

## 3. Refinement passes

| Pass | Finding | Change |
| --- | --- | --- |
| 1 | Diagnosis photo (woman from behind with a red scarf) did not read as skin analysis | Replaced with a gloved hand dropping serum on skin |
| 1 | Manicure photo appeared twice on the home page | Experience trio uses the arched niche instead |
| 1 | Stylist wearing a face mask looked clinical | Photo removed from the site |
| 1 | Gallery of 18 left a ragged last row | Curated to 12 (complete rows at 4, 3 and 2 columns) |
| 1 | Service pages reused the same facial photos | Each universe now has its own photo set; single extra photo shown wide |
| 2 | 390 / 375 / 320 px: “Offert avec les soins capillaires” and long buttons caused sideways scroll | Prices and buttons wrap on small screens; grid children can shrink |
| 2 | Hovering then clicking the services caret closed the menu | Click right after a hover-open keeps it open |
| 3 | Three booking buttons on the first phone screen | Sticky bar appears only after the first screen |
| 3 | Public CSS comment named the previous brand | Comment points to the docs instead |

## 4. Scoring (evidence-based)

The rubric from the brief. Unverified information is not counted as present.

| Criterion | Max | Score | Evidence and deductions |
| --- | --- | --- | --- |
| Brand identity adaptation | 15 | 12 | Name, tagline, baseline, palette from the logo, typography matching the Maison’s posts. −3: no official logo file, so a typeset wordmark stands in. |
| Premium visual design | 20 | 18 | Editorial asymmetry, restrained dark section, consistent hairlines and spacing (screenshots). −2: still to be judged with real photography. |
| Typography and composition | 10 | 9 | Two-family system, italic accents, balanced headings at every width. −1: wordmark tracking may need adjusting to the real logo. |
| Photography and art direction | 10 | 6 | Coherent warm stand-ins, no repeats within a page, labelled illustrative. −4: none of it shows the Maison. |
| Service content accuracy | 15 | 14 | Every published service, brand and fact has a source; nothing invented. −1: catalogue incomplete until the menu is supplied. |
| Animations and interactions | 5 | 5 | Hero entrance, reveals, mega menu, lightbox, FAQ, booking steps; reduced motion respected (e2e). |
| Responsive experience | 10 | 10 | 28 pages × 9 viewports pass with no overflow, broken image or console error (e2e). |
| Functional completeness | 10 | 8 | Navigation, filters, lightbox, booking request, deep links, redirects all tested. −2: no backend for requests (by design, until a channel is configured); no legal-notice page yet. |
| Technical quality and SEO | 5 | 4 | Static, zero-dependency, self-hosted assets, BeautySalon data, unique titles and descriptions. −1: canonical, sitemap and indexing wait for the domain and authorisation. |
| **Total** | **100** | **86** | |

**Why not 95:** the remaining points depend on material only the Maison can supply: the logo, its own photography, the price list, the domain and its legal details. With those in place (see `MISSING_BUSINESS_INFORMATION.md`), the expected score is about 96, without changing the design.
