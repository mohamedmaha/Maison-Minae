import { site, localePath } from '../content/site.js';
import { img } from '../content/images.js';
import { serviceSets, formatDuration, formatPrice } from '../content/services.js';

// ---------- helpers ----------

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const join = (parts) => parts.filter(Boolean).join('');

// Icons: Lucide (ISC licence) paths, drawn at 24×24 with currentColor strokes.
const iconPaths = {
  sparkles:
    '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
  heart:
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  star:
    '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  arrow: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'
};

export function icon(name, { size = 24, className = '', stroke = 1.5 } = {}) {
  return `<svg class="icon icon--${name}${className ? ' ' + className : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[name]}</svg>`;
}

export const arrow = () => `<span class="cta__arrow">${icon('arrow', { size: 12, stroke: 1.75 })}</span>`;

// Menu glyph matches the reference (three hairlines, 22×16).
export const menuIcon = () =>
  '<svg class="icon icon--menu" width="22" height="16" viewBox="0 0 22 16" aria-hidden="true" focusable="false"><path d="M0 1h22M0 8h22M0 15h22" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>';

/** Link. External links open in a new tab and say so to assistive tech. */
export function link(t, { href, label, className = '', external = false, withArrow = false, attrs = '' }) {
  const ext = external ? ` target="_blank" rel="noopener"` : '';
  const sr = external ? `<span class="visually-hidden"> ${esc(t.ui.newTab)}</span>` : '';
  return `<a class="${className}" href="${esc(href)}"${ext}${attrs ? ' ' + attrs : ''}>${label}${withArrow ? arrow() : ''}${sr}</a>`;
}

// CTA variants: primary (ink), outline, pale (yellow), text (underlined link)
// `shortLabel` (optional) replaces the label on very narrow screens (see .cta__short in CSS).
export function cta(t, { href, label, shortLabel, variant = 'primary', external = false, withArrow = true, className = '' }) {
  return link(t, {
    href,
    label: shortLabel
      ? `<span class="cta__long">${esc(label)}</span><span class="cta__short">${esc(shortLabel)}</span>`
      : `<span>${esc(label)}</span>`,
    className: `cta cta--${variant}${className ? ' ' + className : ''}`,
    external,
    withArrow
  });
}

export const eyebrow = (text, mod = '') => `<p class="eyebrow${mod ? ' eyebrow--' + mod : ''}">${esc(text)}</p>`;

export function logo(t, locale, { className = '', tag = 'a' } = {}) {
  const inner = `<span class="logo__word" aria-hidden="true">miel</span><span class="logo__sub" aria-hidden="true">Paris</span><span class="visually-hidden">MIEL Paris — ${esc(t.ui.home)}</span>`;
  return tag === 'a'
    ? `<a class="logo ${className}" href="${localePath(locale, 'home')}">${inner}</a>`
    : `<span class="logo ${className}">${inner}</span>`;
}

// ---------- sections ----------

export function sectionHead({ eyebrow: eb, title, level = 2, centered = true, id }) {
  return `<header class="section-head${centered ? ' section-head--centered' : ''}">${eb ? eyebrow(eb) : ''}<h${level} class="section-title"${id ? ` id="${id}"` : ''}>${esc(title)}</h${level}></header>`;
}

export function trustBar(t, locale) {
  const items = t.trust
    .map((item) => {
      const text = item.link
        ? link(t, { href: site.links[item.link], label: esc(item.text), className: 'trust__link', external: true, withArrow: true })
        : esc(item.text);
      return `<li class="trust__item">${icon(item.icon, { size: 23, stroke: 1.4 })}<div><p class="trust__title">${esc(item.title)}</p><p class="trust__text">${text}</p></div></li>`;
    })
    .join('');
  return `<section class="trust" aria-label="MIEL Paris"><ul class="trust__list frame">${items}</ul></section>`;
}

export function reviews(t, locale) {
  const r = t.reviews;
  const cards = site.reviews
    .map(
      (rev) => `<figure class="review">
        <p class="review__stars" role="img" aria-label="${esc(r.stars)}">★★★★★</p>
        <blockquote class="review__quote" lang="en"><p>“${esc(rev.quote)}”</p></blockquote>
        <figcaption class="review__footer"><span class="review__author">${esc(rev.author)}</span><span class="review__source">${esc(r.source)}</span></figcaption>
      </figure>`
    )
    .join('');
  return `<section class="section section--pale reviews" aria-labelledby="reviews-title">
    <div class="frame">
      <div class="reviews__head">
        <div class="reviews__intro">${eyebrow(r.eyebrow, 'ink')}<h2 class="section-title" id="reviews-title">${esc(r.title)}</h2></div>
        ${link(t, { href: site.links.google, label: esc(r.link), className: 'reviews__link', external: true, withArrow: true })}
      </div>
      <div class="reviews__grid">${cards}</div>
      <p class="reviews__meta">${esc(r.meta)}</p>
    </div>
  </section>`;
}

export function faq(t, locale) {
  const f = t.faq;
  const items = f.items
    .map(
      (item) => `<details class="faq__item">
        <summary class="faq__q">${esc(item.q)}</summary>
        <div class="faq__a"><p>${esc(item.a)}</p></div>
      </details>`
    )
    .join('');
  return `<section class="section faq" aria-labelledby="faq-title">
    <div class="section__inner">
      ${sectionHead({ eyebrow: f.eyebrow, title: f.title, id: 'faq-title' })}
      <div class="faq__list">${items}</div>
      <p class="faq__actions">${cta(t, { href: site.links.whatsapp, label: f.cta, variant: 'text', external: true })}</p>
    </div>
  </section>`;
}

export function bookBand(t, locale) {
  const b = t.bookBand;
  return `<section class="book-band" aria-labelledby="book-band-title">
    ${eyebrow(b.eyebrow)}
    <h2 class="section-title" id="book-band-title">${esc(b.title)}</h2>
    <p class="section-copy">${esc(b.text)}</p>
    ${cta(t, { href: localePath(locale, 'booking'), label: b.cta })}
  </section>`;
}

/** Gallery: keys of images, 3 or 4 columns, optional captions. */
export function gallery(locale, keys, { columns = 3, captions } = {}) {
  const sizes = columns === 4 ? '(max-width: 899px) 50vw, 25vw' : '(max-width: 899px) 50vw, 33vw';
  return `<div class="gallery gallery--${columns}">${keys
    .map(
      (key, i) =>
        `<figure class="gallery__item"><div class="gallery__media">${img(key, locale, { ratio: '3:4', sizes })}</div>${
          captions ? `<figcaption>${esc(captions[i])}</figcaption>` : ''
        }</figure>`
    )
    .join('')}</div>`;
}

export function split({ locale, image, content, reverse = false, eager = false }) {
  return `<div class="split${reverse ? ' split--reverse' : ''}">
    <figure class="split__media">${img(image, locale, { ratio: '4:5', sizes: '(max-width: 899px) 100vw, 50vw', widths: [480, 720, 960, 1280], eager })}</figure>
    <div class="split__content">${content}</div>
  </div>`;
}

export function treatmentMenu(t, locale) {
  const bookHref = site.links.planity;
  const sets = serviceSets
    .map((set) => {
      const intro = set.intro?.[locale];
      const introHtml = intro
        ? `<div class="menu-set__intro">${intro[0] ? `<p class="menu-set__lead">${esc(intro[0])}</p>` : ''}<p>${esc(intro[1])}</p></div>`
        : '';
      const items = set.items
        .map((item) => {
          const [name, desc] = item.text[locale];
          return `<li class="menu-item">
            <div class="menu-item__copy"><h3 class="menu-item__name">${esc(name)}</h3><p class="menu-item__desc">${esc(desc)}</p></div>
            <dl class="menu-item__meta">
              <div><dt class="visually-hidden">${esc(t.ui.duration)}</dt><dd>${esc(formatDuration(item.minutes, locale))}</dd></div>
              <div><dt class="visually-hidden">${esc(t.ui.price)}</dt><dd class="menu-item__price">${esc(formatPrice(item.price, item.from, locale))}</dd></div>
            </dl>
            <a class="btn-pale menu-item__book" href="${bookHref}" target="_blank" rel="noopener" aria-label="${esc(t.ui.bookItemLabel(name))} ${esc(t.ui.newTab)}">${esc(t.ui.bookItem)}</a>
          </li>`;
        })
        .join('');
      return `<details class="menu-set" id="${set.id}" open>
        <summary class="menu-set__summary"><h2 class="menu-set__title">${esc(set.title[locale])}</h2><span class="menu-set__chevron" aria-hidden="true">${icon('chevron', { size: 18, stroke: 1.4 })}</span></summary>
        ${introHtml}
        <ul class="menu-set__list">${items}</ul>
      </details>`;
    })
    .join('');
  return `<section class="section menu" aria-label="${esc(t.ui.nav.servicesLong)}">
    <div class="section__inner">
      <p class="menu__lead">${esc(t.menu.lead)}</p>
      <div class="menu__sets">${sets}</div>
    </div>
  </section>`;
}
