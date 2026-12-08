import { site, locales, defaultLocale, localePath, fullAddress } from '../content/site.js';
import { img, ogImage } from '../content/images.js';
import { categories } from '../content/services.js';
import { esc, icon, menuIcon, link, cta, logo, telHref, jsonForScript } from './components.js';

// The only inline script. Its SHA-256 is allowed by the Content-Security-Policy (build.mjs),
// so it must not change without rebuilding (the build recomputes the hash automatically).
export const INLINE_SCRIPT = "document.documentElement.classList.add('js')";

/**
 * Defer an image until the menu that shows it is first opened: the <img> markup becomes an
 * empty placeholder carrying its attributes, and main.js creates the image on demand.
 * Saves five image requests on every desktop page view.
 */
function lazyImg(html) {
  const attr = (name) => (html.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1] || '';
  return `<span class="lazy-img" data-lazy-img data-src="${attr('src')}" data-srcset="${attr('srcset')}" data-sizes="${attr('sizes')}" data-alt="${attr('alt')}" data-width="${attr('width')}" data-height="${attr('height')}"></span>`;
}

const current = (isCurrent) => (isCurrent ? ' aria-current="page"' : '');
const serviceRoutes = categories.map((c) => c.route);

function langSwitch(t, locale, route, dicts) {
  const items = locales
    .map((code) => {
      const href = localePath(code, route || 'home');
      return `<li><a href="${href}" hreflang="${code}" lang="${code}"${code === locale ? ' aria-current="true"' : ''}><span aria-hidden="true">${dicts[code].label}</span><span class="visually-hidden">${esc(dicts[code].name)}</span></a></li>`;
    })
    .join('');
  return `<div class="lang" data-dropdown>
    <button class="lang__toggle" type="button" aria-expanded="false" aria-controls="lang-menu" data-dropdown-toggle>
      ${icon('globe', { size: 14, stroke: 1.5 })}<span class="lang__current">${t.label}</span><span class="visually-hidden"> — ${esc(t.ui.language)} : ${esc(t.name)}</span>${icon('chevron', { size: 12, stroke: 1.8, className: 'dropdown-caret' })}
    </button>
    <ul class="lang__menu dropdown-panel" id="lang-menu">${items}</ul>
  </div>`;
}

function servicesMenu(t, locale, route) {
  const cards = categories
    .map(
      (c) => `<li><a class="mega__card" href="${localePath(locale, c.route)}"${current(c.route === route)}>
        <span class="mega__media">${lazyImg(img(c.images.card, locale, { ratio: '4:5', sizes: '180px', widths: [240, 480] }))}</span>
        <span class="mega__number">${c.number}</span><span class="mega__name">${esc(c[locale].name)}</span>
      </a></li>`
    )
    .join('');
  return `<li class="nav-item nav-item--menu" data-dropdown>
    <a href="${localePath(locale, 'prestations')}"${current(route === 'prestations' || serviceRoutes.includes(route))}>${esc(t.ui.nav.prestations)}</a>
    <button class="nav-item__toggle" type="button" aria-expanded="false" aria-controls="mega-prestations" aria-label="${esc(t.ui.showServices)}" data-dropdown-toggle>${icon('chevron', { size: 12, stroke: 1.8, className: 'dropdown-caret' })}</button>
    <div class="mega dropdown-panel" id="mega-prestations">
      <div class="mega__inner frame">
        <ul class="mega__cards">${cards}</ul>
        <ul class="mega__links">
          <li><a href="${localePath(locale, 'prestations')}">${esc(t.ui.nav.allServices)}</a></li>
          <li><a href="${localePath(locale, 'tarifs')}">${esc(t.ui.nav.tarifs)}</a></li>
          <li><a href="${localePath(locale, 'reservation')}">${esc(t.ui.bookLong)}</a></li>
        </ul>
      </div>
    </div>
  </li>`;
}

function header(t, locale, route, dicts) {
  const item = (key, label) => `<li class="nav-item"><a href="${localePath(locale, key)}"${current(key === route)}>${esc(label)}</a></li>`;
  // The whole top area (announcement + header bar) is the page's banner landmark.
  return `<header class="chrome" data-chrome>
    <p class="announcement"><span>${esc(t.ui.announcement[0])}</span><span class="announcement__sep" aria-hidden="true">·</span><span>${esc(t.ui.announcement[1])}</span></p>
    <div class="header">
      <div class="header__inner frame">
        <button class="header__toggle" type="button" data-drawer-open aria-controls="drawer" aria-expanded="false" aria-label="${esc(t.ui.menuOpen)}">${menuIcon()}</button>
        <div class="header__logo">${logo(t, locale)}</div>
        <nav class="header__nav" aria-label="${esc(t.ui.mainNav)}">
          <ul>
            ${item('maison', t.ui.nav.maison)}
            ${servicesMenu(t, locale, route)}
            ${item('marques', t.ui.nav.marques)}
            ${item('galerie', t.ui.nav.galerie)}
            ${item('contact', t.ui.nav.contact)}
          </ul>
        </nav>
        <div class="header__end">
          ${langSwitch(t, locale, route, dicts)}
          ${cta(t, { href: localePath(locale, 'reservation'), label: t.ui.book, className: 'header__cta' })}
        </div>
      </div>
    </div>
  </header>`;
}

function drawer(t, locale, route, dicts) {
  const li = (key, label) => `<li><a href="${localePath(locale, key)}"${current(key === route)}>${esc(label)}</a></li>`;
  const sub = categories.map((c) => `<li><a href="${localePath(locale, c.route)}"${current(c.route === route)}><span class="drawer__num">${c.number}</span>${esc(c[locale].name)}</a></li>`).join('');
  const langs = locales
    .map((code) => `<a href="${localePath(code, route || 'home')}" lang="${code}" hreflang="${code}"${code === locale ? ' aria-current="true"' : ''}>${dicts[code].label}</a>`)
    .join('<span class="drawer__sep" aria-hidden="true">/</span>');
  return `<div class="drawer-overlay" data-drawer-close hidden></div>
  <aside class="drawer" id="drawer" aria-label="Menu" inert>
    <div class="drawer__head">
      ${logo(t, locale, { className: 'logo--drawer' })}
      <button class="drawer__close" type="button" data-drawer-close aria-label="${esc(t.ui.menuClose)}">${icon('close', { size: 20, stroke: 1.4 })}</button>
    </div>
    <div class="drawer__cta">
      ${cta(t, { href: localePath(locale, 'reservation'), label: t.ui.book })}
      ${cta(t, { href: telHref(), label: t.ui.call, variant: 'outline', iconName: 'phone' })}
    </div>
    <nav class="drawer__nav" aria-label="${esc(t.ui.mainNav)}">
      <ul>
        ${li('home', t.ui.home)}
        ${li('maison', t.ui.nav.maison)}
        <li class="drawer__group"><a href="${localePath(locale, 'prestations')}"${current(route === 'prestations')}>${esc(t.ui.nav.prestations)}</a><ul class="drawer__sub">${sub}</ul></li>
        ${li('marques', t.ui.nav.marques)}
        ${li('galerie', t.ui.nav.galerie)}
        ${li('tarifs', t.ui.nav.tarifs)}
        ${li('contact', t.ui.nav.contact)}
      </ul>
    </nav>
    <div class="drawer__info">
      <p>${icon('clock', { size: 15, stroke: 1.4 })}<span>${esc(t.ui.hours)}</span></p>
      <p>${icon('instagram', { size: 15, stroke: 1.4 })}${link(t, { href: site.links.instagram, label: esc(site.links.instagramHandle), external: true })}</p>
      <p class="drawer__lang" aria-label="${esc(t.ui.language)}">${langs}</p>
    </div>
  </aside>`;
}

function footer(t, locale) {
  const f = t.ui.footer;
  const a = site.address;
  return `<footer class="footer">
    <div class="footer__grid">
      <div class="footer__brand">
        ${logo(t, locale, { className: 'logo--footer' })}
        <p class="footer__intro">${esc(f.intro)}</p>
        <p class="footer__tagline">« ${esc(site.tagline.fr)} »</p>
      </div>
      <div class="footer__col">
        <h2 class="footer__title">${esc(f.house)}</h2>
        <ul class="footer__menu">
          <li><a href="${localePath(locale, 'maison')}">${esc(t.ui.nav.maison)}</a></li>
          <li><a href="${localePath(locale, 'marques')}">${esc(t.ui.nav.marques)}</a></li>
          <li><a href="${localePath(locale, 'galerie')}">${esc(t.ui.nav.galerie)}</a></li>
          <li><a href="${localePath(locale, 'tarifs')}">${esc(t.ui.nav.tarifs)}</a></li>
          <li><a href="${localePath(locale, 'reservation')}">${esc(t.ui.bookLong)}</a></li>
          <li><a href="${localePath(locale, 'contact')}">${esc(t.ui.nav.contact)}</a></li>
        </ul>
      </div>
      <div class="footer__col">
        <h2 class="footer__title">${esc(f.services)}</h2>
        <ul class="footer__menu">${categories.map((c) => `<li><a href="${localePath(locale, c.route)}">${esc(c[locale].name)}</a></li>`).join('')}</ul>
      </div>
      <div class="footer__col">
        <h2 class="footer__title">${esc(f.visit)}</h2>
        <address class="footer__text">
          <p>${esc(a.line1)}<br>${esc(a.line2)}<br>${esc(a.district)}, ${esc(a.city)}</p>
          <p><a href="${telHref()}">${esc(locale === 'fr' ? site.phoneDisplay : site.phoneIntl)}</a></p>
          <p>${esc(t.ui.hours)}</p>
          <p>${link(t, { href: site.links.maps, label: esc(t.ui.directions), external: true, withArrow: true })}</p>
          <p>${link(t, { href: site.links.instagram, label: 'Instagram', external: true, withArrow: true })}</p>
        </address>
      </div>
    </div>
    <div class="footer__bottom">
      <p>© ${site.year} Maison Minaé · ${esc(site.baseline[locale])}${site.imagery === 'illustrative' ? ` · <span class="footer__note">${esc(f.illustrative)}</span>` : ''}</p>
      <p><a href="${localePath(locale, 'privacy')}">${esc(f.privacy)}</a></p>
    </div>
  </footer>`;
}

function bookingSticky(t, locale, route) {
  if (route === 'reservation') return '';
  return `<aside class="booking-sticky" aria-label="${esc(t.ui.sticky)}">
    <a class="cta cta--primary booking-sticky__book" href="${localePath(locale, 'reservation')}"><span>${esc(t.ui.sticky)}</span></a>
    <a class="booking-sticky__call" href="${telHref()}" aria-label="${esc(t.ui.call)}">${icon('phone', { size: 18, stroke: 1.4 })}</a>
  </aside>`;
}

function jsonLd(locale) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BeautySalon',
    name: site.name,
    description: site.tagline.fr,
    telephone: site.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${site.address.line1}, ${site.address.line2}`,
      addressLocality: site.address.city,
      postalCode: site.address.postalCode,
      addressRegion: 'Rabat-Salé-Kénitra',
      addressCountry: site.address.country
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: site.hours.days.map((d) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][d - 1]),
        opens: site.hours.opens,
        closes: site.hours.closes
      }
    ],
    hasMap: site.links.maps,
    sameAs: [site.links.instagram],
    ...(site.url ? { url: site.url + localePath(locale, 'home'), image: site.url + ogImage() } : {})
  };
  return `<script type="application/ld+json">${jsonForScript(data)}</script>`;
}

/**
 * Full HTML document.
 * route: key from routes (or null for 404). metaKey: key into t.meta.
 */
export function layout({ t, locale, route, metaKey, body, dicts, assets, preloads = [], structuredData = false, noindex = false }) {
  const meta = t.meta[metaKey];
  const abs = (path) => (site.url ? site.url + path : null);
  const canonical = route ? abs(localePath(locale, route)) : null;
  const alternates =
    route && site.url
      ? locales.map((code) => `<link rel="alternate" hreflang="${code}" href="${abs(localePath(code, route))}">`).join('\n    ') +
        `\n    <link rel="alternate" hreflang="x-default" href="${abs(localePath(defaultLocale, route))}">`
      : '';
  const robots = noindex || !site.indexable ? '<meta name="robots" content="noindex, nofollow">' : '';
  const ogImg = abs(ogImage());

  return `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}">
    ${robots}
    ${canonical ? `<link rel="canonical" href="${canonical}">` : ''}
    ${alternates}
    <meta name="theme-color" content="#FBF8F4">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${esc(t.meta.siteName)}">
    <meta property="og:title" content="${esc(meta.title)}">
    <meta property="og:description" content="${esc(meta.description)}">
    <meta property="og:locale" content="${t.ogLocale}">
    ${canonical ? `<meta property="og:url" content="${canonical}">` : ''}
    ${ogImg ? `<meta property="og:image" content="${ogImg}">\n    <meta property="og:image:width" content="1200">\n    <meta property="og:image:height" content="630">` : ''}
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="manifest" href="/site.webmanifest">
    ${assets.fonts.map((f) => `<link rel="preload" href="/assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`).join('\n    ')}
    ${preloads.map((p) => `<link rel="preload" as="image" type="image/webp" imagesrcset="${p.srcset}" imagesizes="${p.sizes}" fetchpriority="high">`).join('\n    ')}
    <link rel="stylesheet" href="/assets/css/main.css?v=${assets.css}">
    <script>${INLINE_SCRIPT}</script>
    ${route === 'reservation' ? `<script src="/assets/js/booking-rules.js?v=${assets.rules}" defer></script>` : ''}
    <script src="/assets/js/main.js?v=${assets.js}" defer></script>
    ${structuredData ? jsonLd(locale) : ''}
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
  </body>
</html>
`;
}

/** Tiny page that forwards an old MIEL-era URL to its new address. */
export function redirectPage(target) {
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="robots" content="noindex">
    <title>Maison Minaé</title>
    <link rel="canonical" href="${target}">
    <meta http-equiv="refresh" content="0; url=${target}">
  </head>
  <body><p><a href="${target}">${target}</a></p></body>
</html>
`;
}

export { fullAddress };
