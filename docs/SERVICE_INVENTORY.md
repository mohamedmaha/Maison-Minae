# Maison Minaé — service inventory

Source of the catalogue on the site: `src/content/services.js`. Only rows marked **Verified** are published. Prices and durations: none published by the Maison in accessible sources, so every service shows « Tarif sur demande ».

Post references are Instagram short codes on [@maisonminae.ma](https://www.instagram.com/maisonminae.ma/) (`/p/<code>/` or `/reel/<code>/`).

## Published (verified)

| ID | Category | Service | Evidence | Price / duration |
| --- | --- | --- | --- | --- |
| `coiffure` | Coiffure & soins capillaires | Coiffure (styling; detailed menu on request) | `Dgn42gFCKCi` “Hair the Minaé way” (6 Dec); reel `Dgigc3EMO38` shows blow-drying | On request |
| `soin-tokio-inkarami` | Coiffure & soins capillaires | Soin capillaire Tokio Inkarami — deep repair with keratins and fullerenes | reel `Dgigc3EMO38` (4 Dec) | On request |
| `soins-oribe` | Coiffure & soins capillaires | Soins capillaires ORIBE — five ranges by need: repair, shine, strengthening, colour protection, scalp balance | `DgVSgI2CEBS` (29 Nov), reel `DgVR-OPoPdF` (29 Nov) | On request |
| `head-spa` | Head Spa | Head Spa — scalp care and relaxation ritual | `DgLcV6piLIG` (25 Nov), `DgKss4KoaDu` (25 Nov), reel `DgKm25coR_j` (25 Nov) | On request |
| `manucure` | Onglerie | Manucure, including cat-eye finish | `DgCkr3wCAc7` (22 Nov); reel `Dgnmv97MD9C` (6 Dec) | On request |
| `pedicure` | Onglerie | Pédicure | `DgCjoZzomU1` (22 Nov): offer “à l’exception de la manucure et de la pédicure” | On request |
| `soin-visage-esthemax` | Soins du visage | Soin visage Esthemax au masque Hydrojelly® | reel `Df-PH3HoGg2` (20 Nov) | On request |
| `analyse-de-peau` | Diagnostic beauté | Analyse de peau au Skin Analyzer — hydration, pores, wrinkles, pigmentation, sebum, imperfections | `DgFk2OGiMGb` (23 Nov) | On request |
| `diagnostic-capillaire` | Diagnostic beauté | Diagnostic personnalisé avec analyse du cuir chevelu — offered with every hair treatment | reel `Dgigc3EMO38` (4 Dec) | Included with hair treatments (as stated) |

## Products (in-salon)

| Brand | What is stated | Evidence |
| --- | --- | --- |
| ORIBE | Five ranges selected by the Maison, “disponibles en soins au salon et à la vente” | `DgVSgI2CEBS`, `DgVR-OPoPdF` |
| Tokio Inkarami | Used for the in-salon repair treatment; tags `@tokioinkarami_maroc` | `Dgigc3EMO38` |
| Esthemax | Facial with the Hydrojelly® mask | `Df-PH3HoGg2` |

No online sales are stated anywhere, so the site has no shop, cart or checkout.

## Proposed in the brief, not verified (excluded)

| Proposed | Status |
| --- | --- |
| Haircut, brushing as named services, colouring, balayage, hair repair as a separate service | Not individually shown; the coiffure page invites requests instead of listing them |
| Scalp cleansing, head massage (as separate items) | Only “Head Spa” is named |
| Nail polish, semi-permanent, gel, extensions, nail art | Not shown (cat-eye finish only) |
| Cleansing, hydration, radiance facials (as separate items) | Only the Esthemax Hydrojelly facial is named |
| Personalised beauty routines, skincare recommendations | Not stated beyond “soins ciblés, personnalisés” |

To publish any of these, add the service in `src/content/services.js` with `verification: 'verified'` and its source.
