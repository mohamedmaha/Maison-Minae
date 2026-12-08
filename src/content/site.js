// Maison Minaé — business facts. Each value records where it was verified.
// Sources (checked 2026-12-07): A = Instagram @maisonminae.ma (bio and captions),
// A2 = Google Maps place linked from that bio. See docs/BRAND_AUDIT.md.

export const site = {
  name: 'Maison Minaé', // A: display name, logo
  tagline: { fr: 'Notre expertise au service de votre beauté', en: 'Our expertise, devoted to your beauty' }, // A: bio (FR is official)
  baseline: { fr: 'Beauté et bien-être', en: 'Beauty & wellbeing' }, // A: logo baseline

  // Production settings come from the environment, never guessed:
  //   SITE_URL=https://example.ma INDEXABLE=true npm run build
  url: (process.env.SITE_URL || '').replace(/\/$/, ''),
  indexable: process.env.INDEXABLE === 'true',

  phone: '+212537565088', // A: bio « Réservations au 05 37 56 50 88 »
  phoneDisplay: '05 37 56 50 88',
  phoneIntl: '+212 5 37 56 50 88',

  address: {
    // A2: “Maison Minaé, Magasin n°11, Angle des rues Al Hodal et Ananas, Bâtiment B, Rabat 10000”
    line1: 'Magasin n°11, Bâtiment B',
    line2: 'Angle des rues Al Hodal et Ananas',
    district: 'Hay Riad', // A: bio
    city: 'Rabat',
    postalCode: '10000',
    country: 'MA'
  },

  hours: { opens: '09:30', closes: '19:30', days: 'all' }, // A: bio « Ouvert 7j/7, de 9h30 à 19h30 »
  timezone: 'Africa/Casablanca',

  links: {
    instagram: 'https://www.instagram.com/maisonminae.ma/',
    instagramHandle: '@maisonminae.ma',
    instagramMessage: 'https://ig.me/m/maisonminae.ma', // A: « Réservation par téléphone ou message privé »
    maps: 'https://maps.app.goo.gl/f4vYJQLeh5hVUxte9' // A: link in bio → A2
  },

  // Booking channels. Only verified ones are enabled.
  booking: {
    phone: true, // verified
    instagram: true, // verified (private message)
    whatsapp: null, // not verified: the published number is a landline
    externalUrl: null, // no online booking platform found
    // Optional: a form endpoint the owner configures (e.g. Formspree). When null, the
    // request form prepares a message the visitor sends by Instagram or reads by phone.
    requestEndpoint: process.env.BOOKING_ENDPOINT || null
  },

  // Photography on the site is licensed stand-in imagery until the Maison supplies its own.
  imagery: 'illustrative',

  // No customer reviews have been verified, so the reviews section is not rendered.
  reviews: [],

  year: 2026
};

export const locales = ['fr', 'en'];
export const defaultLocale = 'fr';

// Route keys → path (French slugs in every language; English is prefixed /en).
export const routes = {
  home: '/',
  maison: '/la-maison/',
  prestations: '/prestations/',
  coiffure: '/prestations/coiffure/',
  'head-spa': '/prestations/head-spa/',
  onglerie: '/prestations/onglerie/',
  'soins-visage': '/prestations/soins-visage/',
  diagnostic: '/prestations/diagnostic/',
  marques: '/nos-marques/',
  galerie: '/galerie/',
  tarifs: '/tarifs/',
  reservation: '/reservation/',
  contact: '/contact/',
  privacy: '/politique-de-confidentialite/'
};

// Old MIEL-era paths → new route keys (rendered as redirects).
export const legacyRoutes = {
  '/services/': 'prestations',
  '/le-studio/': 'maison',
  '/shop/': 'marques',
  '/reserver/': 'reservation',
  '/privacy-policy/': 'privacy'
};

export function localePath(locale, route, hash = '') {
  const path = routes[route] ?? route;
  const prefix = locale === defaultLocale ? '' : `/${locale}`;
  return `${prefix}${path}${hash}`;
}

/** Address on one line, e.g. for structured data and the footer. */
export const fullAddress = () => `${site.address.line1}, ${site.address.line2}, ${site.address.district}, ${site.address.postalCode} ${site.address.city}`;
