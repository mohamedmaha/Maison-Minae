// Business facts. Everything here was checked against mielparis.fr on 2026-12-03.
// Re-verify before launch: rating and review count change over time.
export const site = {
  name: 'MIEL Paris',
  url: 'https://mielparis.fr',
  email: 'hello@mielparis.com',
  phone: '+33673295307',
  phoneDisplay: '+33 6 73 29 53 07',
  address: {
    street: '79 boulevard de Courcelles',
    postalCode: '75008',
    city: 'Paris',
    district: 'Paris 8e',
    country: 'FR'
  },
  links: {
    planity: 'https://www.planity.com/miel-paris-manucure-75008',
    instagram: 'https://www.instagram.com/mielparis8/',
    whatsapp: 'https://wa.me/33673295307',
    google: 'https://www.google.com/maps?cid=15306290834417246055'
  },
  rating: {
    value: 5.0,
    count: 23,
    checkedOn: '2026-12-03'
  },
  // Short excerpts of public Google reviews, attributed as on the reference site.
  reviews: [
    {
      author: 'Allie Goodbun',
      quote: 'Such a clean and beautiful salon!!! I couldn’t recommend booking an appointment here more!',
      date: '2026-12'
    },
    { author: 'Hoora Kahi', quote: 'Such an adorable little nail salon in Paris!', date: '2026-12' },
    { author: 'Samar Jalali', quote: 'Best nail care', date: '2026-12' }
  ],
  year: 2026
};

export const locales = ['fr', 'en', 'ru'];
export const defaultLocale = 'fr';

// Route keys -> path (same slugs in every language, prefixed for en/ru).
export const routes = {
  home: '/',
  services: '/services/',
  studio: '/le-studio/',
  shop: '/shop/',
  booking: '/reserver/',
  privacy: '/privacy-policy/'
};

export function localePath(locale, route, hash = '') {
  const path = routes[route] ?? route;
  const prefix = locale === defaultLocale ? '' : `/${locale}`;
  return `${prefix}${path}${hash}`;
}
