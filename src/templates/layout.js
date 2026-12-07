import { site, locales, defaultLocale, localePath } from '../content/site.js';
import { img, ogImage } from '../content/images.js';
import { esc, icon, menuIcon, link, cta, logo } from './components.js';

const navItems = (t, locale) => [
  { key: 'services', href: localePath(locale, 'services'), label: t.ui.nav.services },
  { key: 'studio', href: localePath(locale, 'studio'), label: t.ui.nav.studio },
  { key: 'shop', href: localePath(locale, 'shop'), label: t.ui.nav.shop },
  { key: 'find', href: localePath(locale, 'studio', '#venir'), label: t.ui.nav.find }
];

const current = (isCurrent) => (isCurrent ? ' aria-current="page"' : '');

function langSwitch(t, locale, route, dicts) {
  const items = locales
    .map((code) => {
      const d = dicts[code];
      const href = route ? localePath(code, route) : localePath(code, 'home');
      return `<li><a href="${href}" hreflang="${code}" lang="${code}"${code === locale ? ' aria-current="true"' : ''}><span aria-hidden="true">${d.label}</span><span class="visually-hidden">${esc(d.name)}</span></a></li>`;
    })
    .join('');
  return `<div class="lang" data-lang>
    <button class="lang__toggle" type="button" aria-expanded="false" aria-controls="lang-menu" aria-label="${esc(t.ui.language)} : ${esc(t.name)}">
      ${icon('globe', { size: 14, stroke: 1.6 })}<span class="lang__current" aria-hidden="true">${t.label}</span>${icon('chevron', { size: 12, stroke: 2, className: 'lang__caret' })}
    </button>
    <ul class="lang__menu" id="lang-menu">${items}</ul>
  </div>`;
}

function header(t, locale, route, dicts) {
  const nav = navItems(t, locale)
    .map((item) => `<li><a href="${item.href}"${current(item.key === route)}>${esc(item.label)}</a></li>`)
    .join('');
  return `<div class="chrome" data-chrome>
    <p class="announcement">${esc(t.ui.announcement)}</p>
    <header class="header">
      <div class="header__inner frame">
        <button class="header__toggle" type="button" data-drawer-open aria-controls="drawer" aria-expanded="false" aria-label="${esc(t.ui.menuOpen)}">${menuIcon()}</button>
        <div class="header__logo">${logo(t, locale)}</div>
        <nav class="header__nav" aria-label="${esc(t.ui.mainNav)}"><ul>${nav}</ul></nav>
        <div class="header__end">
          ${langSwitch(t, locale, route, dicts)}
          ${cta(t, { href: localePath(locale, 'booking'), label: t.ui.book, shortLabel: t.ui.bookShort, className: 'header__cta' })}
        </div>
      </div>
    </header>
  </div>`;
}

function drawer(t, locale, route, dicts) {
  const items = [
    { key: 'home', href: localePath(locale, 'home'), label: t.ui.home },
    { key: 'services', href: localePath(locale, 'services'), label: t.ui.nav.servicesLong },
    { key: 'studio', href: localePath(locale, 'studio'), label: t.ui.nav.studio },
    { key: 'shop', href: localePath(locale, 'shop'), label: t.ui.nav.shop },
    { key: 'find', href: localePath(locale, 'studio', '#venir'), label: t.ui.nav.find }
  ]
    .map((item) => `<li><a href="${item.href}"${current(item.key === route)}>${esc(item.label)}</a></li>`)
    .join('');
  const langs = locales
    .map((code) =>
      code === locale
        ? `<a href="${localePath(code, route || 'home')}" lang="${code}" hreflang="${code}" aria-current="true">${dicts[code].label}</a>`
        : `<a href="${localePath(code, route || 'home')}" lang="${code}" hreflang="${code}">${dicts[code].label}</a>`
    )
    .join('<span class="drawer__sep" aria-hidden="true">/</span>');
  return `<div class="drawer-overlay" data-drawer-close hidden></div>
  <aside class="drawer" id="drawer" aria-label="Menu" inert>
    <div class="drawer__head">
      ${logo(t, locale, { className: 'logo--drawer' })}
      <button class="drawer__close" type="button" data-drawer-close aria-label="${esc(t.ui.menuClose)}">${icon('close', { size: 20, stroke: 1.5 })}</button>
    </div>
    <div class="drawer__cta">
      ${cta(t, { href: localePath(locale, 'booking'), label: t.ui.bookShort, variant: 'pale', withArrow: false })}
      ${cta(t, { href: localePath(locale, 'shop'), label: t.ui.shopShort, variant: 'pale', withArrow: false })}
    </div>
    <nav class="drawer__nav" aria-label="${esc(t.ui.mainNav)}">
      <ul>${items}<li>${link(t, { href: site.links.google, label: esc(t.ui.nav.reviews), external: true, withArrow: true })}</li></ul>
      <p class="drawer__lang" aria-label="${esc(t.ui.language)}">${langs}</p>
    </nav>
  </aside>`;
}

function footer(t, locale) {
  const f = t.ui.footer;
  const a = site.address;
  return `<footer class="footer">
    <div class="footer__grid">
      <div class="footer__brand">
        ${logo(t, locale, { className: 'logo--footer' })}
        <p class="footer__tagline">${esc(f.tagline)}</p>
      </div>
      <div class="footer__col">
        <h2 class="footer__title">${esc(f.house)}</h2>
        <ul class="footer__menu">
          <li><a href="${localePath(locale, 'services')}">${esc(t.ui.nav.servicesLong)}</a></li>
          <li><a href="${localePath(locale, 'studio')}">${esc(t.ui.nav.studio)}</a></li>
          <li><a href="${localePath(locale, 'shop')}">${esc(t.ui.nav.shop)}</a></li>
          <li><a href="${localePath(locale, 'booking')}">${esc(t.ui.book)}</a></li>
        </ul>
      </div>
      <div class="footer__col">
        <h2 class="footer__title">${esc(f.visit)}</h2>
        <address class="footer__text">
          <p>${esc(a.street)}<br>${a.postalCode} ${esc(a.city)}</p>
          <p><a href="tel:${site.phone}">${esc(site.phoneDisplay)}</a></p>
          <p><a href="${localePath(locale, 'studio', '#venir')}">${esc(f.directions)}</a></p>
        </address>
      </div>
      <div class="footer__col">
        <h2 class="footer__title">${esc(f.follow)}</h2>
        <ul class="footer__menu">
          <li>${link(t, { href: site.links.instagram, label: esc(f.instagram), external: true, withArrow: true })}</li>
          <li>${link(t, { href: site.links.whatsapp, label: esc(f.whatsapp), external: true, withArrow: true })}</li>
          <li>${link(t, { href: site.links.google, label: esc(f.reviews), external: true, withArrow: true })}</li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <p>© ${site.year} MIEL Paris · ${esc(f.legal)}</p>
      <p><a href="${localePath(locale, 'privacy')}">${esc(f.privacy)}</a></p>
    </div>
  </footer>`;
}

function welcome(t, locale) {
  const w = t.ui.welcome;
  return `<dialog class="welcome" id="welcome" aria-labelledby="welcome-title">
    <div class="welcome__grid">
      <div class="welcome__media">${img('niche', locale, { ratio: '4:5', sizes: '(max-width: 767px) 0px, 400px', widths: [480, 800] })}</div>
      <div class="welcome__body">
        <button class="welcome__close" type="button" data-welcome-close aria-label="${esc(w.close)}">${icon('close', { size: 20, stroke: 1.5 })}</button>
        <h2 class="welcome__title" id="welcome-title">${esc(w.title)}</h2>
        <p class="welcome__text">${esc(w.text)}</p>
        ${cta(t, { href: site.links.whatsapp, label: w.cta, external: true })}
      </div>
    </div>
  </dialog>`;
}

function bookingSticky(t, locale, route) {
  const onBooking = route === 'booking';
  const href = onBooking ? site.links.planity : localePath(locale, 'booking');
  const ext = onBooking ? ' target="_blank" rel="noopener"' : '';
  return `<div class="booking-sticky"><a class="btn-pale" href="${href}"${ext}>${esc(t.ui.sticky)}${onBooking ? `<span class="visually-hidden"> ${esc(t.ui.newTab)}</span>` : ''}</a></div>`;
}

function jsonLd(t, locale) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'NailSalon',
    name: site.name,
    url: site.url + localePath(locale, 'home'),
    image: site.url + ogImage(),
    telephone: site.phone,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      postalCode: site.address.postalCode,
      addressLocality: site.address.city,
      addressCountry: site.address.country
    },
    hasMap: site.links.google,
    sameAs: [site.links.instagram],
    potentialAction: { '@type': 'ReserveAction', target: site.links.planity }
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

/**
 * Full HTML document.
 * route: key from routes (or null for 404). metaKey: key into t.meta.
 */
export function layout({ t, locale, route, metaKey, body, dicts, assets, preloads = [], structuredData = false, noindex = false }) {
  const meta = t.meta[metaKey];
  const canonical = route ? site.url + localePath(locale, route) : null;
  const alternates = route
    ? locales
        .map((code) => `<link rel="alternate" hreflang="${code}" href="${site.url + localePath(code, route)}">`)
        .join('\n    ') + `\n    <link rel="alternate" hreflang="x-default" href="${site.url + localePath(defaultLocale, route)}">`
    : '';
  const ogAlt = locales
    .filter((c) => c !== locale)
    .map((c) => `<meta property="og:locale:alternate" content="${dicts[c].ogLocale}">`)
    .join('\n    ');

  return `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}">
    ${noindex ? '<meta name="robots" content="noindex">' : ''}
    ${canonical ? `<link rel="canonical" href="${canonical}">` : ''}
    ${alternates}
    <meta name="theme-color" content="#fffdf7">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${esc(t.meta.siteName)}">
    <meta property="og:title" content="${esc(meta.title)}">
    <meta property="og:description" content="${esc(meta.description)}">
    ${canonical ? `<meta property="og:url" content="${canonical}">` : ''}
    <meta property="og:image" content="${site.url + ogImage()}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:locale" content="${t.ogLocale}">
    ${ogAlt}
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="manifest" href="/site.webmanifest">
    ${assets.fonts.map((f) => `<link rel="preload" href="/assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`).join('\n    ')}
    ${preloads
      .map((p) => `<link rel="preload" as="image" type="image/webp" imagesrcset="${p.srcset}" imagesizes="${p.sizes}" fetchpriority="high">`)
      .join('\n    ')}
    <link rel="stylesheet" href="/assets/css/main.css?v=${assets.css}">
    <script src="/assets/js/main.js?v=${assets.js}" defer></script>
    ${structuredData ? jsonLd(t, locale) : ''}
  </head>
  <body class="page page--${route || 'error'}">
    <a class="skip-link" href="#main">${esc(t.ui.skip)}</a>
    ${header(t, locale, route, dicts)}
    <main id="main" tabindex="-1">
${body}
    </main>
    ${footer(t, locale)}
    ${drawer(t, locale, route, dicts)}
    ${bookingSticky(t, locale, route)}
    ${welcome(t, locale)}
  </body>
</html>
`;
}
