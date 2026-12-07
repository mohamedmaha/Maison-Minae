import { site, localePath } from '../content/site.js';
import { img } from '../content/images.js';
import {
  esc,
  cta,
  eyebrow,
  sectionHead,
  trustBar,
  reviews,
  faq,
  bookBand,
  gallery,
  split,
  treatmentMenu
} from './components.js';

const paragraphs = (list) => list.map((p) => `<p class="section-copy">${esc(p)}</p>`).join('');

// ---------------- Home ----------------
function home(t, locale) {
  const h = t.home;
  const hero = `<section class="hero" aria-labelledby="hero-title">
    <div class="hero__media">${img('hero', locale, { ratio: '16:9', sizes: '100vw', widths: [768, 1280, 1920, 2560], eager: true })}<div class="hero__shade"></div></div>
    <div class="hero__inner frame">
      <p class="hero__eyebrow">${esc(h.hero.eyebrow)}</p>
      <h1 class="hero__title" id="hero-title">${esc(h.hero.title)}</h1>
      <p class="hero__script">${esc(h.hero.script)}</p>
      <p class="hero__text">${esc(h.hero.text)}</p>
      <p class="hero__actions"><a class="hero__link" href="${localePath(locale, 'services')}">${esc(h.hero.cta)}</a></p>
    </div>
    <p class="hero__corner">${esc(h.hero.corner)}</p>
  </section>`;

  const intro = `<section class="section section--centered" aria-labelledby="intro-title">
    <div class="section__inner">
      ${sectionHead({ eyebrow: h.intro.eyebrow, title: h.intro.title, id: 'intro-title' })}
      <p class="section-copy section-copy--narrow">${esc(h.intro.text)}</p>
      ${cta(t, { href: localePath(locale, 'studio'), label: h.intro.cta, variant: 'text' })}
    </div>
  </section>`;

  const cards = `<section class="section" aria-labelledby="cards-title">
    <div class="section__inner">
      <div class="section-row">
        <div>${eyebrow(h.cards.eyebrow)}<h2 class="section-title" id="cards-title">${esc(h.cards.title)}</h2></div>
        ${cta(t, { href: localePath(locale, 'services'), label: h.cards.link, variant: 'text' })}
      </div>
      <ul class="cards">${h.cards.items
        .map(
          (c) => `<li class="card">
            <a class="card__media" href="${localePath(locale, 'services', c.hash)}" tabindex="-1" aria-hidden="true">${img(c.image, locale, { ratio: '3:4', sizes: '(max-width: 899px) 100vw, 33vw' })}</a>
            <h3 class="card__title">${esc(c.title)}</h3>
            <p class="card__text">${esc(c.text)}</p>
            ${cta(t, { href: localePath(locale, 'services', c.hash), label: c.cta, variant: 'text' })}
          </li>`
        )
        .join('')}</ul>
    </div>
  </section>`;

  const studio = `<section class="section" aria-labelledby="studio-title">
    <div class="section__inner">
      ${split({
        locale,
        image: 'niche',
        content: `${eyebrow(h.split.eyebrow)}<h2 class="section-title" id="studio-title">${esc(h.split.title)}</h2>${paragraphs(h.split.paragraphs)}${cta(t, { href: localePath(locale, 'studio'), label: h.split.cta, variant: 'outline', withArrow: false })}`
      })}
    </div>
  </section>`;

  const work = `<section class="section" aria-labelledby="work-title">
    <div class="section__inner">
      ${sectionHead({ eyebrow: h.gallery.eyebrow, title: h.gallery.title, id: 'work-title' })}
      ${gallery(locale, ['nailsDeep', 'nailsPearl', 'nailsWatch'])}
      <p class="gallery__more">${cta(t, { href: site.links.instagram, label: h.gallery.link, variant: 'text', external: true })}</p>
    </div>
  </section>`;

  return [hero, intro, cards, trustBar(t, locale), studio, work, reviews(t, locale), faq(t, locale), bookBand(t, locale)].join('\n');
}

// ---------------- Services ----------------
function services(t, locale) {
  const s = t.services;
  const intro = `<section class="section section--centered" aria-labelledby="services-title">
    <div class="section__inner">
      ${sectionHead({ eyebrow: s.intro.eyebrow, title: s.intro.title, level: 1, id: 'services-title' })}
      <p class="section-copy section-copy--narrow">${esc(s.intro.text)}</p>
      <ul class="chips">${s.intro.chips.map((c) => `<li><a class="chip" href="${c.hash}">${esc(c.label)}</a></li>`).join('')}</ul>
    </div>
  </section>`;
  const work = `<section class="section section--pale section--centered" aria-labelledby="work-title">
    <div class="section__inner">
      ${sectionHead({ eyebrow: s.gallery.eyebrow, title: s.gallery.title, id: 'work-title' })}
      ${gallery(locale, ['nailsDeep', 'nailsPearl', 'nailsWatch'])}
      <p class="gallery__more">${cta(t, { href: site.links.instagram, label: s.gallery.link, variant: 'text', external: true })}</p>
    </div>
  </section>`;
  return [intro, work, treatmentMenu(t, locale), trustBar(t, locale), faq(t, locale), bookBand(t, locale)].join('\n');
}

// ---------------- Studio ----------------
function studio(t, locale) {
  const s = t.studio;
  const a = site.address;
  const welcome = `<section class="section" aria-labelledby="studio-title">
    <div class="section__inner">
      ${split({
        locale,
        image: 'hero',
        eager: true,
        content: `${eyebrow(s.split.eyebrow)}<h1 class="section-title" id="studio-title">${esc(s.split.title)}</h1>${paragraphs(s.split.paragraphs)}
          <ol class="numbered">${s.split.list.map((item, i) => `<li><span class="numbered__num">${String(i + 1).padStart(2, '0')}</span><span>${esc(item)}</span></li>`).join('')}</ol>`
      })}
    </div>
  </section>`;
  const place = `<section class="section section--pale" aria-labelledby="place-title">
    <div class="section__inner">
      ${sectionHead({ eyebrow: s.gallery.eyebrow, title: s.gallery.title, id: 'place-title' })}
      ${gallery(locale, ['roomChair', 'wicker', 'flowers', 'nailsGesture'], { columns: 4 })}
    </div>
  </section>`;
  const visit = `<section class="section visit" id="venir" aria-labelledby="visit-title">
    <div class="section__inner">
      <div class="visit__grid">
        <div class="visit__details">
          ${eyebrow(s.visit.eyebrow)}
          <h2 class="section-title" id="visit-title">${esc(s.visit.title)}</h2>
          <address class="visit__address">
            <p>${esc(a.street)}<br>${a.postalCode} ${esc(a.city)}</p>
            <p><a href="tel:${site.phone}">${esc(site.phoneDisplay)}</a></p>
          </address>
          <p class="section-copy">${esc(s.visit.text)}</p>
          <p class="visit__actions">
            ${cta(t, { href: site.links.google, label: s.visit.map, variant: 'outline', external: true, withArrow: false })}
            ${cta(t, { href: site.links.whatsapp, label: s.visit.write, external: true })}
          </p>
        </div>
        <figure class="visit__media">${img('facade', locale, { ratio: '4:5', sizes: '(max-width: 899px) 100vw, 50vw' })}</figure>
      </div>
    </div>
  </section>`;
  return [welcome, place, visit, reviews(t, locale), bookBand(t, locale)].join('\n');
}

// ---------------- Shop ----------------
function shop(t, locale) {
  const s = t.shop;
  const intro = `<section class="section" aria-labelledby="shop-title">
    <div class="section__inner">
      ${split({
        locale,
        image: 'polish',
        eager: true,
        content: `${eyebrow(s.split.eyebrow)}<h1 class="section-title" id="shop-title">${esc(s.split.title)}</h1>${paragraphs(s.split.paragraphs)}${cta(t, { href: site.links.whatsapp, label: s.split.cta, external: true })}`
      })}
    </div>
  </section>`;
  const shades = `<section class="section section--pale" aria-labelledby="shades-title">
    <div class="section__inner">
      ${sectionHead({ eyebrow: s.gallery.eyebrow, title: s.gallery.title, id: 'shades-title' })}
      ${gallery(locale, ['nailsDark', 'nailsPearl', 'nailsPink', 'nailsRing'], { columns: 4, captions: s.gallery.captions })}
      <p class="gallery__more gallery__more--button">${cta(t, { href: localePath(locale, 'booking'), label: s.gallery.cta })}</p>
    </div>
  </section>`;
  return [intro, shades, trustBar(t, locale), bookBand(t, locale)].join('\n');
}

// ---------------- Booking ----------------
function booking(t, locale) {
  const b = t.booking;
  const intro = `<section class="section section--centered" aria-labelledby="booking-title">
    <div class="section__inner">
      ${sectionHead({ eyebrow: b.intro.eyebrow, title: b.intro.title, level: 1, id: 'booking-title' })}
      <p class="section-copy section-copy--narrow">${esc(b.intro.text)}</p>
      ${cta(t, { href: site.links.planity, label: b.intro.cta, variant: 'text', external: true })}
    </div>
  </section>`;
  return [intro, treatmentMenu(t, locale), trustBar(t, locale), faq(t, locale)].join('\n');
}

// ---------------- Privacy ----------------
function privacy(t, locale) {
  const p = t.privacy;
  const body = p.sections
    .map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p).replace('{email}', `<a href="mailto:${site.email}">${site.email}</a>`)}</p>`)
    .join('');
  return [
    `<section class="section legal" aria-labelledby="legal-title">
      <div class="legal__inner">
        <h1 class="section-title" id="legal-title">${esc(p.title)}</h1>
        <p class="legal__updated">${esc(p.updated)}</p>
        ${body}
      </div>
    </section>`,
    bookBand(t, locale)
  ].join('\n');
}

// ---------------- 404 ----------------
function notFound(t, locale) {
  const n = t.notFound;
  return `<section class="section section--centered not-found" aria-labelledby="nf-title">
    <div class="section__inner">
      ${sectionHead({ eyebrow: n.eyebrow, title: n.title, level: 1, id: 'nf-title' })}
      <p class="section-copy section-copy--narrow">${esc(n.text)}</p>
      <p class="not-found__actions">
        ${cta(t, { href: localePath(locale, 'home'), label: n.home, withArrow: false })}
        ${cta(t, { href: localePath(locale, 'services'), label: n.services, variant: 'outline', withArrow: false })}
      </p>
    </div>
  </section>`;
}

export const pages = [
  { route: 'home', metaKey: 'home', render: home, structuredData: true },
  { route: 'services', metaKey: 'services', render: services },
  { route: 'studio', metaKey: 'studio', render: studio, structuredData: true },
  { route: 'shop', metaKey: 'shop', render: shop },
  { route: 'booking', metaKey: 'booking', render: booking },
  { route: 'privacy', metaKey: 'privacy', render: privacy }
];

export { notFound };
