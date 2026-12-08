# Maison Minaé — missing business information

Everything below is needed from the owner before public launch. Until then, the site shows nothing that depends on it (no invented values), and it stays `noindex`.

## Needed before launch

| # | Information | Where it goes | Current behaviour |
| --- | --- | --- | --- |
| 1 | **Approval to publish** (owner authorisation for the site, texts and brand use) | — | Site is `noindex`, `robots.txt` disallows crawling |
| 2 | **Official logo file** (vector) | `logo()` in `src/templates/components.js`, favicon | Typeset wordmark + monogram favicon |
| 3 | **Photographs of the Maison** | `src/content/images.js` | Licensed stand-ins, labelled as illustrative |
| 4 | **Service menu with prices (MAD) and durations** — the Instagram “La Carte” story (login required) | `src/content/services.js` (`price`, `duration`) | « Tarif sur demande » on every service |
| 5 | **Hair services list** (cut, brushing, colour, balayage…?) | `services.js`, category `coiffure` | One “Coiffure” row: details on request |
| 6 | **Nail services list** (semi-permanent, gel, extensions, nail art…?) | `services.js`, category `onglerie` | Manicure and pedicure only |
| 7 | **Facial menu** (other protocols besides Esthemax Hydrojelly?) | `services.js`, category `soins-visage` | Esthemax facial only |
| 8 | **Website domain** | `SITE_URL` at build time | Canonical, Open Graph image and sitemap omitted |
| 9 | **Legal information** (company name, legal form, ICE, RC, registered address) for the legal notice | New “Mentions légales” page | No legal-notice page |
| 10 | **Privacy policy review** (Law 09-08, CNDP declaration if required) | `privacy` in `src/content/i18n/*.js` | Draft policy based on how the site works |
| 11 | **Approval of editorial copy** (hero line « L’art de révéler votre beauté. » and section texts are proposals) | `src/content/i18n/fr.js`, `en.js` | Proposed copy, factual claims sourced |

## Useful, not blocking

| # | Information | Effect when supplied |
| --- | --- | --- |
| 12 | WhatsApp Business number, if any | Enable `site.booking.whatsapp` and a WhatsApp button |
| 13 | Email address | Contact page, privacy policy, optional booking endpoint |
| 14 | Online booking tool (if one is adopted) | `site.booking.externalUrl`; the request form can stay or be replaced |
| 15 | A form endpoint (e.g. Formspree) to receive requests directly | `BOOKING_ENDPOINT`; adds “Envoyer la demande” |
| 16 | Payment methods accepted | FAQ answer |
| 17 | Cancellation / modification policy | FAQ answer |
| 18 | Authorised client reviews (or permission to quote Google reviews) with rating source | Re-enable the reviews section (`site.reviews`) |
| 19 | Team presentation (names, roles, photos — with consent) | Optional La Maison section |
| 20 | ORIBE range names (if the Maison wants them published) | Nos marques page |
| 21 | Opening date / story of the Maison | La Maison page |
| 22 | Arabic version wanted? | Adds an RTL locale (architecture supports more locales) |
| 23 | Parking, floor, accessibility details | Contact page |

## Verified facts in use (for reference)

Name, tagline, logo baseline, Hay Riad / Rabat, address from the owner-linked Maps place, phone 05 37 56 50 88, hours 7/7 09:30–19:30, booking by phone or Instagram message, and the services and brands listed in [SERVICE_INVENTORY.md](SERVICE_INVENTORY.md). Sources: [BRAND_AUDIT.md](BRAND_AUDIT.md).
