import { site, localePath } from '../content/site.js';
import { img } from '../content/images.js';

// ---------- helpers ----------

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Icons: Lucide (ISC licence) paths, drawn at 24×24 with currentColor strokes.
const iconPaths = {
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  arrow: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  expand: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'
};

export function icon(name, { size = 24, className = '', stroke = 1.5 } = {}) {
  return `<svg class="icon icon--${name}${className ? ' ' + className : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[name]}</svg>`;
}

export const arrow = () => `<span class="cta__arrow">${icon('arrow', { size: 12, stroke: 1.6 })}</span>`;

export const menuIcon = () =>
  '<svg class="icon icon--menu" width="24" height="14" viewBox="0 0 24 14" aria-hidden="true" focusable="false"><path d="M0 1h24M0 7h24M6 13h18" stroke="currentColor" stroke-width="1.2" fill="none"/></svg>';

/** Link. External links open in a new tab and say so to assistive tech. */
export function link(t, { href, label, className = '', external = false, withArrow = false, attrs = '' }) {
  const ext = external ? ` target="_blank" rel="noopener"` : '';
  const sr = external ? `<span class="visually-hidden"> ${esc(t.ui.newTab)}</span>` : '';
  return `<a${className ? ` class="${className}"` : ''} href="${esc(href)}"${ext}${attrs ? ' ' + attrs : ''}>${label}${withArrow ? arrow() : ''}${sr}</a>`;
}

// CTA variants: primary (espresso), outline, light (ivory, for dark/photo backgrounds), text.
export function cta(t, { href, label, variant = 'primary', external = false, withArrow = false, className = '', iconName = '', attrs = '' }) {
  return link(t, {
    href,
    label: `${iconName ? icon(iconName, { size: 15, stroke: 1.5 }) : ''}<span>${esc(label)}</span>`,
    className: `cta cta--${variant}${className ? ' ' + className : ''}`,
    external,
    withArrow,
    attrs
  });
}

export const eyebrow = (text, mod = '') => `<p class="eyebrow${mod ? ' eyebrow--' + mod : ''}">${esc(text)}</p>`;

/** Typeset wordmark — stands in for the official logo file (see docs/ASSET_INVENTORY.md). */
export function logo(t, locale, { className = '' } = {}) {
  return `<a class="logo${className ? ' ' + className : ''}" href="${localePath(locale, 'home')}">
    <span class="logo__word">Maison Minaé</span><span class="logo__sub">${esc(site.baseline[locale])}</span><span class="visually-hidden"> — ${esc(t.ui.home)}</span>
  </a>`;
}

export const telHref = () => `tel:${site.phone}`;

/**
 * JSON safe to embed inside <script type="application/…json">: "<", ">", "&" and the
 * line separators are escaped so no value can close the script element.
 */
export const jsonForScript = (data) =>
  JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

// ---------- sections ----------

export function sectionHead({ eyebrow: eb, title, level = 2, centered = true, id, text, mod = '' }) {
  return `<header class="section-head${centered ? ' section-head--centered' : ''}" data-reveal>${eb ? eyebrow(eb, mod) : ''}<h${level} class="section-title"${id ? ` id="${id}"` : ''}>${title}</h${level}>${
    text ? `<p class="section-copy section-copy--narrow">${esc(text)}</p>` : ''
  }</header>`;
}

/** Inner-page hero: shorter full-bleed photo with an editorial block. */
export function pageHero({ locale, image, eyebrow: eb, title, text = '', number = '' }) {
  return `<section class="hero hero--page" aria-labelledby="page-title">
    <div class="hero__media">${img(image, locale, { ratio: '16:9', sizes: '100vw', widths: [768, 1280, 1920, 2560], eager: true })}<div class="hero__shade"></div></div>
    <div class="hero__inner frame">
      <p class="hero__eyebrow">${number ? `<span class="hero__number">${esc(number)}</span>` : ''}${esc(eb)}</p>
      <h1 class="hero__title hero__title--page" id="page-title">${title}</h1>
      ${text ? `<p class="hero__text">${esc(text)}</p>` : ''}
    </div>
  </section>`;
}

/** Text-only page intro (pages whose subject is information, not imagery). */
export function pageIntro({ eyebrow: eb, title, text = '', extra = '' }) {
  return `<section class="section section--centered page-intro" aria-labelledby="page-title">
    <div class="section__inner">
      <header class="section-head section-head--centered">${eyebrow(eb)}<h1 class="section-title section-title--page" id="page-title">${title}</h1>${
        text ? `<p class="section-copy section-copy--narrow">${esc(text)}</p>` : ''
      }</header>
      ${extra}
    </div>
  </section>`;
}

export function faq(t, items, { title = t.faq.title, eb = t.faq.eyebrow, id = 'faq-title', withCta = true } = {}) {
  if (!items?.length) return '';
  return `<section class="section faq" aria-labelledby="${id}">
    <div class="section__inner">
      ${sectionHead({ eyebrow: eb, title: esc(title), id })}
      <div class="faq__list" data-reveal>${items
        .map(
          ([q, a]) => `<details class="faq__item">
        <summary class="faq__q"><span>${esc(q)}</span><span class="faq__icon" aria-hidden="true"></span></summary>
        <div class="faq__a"><p>${esc(a)}</p></div>
      </details>`
        )
        .join('')}</div>
      ${withCta ? `<p class="faq__actions">${cta(t, { href: site.links.instagramMessage, label: t.faq.cta, variant: 'text', external: true, withArrow: true })}</p>` : ''}
    </div>
  </section>`;
}

export function bookBand(t, locale) {
  const b = t.bookBand;
  return `<section class="book-band" aria-labelledby="book-band-title">
    <div class="book-band__inner" data-reveal>
      ${eyebrow(b.eyebrow)}
      <h2 class="section-title" id="book-band-title">${esc(b.title)}</h2>
      <p class="section-copy">${esc(b.text)}</p>
      <p class="book-band__actions">
        ${cta(t, { href: localePath(locale, 'reservation'), label: b.cta })}
        ${cta(t, { href: localePath(locale, 'contact'), label: b.secondary, variant: 'text', withArrow: true })}
      </p>
    </div>
  </section>`;
}

/** Static gallery (no filters): keys of images. */
export function gallery(locale, keys, { columns = 3, ratio = '4:5' } = {}) {
  const sizes = columns >= 4 ? '(max-width: 899px) 50vw, 25vw' : columns === 1 ? '100vw' : columns === 2 ? '(max-width: 899px) 100vw, 50vw' : '(max-width: 899px) 50vw, 33vw';
  return `<div class="gallery gallery--${columns}">${keys
    .map((key) => `<figure class="gallery__item" data-reveal><div class="gallery__media">${img(key, locale, { ratio, sizes, widths: columns === 1 ? [768, 1280, 1920] : [480, 720, 960] })}</div></figure>`)
    .join('')}</div>`;
}

export function split({ locale, image, content, reverse = false, eager = false, ratio = '4:5', mod = '' }) {
  return `<div class="split${reverse ? ' split--reverse' : ''}${mod ? ' ' + mod : ''}">
    <figure class="split__media" data-reveal="image">${img(image, locale, { ratio, sizes: '(max-width: 899px) 100vw, 50vw', widths: [480, 720, 960, 1280], eager })}</figure>
    <div class="split__content" data-reveal>${content}</div>
  </div>`;
}

/** Address block shared by footer, contact and La Maison. */
export function addressBlock(t, { withHours = true, withLinks = false } = {}) {
  const a = site.address;
  return `<address class="address">
    <p class="address__row">${icon('pin', { size: 16, stroke: 1.4 })}<span>Maison Minaé<br>${esc(a.line1)}<br>${esc(a.line2)}<br>${esc(a.district)}, ${a.postalCode} ${esc(a.city)}</span></p>
    <p class="address__row">${icon('phone', { size: 16, stroke: 1.4 })}<a href="${telHref()}">${esc(t.code === 'fr' ? site.phoneDisplay : site.phoneIntl)}</a></p>
    ${withHours ? `<p class="address__row">${icon('clock', { size: 16, stroke: 1.4 })}<span>${esc(t.ui.hours)}</span></p>` : ''}
    ${
      withLinks
        ? `<p class="address__row">${icon('instagram', { size: 16, stroke: 1.4 })}${link(t, { href: site.links.instagram, label: esc(site.links.instagramHandle), external: true })}</p>`
        : ''
    }
  </address>`;
}
