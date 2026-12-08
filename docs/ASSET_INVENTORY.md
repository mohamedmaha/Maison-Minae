# Maison Minaé — asset inventory

Status key: **Licensed stand-in** = freely licensed, may be used, but does not show Maison Minaé. **Needed from the Maison** = must be supplied by the owner before launch.

No Instagram asset (photo, video, logo) has been copied, downloaded into the project or hotlinked.

## Brand assets

| Asset | Current state | Status | Action |
| --- | --- | --- | --- |
| Official logo (lotus + “MAISON MINAÉ” + “BEAUTÉ ET BIEN-ÊTRE”) | Not available as a file. The site uses a **typeset wordmark** in Manrope (`logo()` in `src/templates/components.js`) that echoes the logo’s spaced capitals, **without the lotus** so the official mark is not redrawn | Needed from the Maison | Supply the vector logo (SVG or AI/PDF); replace `logo()` with it |
| Favicon | Monogram “M” in a champagne ring on blush (`src/public/favicon.svg`), generated for this site | Provisional | Replace with the official lotus mark once supplied |
| Colour palette | Derived from the logo (blush white `#FEF8F8`, champagne line) and the brief’s provisional palette | Provisional | Confirm with the brand guidelines, if any |
| Typography | Cormorant Garamond + Manrope (Google Fonts, SIL Open Font License), self-hosted in `src/assets/fonts/` | Licensed | Confirm, or supply the brand fonts if they exist |
| Icons | Lucide icon paths (ISC licence) | Licensed | — |

## Photography (all licensed stand-ins)

Source: Unsplash, [Unsplash License](https://unsplash.com/license) (free commercial use, no attribution required). Files are self-hosted in `src/public/images/` as WebP; registry and alt text in `src/content/images.js`. The site labels them as illustrative (gallery note and footer).

| Key | Unsplash photo ID | Shows | Used on |
| --- | --- | --- | --- |
| `maisonLounge` | 1693578538512-fc66f318c833 | Treatment room, wood panelling, rounded armchairs | Home hero, Open Graph image, contact hero, Head Spa page, gallery |
| `maisonArch` | 1719760518176-e124a5bcd025 | Cream room with arches | Home (La Maison), La Maison hero, contact |
| `maisonVanity` | 1750036015902-c6f5ebca924e | Arched mirror, wood, marble, plants | Home (experience), La Maison, gallery |
| `maisonFlowers` | 1741308478105-be6d989f3b19 | Bowl of white flowers | Home (experience) |
| `maisonNiche` | 1676536162793-faa565d976d4 | Arched niche with polish bottles | Home (experience), Nos marques hero |
| `hairWaves` | 1638064432648-bc2f9a91b06b | Stylist shaping long waves | Coiffure hero and card, Prestations hero, gallery |
| `hairBlowdry` | 1580618672591-eb180b1a973f | Blow-dry with round brush | Coiffure page, gallery |
| `hairPortrait` | 1682450285233-1fb10d4a4616 | Wavy hair portrait | Home (haircare), Coiffure page, gallery |
| `headspaRelax` | 1709316010508-6c86856540e4 | Client relaxing at a basin | Head Spa hero and card, gallery |
| `headspaWash` | 1717160675489-7779f2c91999 | Scalp care at basin, blue light | Home (signature), Head Spa page, gallery |
| `headspaBasin` | 1793998370304-3308275bc99c | Shampoo and scalp massage | Diagnostic page |
| `facialMask` | 1570172619644-dfd03ed5d881 | Mask applied with a brush | Soins visage hero and card, gallery |
| `facialTouch` | 1731514771613-991a02407132 | Facial massage | Soins visage page |
| `facialGel` | 1647004692483-c5d942fe1137 | Face mask in treatment room | Soins visage page, gallery |
| `diagSkin` | 1552256031-811fa8f0a7b1 | Gloved hand, drop of serum on skin | Diagnostic hero and card, home (diagnosis) |
| `nailsSalon` | 1632345031435-8727f6897d53 | Manicure in progress | Onglerie hero and card, gallery |
| `nailsDark` | 1747095502856-ce86ee935741 | Dark polished nails | Onglerie page, gallery |
| `nailsNude` | 1610992015762-45dca7fa3a85 | Pale pink nails | Onglerie page |
| `nailsPearl` | 1607779097040-26e80aa78e66 | Pearly nails | Gallery |
| `pedicure` | 1668237150532-945907c2450d | Pedicure | Onglerie page |

## Photography needed from the Maison (priority order)

1. Exterior / entrance (Magasin n°11, Bâtiment B) — replaces `maisonLounge` as hero and contact image.
2. Interior wide shots: reception, hair stations, Head Spa station (brass halo seen on Instagram), treatment room, nail stations.
3. Head Spa in use (authorised client or model).
4. Hair results (authorised clients or models), including ORIBE and Tokio Inkarami rituals.
5. Nails: manicure, pedicure, cat-eye finish.
6. Facial: Esthemax Hydrojelly treatment.
7. Skin Analyzer in use.
8. ORIBE product shelf at the Maison (for Nos marques, if the brand allows product photography).

Format: landscape and portrait originals, at least 2560 px on the long side. To use them, put each file under a registry key in `src/content/images.js` (see README, “Replacing photography”).

## Third-party trademarks mentioned

ORIBE, Tokio Inkarami, Esthemax and Hydrojelly® are named only to describe products used at the Maison, as the Maison does on Instagram. No brand logo is reproduced, and no partnership or reseller status is claimed. The Nos marques page carries a trademark notice.
