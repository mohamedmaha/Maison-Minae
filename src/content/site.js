// Maison Minaé — business facts. Each value records where it was verified.
// Sources (checked 2026-12-07): A = Instagram @maisonminae.ma (bio and captions),
// A2 = Google Maps place linked from that bio. See docs/BRAND_AUDIT.md.
import { env } from './env.js';
import '../assets/js/booking-rules.js'; // defines globalThis.MinaeBooking (shared with the browser)

const Booking = globalThis.MinaeBooking;

export const site = {
  name: 'Maison Minaé', // A: display name, logo
  tagline: { fr: 'Notre expertise au service de votre beauté', en: 'Our expertise, devoted to your beauty' }, // A: bio (FR is official)
  baseline: { fr: 'Beauté et bien-être', en: 'Beauty & wellbeing' }, // A: logo baseline

  // Production settings come from the environment, never guessed (validated in env.js):
  //   SITE_URL=https://example.ma INDEXABLE=true npm run build
  url: env.siteUrl,
  indexable: env.indexable,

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

  // Single source of truth for opening hours (A: bio « Ouvert 7j/7, de 9h30 à 19h30 »).
  // Displays, structured data and booking slots are all generated from these values.
  hours: {
    timeZone: 'Africa/Casablanca', // authoritative business time zone (DST/Ramadan handled by Intl)
    days: [1, 2, 3, 4, 5, 6, 7], // ISO weekdays, Monday = 1
    opens: '09:30',
    closes: '19:30'
  },

  // Appointment *requests* (preferences, never availability). These are configuration
  // choices, not published by the Maison: confirm them with the owner.
  bookingRules: {
    interval: 30, // minutes between selectable preferred times
    lastRequest: '19:00', // latest selectable preferred start time (not assumed = closing time)
    maxDaysAhead: 90, // how far ahead a request can be prepared
    leadMinutes: 0 // minimum minutes between "now" and a preferred time today
  },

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
    requestEndpoint: env.bookingEndpoint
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

// ---------- Hours & booking configuration (single source of truth) ----------

/** Everything the booking rules need, passed to the browser as JSON. */
export const bookingConfig = () => ({ ...site.hours, ...site.bookingRules });

// Fail the build on an impossible configuration rather than shipping wrong slots.
const configErrors = Booking.validateConfig(bookingConfig());
if (configErrors.length) throw new Error(`Invalid hours/booking configuration in src/content/site.js: ${configErrors.join('; ')}`);

/** "09:30" → "9h30" (fr) or "9:30 am" (en). */
export function timeLabel(hhmm, locale) {
  const [h, m] = hhmm.split(':').map(Number);
  if (locale === 'fr') return `${h}h${String(m).padStart(2, '0')}`;
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

const DAY_NAMES = {
  fr: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
};

/** Which days the Maison opens, in words ("7j/7", "du lundi au samedi", …). */
export function daysText(locale) {
  const days = [...site.hours.days].sort((a, b) => a - b);
  if (days.length === 7) return locale === 'fr' ? '7j/7' : '7 days a week';
  const names = DAY_NAMES[locale];
  const contiguous = days.every((d, i) => i === 0 || d === days[i - 1] + 1);
  if (contiguous && days.length > 2) return locale === 'fr' ? `du ${names[days[0] - 1]} au ${names[days.at(-1) - 1]}` : `${names[days[0] - 1]} to ${names[days.at(-1) - 1]}`;
  return days.map((d) => names[d - 1]).join(', ');
}

/** Long form for running text: "7 jours sur 7" / "7 days a week" (or the day list). */
export const daysLong = (locale) => (site.hours.days.length === 7 ? (locale === 'fr' ? '7 jours sur 7' : '7 days a week') : daysText(locale));

/** "Ouvert 7j/7, de 9h30 à 19h30" / "Open 7 days a week, 9:30 am – 7:30 pm". */
export function hoursText(locale) {
  const { opens, closes } = site.hours;
  return locale === 'fr'
    ? `Ouvert ${daysText('fr')}, de ${timeLabel(opens, 'fr')} à ${timeLabel(closes, 'fr')}`
    : `Open ${daysText('en')}, ${timeLabel(opens, 'en')} – ${timeLabel(closes, 'en')}`;
}

/** Preferred-time options for the booking form, generated from the configuration. */
export const bookingSlots = () => Booking.slotsFor(bookingConfig());

/** Address on one line, e.g. for structured data and the footer. */
export const fullAddress = () => `${site.address.line1}, ${site.address.line2}, ${site.address.district}, ${site.address.postalCode} ${site.address.city}`;
