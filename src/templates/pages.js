import { site, localePath, bookingConfig, bookingSlots, timeLabel } from '../content/site.js';
import { img, images, galleryOrder, srcset, altText } from '../content/images.js';
import { categories, categoryById, servicesIn, publishedServices, brands, priceLabel } from '../content/services.js';
import {
  esc,
  icon,
  cta,
  eyebrow,
  sectionHead,
  pageHero,
  pageIntro,
  faq,
  bookBand,
  gallery,
  split,
  addressBlock,
  telHref,
  jsonForScript
} from './components.js';

const paragraphs = (list) => list.map((p) => `<p class="section-copy">${esc(p)}</p>`).join('');
const reserveHref = (locale, serviceId) => `${localePath(locale, 'reservation')}${serviceId ? `?service=${serviceId}` : ''}#demande`;

// Universes: editorial asymmetric layout (two tall features, then three).
function universes(t, locale, { headingLevel = 3 } = {}) {
  return `<ol class="universes">${categories
    .map((c, i) => {
      const big = i < 2;
      return `<li class="universe${big ? ' universe--feature' : ''}" data-reveal>
        <a class="universe__media" href="${localePath(locale, c.route)}" tabindex="-1" aria-hidden="true">${img(c.images.card, locale, {
          ratio: big ? '4:5' : '3:4',
          sizes: big ? '(max-width: 899px) 100vw, 50vw' : '(max-width: 899px) 100vw, 33vw'
        })}</a>
        <p class="universe__number">${c.number}</p>
        <h${headingLevel} class="universe__title"><a href="${localePath(locale, c.route)}">${esc(c[locale].name)}</a></h${headingLevel}>
        <p class="universe__text">${esc(c[locale].card)}</p>
        <span class="universe__more" aria-hidden="true">${esc(t.ui.discover)}${icon('arrow', { size: 12, stroke: 1.6 })}</span>
      </li>`;
    })
    .join('')}</ol>`;
}

// ---------------- Home ----------------
function home(t, locale) {
  const h = t.home;
  const hero = `<section class="hero hero--home" aria-labelledby="hero-title">
    <div class="hero__media">${img('maisonLounge', locale, { ratio: '16:9', sizes: '100vw', widths: [768, 1280, 1920, 2560], eager: true })}<div class="hero__shade"></div></div>
    <div class="hero__inner frame">
      <p class="hero__eyebrow">${esc(h.hero.eyebrow)}</p>
      <h1 class="hero__title" id="hero-title">${esc(h.hero.titleA)} <em>${esc(h.hero.titleB)}</em></h1>
      <p class="hero__text">${esc(h.hero.text)}</p>
      <p class="hero__actions">
        ${cta(t, { href: localePath(locale, 'reservation'), label: h.hero.cta, variant: 'light' })}
        <a class="hero__link" href="${localePath(locale, 'prestations')}">${esc(h.hero.secondary)}</a>
      </p>
    </div>
    <p class="hero__corner">${esc(h.hero.corner)}</p>
  </section>`;

  const maison = `<section class="section" aria-labelledby="maison-title">
    <div class="section__inner">
      ${split({
        locale,
        image: 'maisonArch',
        content: `${eyebrow(h.maison.eyebrow)}<h2 class="section-title" id="maison-title">${esc(h.maison.title)}</h2>${paragraphs(h.maison.paragraphs)}
          <p class="split__quote">« ${esc(h.maison.tagline)} »</p>
          ${cta(t, { href: localePath(locale, 'maison'), label: h.maison.cta, variant: 'text', withArrow: true })}`
      })}
    </div>
  </section>`;

  const expertise = `<section class="section section--ivory" aria-labelledby="universes-title">
    <div class="section__inner">
      <div class="section-row" data-reveal>
        <div>${eyebrow(h.universes.eyebrow)}<h2 class="section-title" id="universes-title">${esc(h.universes.title)}</h2></div>
        ${cta(t, { href: localePath(locale, 'prestations'), label: h.universes.link, variant: 'text', withArrow: true })}
      </div>
      ${universes(t, locale)}
    </div>
  </section>`;

  const signature = `<section class="signature" aria-labelledby="signature-title">
    <div class="signature__inner">
      <figure class="signature__media" data-reveal="image">${img('headspaWash', locale, { ratio: '4:5', sizes: '(max-width: 899px) 100vw, 50vw', widths: [480, 720, 960, 1280] })}</figure>
      <div class="signature__content" data-reveal>
        ${eyebrow(h.signature.eyebrow, 'light')}
        <h2 class="section-title" id="signature-title">${esc(h.signature.title)}</h2>
        <p class="section-copy">${esc(h.signature.text)}</p>
        <p class="signature__quote">« ${esc(h.signature.quote)} »</p>
        ${cta(t, { href: localePath(locale, 'head-spa'), label: h.signature.cta, variant: 'light' })}
      </div>
    </div>
  </section>`;

  const haircare = `<section class="section" aria-labelledby="haircare-title">
    <div class="section__inner">
      ${split({
        locale,
        image: 'hairPortrait',
        reverse: true,
        content: `${eyebrow(h.haircare.eyebrow)}<h2 class="section-title section-title--en" id="haircare-title" lang="en">${esc(h.haircare.title)}</h2>
          <p class="section-copy">${esc(h.haircare.text)}</p>
          <ol class="needs">${h.haircare.needs.map((n, i) => `<li><span class="needs__num">${String(i + 1).padStart(2, '0')}</span>${esc(n)}</li>`).join('')}</ol>
          <p class="section-note">${esc(h.haircare.note)}</p>
          ${cta(t, { href: localePath(locale, 'coiffure'), label: h.haircare.cta, variant: 'outline' })}`
      })}
    </div>
  </section>`;

  const diagnosis = `<section class="section section--ivory" aria-labelledby="diagnosis-title">
    <div class="section__inner diagnosis">
      <figure class="diagnosis__media" data-reveal="image">${img('diagSkin', locale, { ratio: '4:5', sizes: '(max-width: 899px) 100vw, 40vw', widths: [480, 720, 960] })}</figure>
      <div class="diagnosis__content">
        <header data-reveal>${eyebrow(h.diagnosis.eyebrow)}<h2 class="section-title" id="diagnosis-title">${esc(h.diagnosis.title)}</h2></header>
        <ol class="points">${h.diagnosis.points
          .map(([title, text], i) => `<li class="point" data-reveal><span class="point__num">${String(i + 1).padStart(2, '0')}</span><h3 class="point__title">${esc(title)}</h3><p class="point__text">${esc(text)}</p></li>`)
          .join('')}</ol>
        <p data-reveal>${cta(t, { href: localePath(locale, 'diagnostic'), label: h.diagnosis.cta, variant: 'text', withArrow: true })}</p>
      </div>
    </div>
  </section>`;

  const experience = `<section class="section experience" aria-labelledby="experience-title">
    <div class="section__inner experience__grid">
      <figure class="experience__main" data-reveal="image">${img('maisonVanity', locale, { ratio: '4:5', sizes: '(max-width: 899px) 100vw, 55vw', widths: [480, 720, 960, 1280] })}</figure>
      <div class="experience__side">
        <header class="experience__text" data-reveal>${eyebrow(h.experience.eyebrow)}<h2 class="section-title" id="experience-title">${esc(h.experience.title)}</h2><p class="section-copy">${esc(h.experience.text)}</p>
          ${cta(t, { href: localePath(locale, 'galerie'), label: h.experience.cta, variant: 'text', withArrow: true })}</header>
        <div class="experience__pair">
          <figure data-reveal="image">${img('maisonFlowers', locale, { ratio: '3:4', sizes: '(max-width: 899px) 50vw, 22vw' })}</figure>
          <figure data-reveal="image">${img('maisonNiche', locale, { ratio: '3:4', sizes: '(max-width: 899px) 50vw, 22vw' })}</figure>
        </div>
      </div>
    </div>
  </section>`;

  return [hero, maison, expertise, signature, haircare, diagnosis, experience, faq(t, t.faq.items), bookBand(t, locale)].join('\n');
}

// ---------------- La Maison ----------------
function maison(t, locale) {
  const m = t.maison;
  return [
    pageHero({ locale, image: 'maisonArch', eyebrow: m.hero.eyebrow, title: esc(m.hero.title) }),
    `<section class="section" aria-labelledby="approach-title">
      <div class="section__inner">
        ${split({
          locale,
          image: 'maisonVanity',
          content: `${eyebrow(m.intro.eyebrow)}<h2 class="section-title" id="approach-title">${esc(m.intro.title)}</h2>${paragraphs(m.intro.paragraphs)}`
        })}
      </div>
    </section>`,
    `<section class="section section--ivory" aria-labelledby="pillars-title">
      <div class="section__inner">
        ${sectionHead({ eyebrow: m.pillars.eyebrow, title: esc(m.pillars.title), id: 'pillars-title' })}
        <ol class="pillars">${m.pillars.items
          .map(([title, text], i) => `<li class="pillar" data-reveal><span class="pillar__num">${String(i + 1).padStart(2, '0')}</span><h3 class="pillar__title">${esc(title)}</h3><p>${esc(text)}</p></li>`)
          .join('')}</ol>
      </div>
    </section>`,
    `<section class="section" aria-labelledby="maison-universes">
      <div class="section__inner">
        ${sectionHead({ eyebrow: t.home.universes.eyebrow, title: esc(t.home.universes.title), id: 'maison-universes' })}
        ${universes(t, locale)}
      </div>
    </section>`,
    `<section class="section section--ivory" aria-labelledby="visit-title">
      <div class="section__inner">
        ${split({
          locale,
          image: 'maisonLounge',
          reverse: true,
          content: `${eyebrow(m.visit.eyebrow)}<h2 class="section-title" id="visit-title">${esc(m.visit.title)}</h2>${addressBlock(t, { withLinks: true })}
            <p class="actions">${cta(t, { href: site.links.maps, label: t.contact.map, variant: 'outline', external: true })}${cta(t, { href: telHref(), label: t.ui.call, iconName: 'phone' })}</p>`
        })}
      </div>
    </section>`,
    bookBand(t, locale)
  ].join('\n');
}

// ---------------- Prestations (index) ----------------
function prestations(t, locale) {
  const p = t.prestations;
  return [
    pageHero({ locale, image: 'hairWaves', eyebrow: p.hero.eyebrow, title: esc(p.hero.title), text: p.hero.text }),
    `<section class="section" aria-label="${esc(p.hero.eyebrow)}">
      <div class="section__inner">${universes(t, locale, { headingLevel: 2 })}</div>
    </section>`,
    faq(t, t.faq.items),
    bookBand(t, locale)
  ].join('\n');
}

// ---------------- Service page (one per universe) ----------------
function servicePage(categoryId) {
  return (t, locale) => {
    const c = categoryById(categoryId);
    const d = c[locale];
    const s = t.service;
    const list = servicesIn(c.id);
    const [firstImage, ...moreImages] = c.images.gallery;

    const intro = `<section class="section section--centered service-intro" aria-label="${esc(d.name)}">
      <div class="section__inner"><p class="lead" data-reveal>${esc(d.intro)}</p></div>
    </section>`;

    const philosophy = `<section class="section section--ivory" aria-labelledby="philo-title">
      <div class="section__inner">
        ${split({
          locale,
          image: firstImage,
          content: `<h2 class="section-title" id="philo-title">${esc(d.philosophyTitle)}</h2><p class="section-copy">${esc(d.philosophy)}</p>${d.note ? `<p class="section-note">${esc(d.note)}</p>` : ''}`
        })}
      </div>
    </section>`;

    const servicesBlock = `<section class="section" aria-labelledby="list-title">
      <div class="section__inner section__inner--narrow">
        ${sectionHead({ eyebrow: s.servicesEyebrow, title: esc(s.servicesTitle), id: 'list-title' })}
        <ul class="service-list">${list.map((sv) => serviceRow(t, locale, sv)).join('')}</ul>
      </div>
    </section>`;

    const steps = d.steps
      ? `<section class="section section--ivory" aria-labelledby="steps-title">
      <div class="section__inner">
        ${sectionHead({ eyebrow: s.experienceEyebrow, title: esc(s.experienceTitle), id: 'steps-title' })}
        <ol class="steps steps--${d.steps.length}">${d.steps
          .map(([title, text], i) => `<li class="step" data-reveal><span class="step__num">${String(i + 1).padStart(2, '0')}</span><h3 class="step__title">${esc(title)}</h3><p>${esc(text)}</p></li>`)
          .join('')}</ol>
      </div>
    </section>`
      : '';

    const analyses = d.analyses
      ? `<section class="section section--ivory" aria-labelledby="analyses-title">
      <div class="section__inner">
        ${sectionHead({ title: esc(s.analysesEyebrow), id: 'analyses-title' })}
        <div class="analyses">${d.analyses
          .map(
            ([title, text, chips]) => `<article class="analysis" data-reveal><h3 class="analysis__title">${esc(title)}</h3><p>${esc(text)}</p><ul class="analysis__chips">${chips
              .map((x) => `<li>${esc(x)}</li>`)
              .join('')}</ul></article>`
          )
          .join('')}</div>
      </div>
    </section>`
      : '';

    const photos = moreImages.length
      ? `<section class="section" aria-label="${esc(s.galleryEyebrow)}">
      <div class="section__inner">${gallery(locale, moreImages, { columns: Math.min(moreImages.length, 3), ratio: moreImages.length === 1 ? '21:9' : moreImages.length === 2 ? '4:3' : '4:5' })}</div>
    </section>`
      : '';

    const brandBlock = c.brands
      ? `<section class="section section--ivory" aria-labelledby="brands-title">
      <div class="section__inner">
        ${sectionHead({ eyebrow: s.brandsEyebrow, title: esc(s.brandsTitle), id: 'brands-title' })}
        <div class="brand-cards">${c.brands.map((id) => brandCard(t, locale, brands.find((b) => b.id === id), { compact: true })).join('')}</div>
      </div>
    </section>`
      : '';

    const related = `<section class="section" aria-labelledby="related-title">
      <div class="section__inner">
        ${sectionHead({ eyebrow: s.relatedEyebrow, title: esc(t.home.universes.title), id: 'related-title' })}
        <ul class="related">${c.related
          .map((id) => {
            const r = categoryById(id);
            return `<li class="related__item" data-reveal><a href="${localePath(locale, r.route)}"><span class="related__media">${img(r.images.card, locale, {
              ratio: '4:3',
              sizes: '(max-width: 899px) 100vw, 50vw'
            })}</span><span class="related__number">${r.number}</span><span class="related__name">${esc(r[locale].name)}</span></a></li>`;
          })
          .join('')}</ul>
      </div>
    </section>`;

    return [
      pageHero({ locale, image: c.images.hero, eyebrow: d.name, title: esc(d.title), number: c.number }),
      intro,
      philosophy,
      servicesBlock,
      steps,
      analyses,
      photos,
      brandBlock,
      faq(t, d.faq, { title: s.faqTitle, id: 'service-faq' }),
      bookBand(t, locale),
      related
    ].join('\n');
  };
}

function serviceRow(t, locale, sv) {
  return `<li class="service-row" id="${sv.id}" data-reveal>
    <div class="service-row__copy"><h3 class="service-row__name">${esc(sv.name[locale])}</h3><p class="service-row__desc">${esc(sv.description[locale])}</p></div>
    <p class="service-row__price"><span class="visually-hidden">${esc(t.ui.priceLabel)} : </span>${esc(priceLabel(sv, locale))}</p>
    <a class="service-row__book" href="${reserveHref(locale, sv.id)}">${esc(t.tarifs.book)}<span class="visually-hidden"> — ${esc(sv.name[locale])}</span>${icon('arrow', { size: 12, stroke: 1.6 })}</a>
  </li>`;
}

/** level: heading level of the brand name (2 on the brands page, 3 inside a titled section). */
function brandCard(t, locale, b, { compact = false, level = 3 } = {}) {
  const d = b[locale];
  return `<article class="brand-card${compact ? ' brand-card--compact' : ''}" id="${b.id}" data-reveal>
    <p class="brand-card__role">${esc(d.role)}</p>
    <h${level} class="brand-card__name">${esc(b.name)}</h${level}>
    <p class="brand-card__text">${esc(d.text)}</p>
    <ul class="brand-card__list">${d.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  </article>`;
}

// ---------------- Nos marques ----------------
function marques(t, locale) {
  const m = t.marques;
  return [
    pageHero({ locale, image: 'maisonNiche', eyebrow: m.hero.eyebrow, title: esc(m.hero.title), text: m.hero.text }),
    `<section class="section" aria-label="${esc(m.hero.eyebrow)}">
      <div class="section__inner">
        <div class="brand-cards brand-cards--full">${brands.map((b) => brandCard(t, locale, b, { level: 2 })).join('')}</div>
        <p class="brands__disclaimer">${esc(m.disclaimer)}</p>
        <p class="brands__cta">${cta(t, { href: localePath(locale, 'coiffure'), label: m.cta, variant: 'outline' })}</p>
      </div>
    </section>`,
    bookBand(t, locale)
  ].join('\n');
}

// ---------------- Galerie ----------------
function galerie(t, locale) {
  const g = t.galerie;
  // A filter only exists for a category that actually has photos.
  const present = new Set(galleryOrder.map((key) => images[key].tag));
  const tags = ['all', ...['coiffure', 'ongles', 'head-spa', 'soins', 'maison'].filter((tag) => present.has(tag))];
  const items = galleryOrder
    .map((key, i) => {
      const tag = images[key].tag;
      return `<li class="masonry__item" data-tag="${tag}">
        <button class="masonry__open" type="button" data-lightbox-index="${i}" data-full="${esc(srcset(key, '4:5', [720, 960, 1280]))}" data-alt="${esc(altText(key, locale))}" data-tag-label="${esc(g.filters[tag])}">
          ${img(key, locale, { ratio: '4:5', sizes: '(max-width: 599px) 50vw, (max-width: 1023px) 33vw, 25vw', widths: [360, 540, 720] })}
          <span class="masonry__tag">${esc(g.filters[tag])}</span>
          <span class="visually-hidden">${esc(g.open)}</span>
        </button>
      </li>`;
    })
    .join('');
  return [
    pageIntro({
      eyebrow: g.hero.eyebrow,
      title: esc(g.hero.title),
      extra: `<div class="filters" role="group" aria-label="${esc(g.filtersLabel)}" data-filters>${tags
        .map((tag) => `<button class="filter" type="button" data-filter="${tag}" aria-pressed="${tag === 'all'}">${esc(g.filters[tag])}</button>`)
        .join('')}</div>`
    }),
    `<section class="section section--tight" aria-label="${esc(g.hero.eyebrow)}">
      <div class="section__inner">
        ${site.imagery === 'illustrative' ? `<p class="gallery-note">${esc(g.note)}</p>` : ''}
        <ul class="masonry" data-gallery>${items}</ul>
        <p class="gallery-empty" data-gallery-empty hidden>${esc(g.empty)}</p>
        <p class="gallery__more">${cta(t, { href: site.links.instagram, label: g.instagram, variant: 'text', external: true, withArrow: true })}</p>
      </div>
    </section>
    <dialog class="lightbox" data-lightbox aria-label="${esc(g.hero.title)}">
      <div class="lightbox__frame">
        <img class="lightbox__img" src="${srcset(galleryOrder[0], '4:5', [720]).split(' ')[0]}" alt="${esc(altText(galleryOrder[0], locale))}" sizes="(max-width: 767px) 100vw, 70vh" loading="lazy" decoding="async">
        <p class="lightbox__error" data-lightbox-error hidden>${esc(g.lightbox.error)}</p>
        <p class="lightbox__caption"><span data-lightbox-tag></span><span data-lightbox-counter data-template="${esc(g.lightbox.counter('{i}', '{n}'))}"></span></p>
      </div>
      <button class="lightbox__btn lightbox__close" type="button" data-lightbox-close aria-label="${esc(g.lightbox.close)}">${icon('close', { size: 22, stroke: 1.3 })}</button>
      <button class="lightbox__btn lightbox__prev" type="button" data-lightbox-prev aria-label="${esc(g.lightbox.prev)}">${icon('chevronLeft', { size: 26, stroke: 1.2 })}</button>
      <button class="lightbox__btn lightbox__next" type="button" data-lightbox-next aria-label="${esc(g.lightbox.next)}">${icon('chevronRight', { size: 26, stroke: 1.2 })}</button>
    </dialog>`,
    bookBand(t, locale)
  ].join('\n');
}

// ---------------- Tarifs ----------------
function tarifs(t, locale) {
  const p = t.tarifs;
  const groups = categories
    .map((c) => {
      const list = servicesIn(c.id);
      if (!list.length) return '';
      return `<section class="price-group" id="tarifs-${c.id}" data-price-group="${c.id}" aria-labelledby="pg-${c.id}">
        <header class="price-group__head"><span class="price-group__num">${c.number}</span><h2 class="price-group__title" id="pg-${c.id}">${esc(c[locale].name)}</h2>
          <a class="price-group__link" href="${localePath(locale, c.route)}">${esc(t.ui.discover)}${icon('arrow', { size: 12, stroke: 1.6 })}</a></header>
        <ul class="service-list">${list.map((sv) => serviceRow(t, locale, sv)).join('')}</ul>
      </section>`;
    })
    .join('');
  return [
    pageIntro({
      eyebrow: p.hero.eyebrow,
      title: esc(p.hero.title),
      text: p.hero.text,
      extra: `<div class="filters" role="group" aria-label="${esc(p.filtersLabel)}" data-price-filters>
        <button class="filter" type="button" data-filter="all" aria-pressed="true">${esc(p.all)}</button>
        ${categories.map((c) => `<button class="filter" type="button" data-filter="${c.id}" aria-pressed="false">${esc(c[locale].short)}</button>`).join('')}
      </div>`
    }),
    `<section class="section section--tight" aria-label="${esc(p.hero.eyebrow)}"><div class="section__inner section__inner--narrow price-groups">${groups}</div></section>`,
    bookBand(t, locale)
  ].join('\n');
}

// ---------------- Réservation ----------------
function reservation(t, locale) {
  const r = t.reservation;
  const f = r.form;
  const channels = `<div class="channels">
    <a class="channel" href="${telHref()}" data-reveal>
      ${icon('phone', { size: 22, stroke: 1.3 })}
      <span class="channel__title">${esc(r.channels.phoneTitle)}</span>
      <span class="channel__value">${esc(locale === 'fr' ? site.phoneDisplay : site.phoneIntl)}</span>
      <span class="channel__text">${esc(r.channels.phoneText)}</span>
    </a>
    <a class="channel" href="${site.links.instagramMessage}" target="_blank" rel="noopener" data-reveal>
      ${icon('instagram', { size: 22, stroke: 1.3 })}
      <span class="channel__title">${esc(r.channels.messageTitle)}</span>
      <span class="channel__value">${esc(site.links.instagramHandle)}</span>
      <span class="channel__text">${esc(r.channels.messageText)}</span>
      <span class="visually-hidden">${esc(t.ui.newTab)}</span>
    </a>
  </div>`;

  const catOptions = categories
    .map((c) => `<label class="choice"><input type="radio" name="category" value="${c.id}" required><span class="choice__box"><span class="choice__num">${c.number}</span><span class="choice__name">${esc(c[locale].name)}</span></span></label>`)
    .join('');
  const svcOptions = publishedServices()
    .map(
      (sv) =>
        `<label class="choice" data-category="${sv.category}"><input type="radio" name="service" value="${sv.id}" data-label="${esc(sv.name[locale])}" required><span class="choice__box"><span class="choice__name">${esc(sv.name[locale])}</span><span class="choice__text">${esc(
          priceLabel(sv, locale)
        )}</span></span></label>`
    )
    .join('');
  // Everything the script needs, as escaped JSON (no inline code: compatible with the CSP).
  const payload = {
    locale,
    config: bookingConfig(),
    endpoint: site.booking.requestEndpoint,
    messages: f.messages,
    labels: {
      ...f.summary,
      intro: f.messageIntro,
      next: f.next,
      review: f.review,
      stepOf: f.stepOf('{i}', '{n}')
    }
  };
  const err = (name) => `<span class="field__error" id="err-${name}" data-error-for="${name}" role="alert"></span>`;

  const form = `<section class="section section--ivory booking-section" id="demande" aria-labelledby="form-title">
    <div class="section__inner section__inner--narrow">
      ${sectionHead({ eyebrow: f.eyebrow, title: esc(f.title), id: 'form-title', text: f.intro })}
      <noscript><p class="booking__nojs">${esc(f.noJs)}</p></noscript>
      <p class="booking__nojs" data-booking-fallback hidden>${esc(f.noJs)}</p>
      <script type="application/json" id="booking-data">${jsonForScript(payload)}</script>
      <form class="booking" data-booking novalidate aria-labelledby="form-title">
        <ol class="booking__progress" aria-hidden="true">${f.steps.map((s, i) => `<li data-progress="${i + 1}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(s)}</li>`).join('')}</ol>
        <p class="booking__stepinfo" data-step-info aria-live="polite"></p>

        <fieldset class="booking__step" data-step="1" aria-describedby="err-category">
          <legend class="booking__legend">${esc(f.categoryLegend)}</legend>
          <div class="choices choices--categories">${catOptions}</div>
          ${err('category')}
        </fieldset>

        <fieldset class="booking__step" data-step="2" aria-describedby="err-service" hidden>
          <legend class="booking__legend">${esc(f.serviceLegend)}</legend>
          <div class="choices">${svcOptions}
            <label class="choice" data-category="*"><input type="radio" name="service" value="conseil" data-label="${esc(f.serviceAdvice)}" required><span class="choice__box"><span class="choice__name">${esc(f.serviceAdvice)}</span><span class="choice__text">${esc(f.serviceAdviceText)}</span></span></label>
          </div>
          ${err('service')}
        </fieldset>

        <fieldset class="booking__step" data-step="3" hidden>
          <legend class="booking__legend">${esc(f.steps[2])}</legend>
          <div class="fields fields--2">
            <p class="field"><label for="bk-date">${esc(f.dateLabel)}</label><input id="bk-date" name="date" type="date" required aria-describedby="err-date">${err('date')}</p>
            <p class="field"><label for="bk-time">${esc(f.timeLabel)}</label><select id="bk-time" name="time" required aria-describedby="bk-time-hint err-time"><option value="">—</option>${bookingSlots()
              .map((tm) => `<option value="${tm}">${esc(timeLabel(tm, locale))}</option>`)
              .join('')}</select><span class="field__hint" id="bk-time-hint">${esc(f.timeHint)}</span>${err('time')}</p>
          </div>
        </fieldset>

        <fieldset class="booking__step" data-step="4" hidden>
          <legend class="booking__legend">${esc(f.steps[3])}</legend>
          <div class="fields">
            <p class="field"><label for="bk-name">${esc(f.nameLabel)}</label><input id="bk-name" name="name" type="text" autocomplete="name" required maxlength="80" aria-describedby="err-name">${err('name')}</p>
            <p class="field"><label for="bk-phone">${esc(f.phoneLabel)}</label><input id="bk-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="24" aria-describedby="bk-phone-hint err-phone"><span class="field__hint" id="bk-phone-hint">${esc(f.phoneHint)}</span>${err('phone')}</p>
            <p class="field"><label for="bk-note">${esc(f.noteLabel)}</label><textarea id="bk-note" name="note" rows="3" maxlength="400" placeholder="${esc(f.notePlaceholder)}"></textarea></p>
          </div>
        </fieldset>

        <section class="booking__step booking__review" data-step="5" hidden aria-labelledby="review-title">
          <h3 class="booking__legend" id="review-title">${esc(f.summaryTitle)}</h3>
          <dl class="summary" data-summary></dl>
          <label class="visually-hidden" for="bk-message">${esc(f.summaryTitle)}</label>
          <textarea class="summary__message" id="bk-message" data-message readonly rows="7"></textarea>
          <p class="booking__disclaimer">${esc(f.disclaimer)}</p>
          <h4 class="booking__send-title">${esc(f.sendTitle)}</h4>
          <div class="booking__send">
            ${site.booking.requestEndpoint ? `<button class="cta cta--primary" type="button" data-send-endpoint><span>${esc(f.sendEndpoint)}</span></button>` : ''}
            <button class="cta ${site.booking.requestEndpoint ? 'cta--outline' : 'cta--primary'}" type="button" data-copy>${icon('copy', { size: 15, stroke: 1.5 })}<span>${esc(f.copy)}</span></button>
            <a class="cta cta--outline" href="${site.links.instagramMessage}" target="_blank" rel="noopener" data-open-instagram>${icon('instagram', { size: 15, stroke: 1.5 })}<span>${esc(f.openInstagram)}</span><span class="visually-hidden"> ${esc(t.ui.newTab)}</span></a>
            <a class="cta cta--outline" href="${telHref()}" data-call>${icon('phone', { size: 15, stroke: 1.5 })}<span>${esc(f.sendCall)}</span></a>
          </div>
          <p class="booking__howto">${esc(f.sendHowTo)}</p>
          <p class="booking__again" data-again hidden><button class="cta cta--text" type="button" data-new-request><span>${esc(f.newRequest)}</span></button></p>
        </section>

        <p class="booking__status" data-status role="status" aria-live="polite"></p>
        <div class="booking__nav" data-nav>
          <button class="cta cta--text booking__back" type="button" data-back hidden><span>${esc(f.back)}</span></button>
          <button class="cta cta--primary booking__next" type="button" data-next><span>${esc(f.next)}</span></button>
        </div>
      </form>
    </div>
  </section>`;

  return [pageIntro({ eyebrow: r.hero.eyebrow, title: esc(r.hero.title), text: r.hero.text, extra: channels }), form, faq(t, t.faq.items.slice(0, 3))].join('\n');
}

// ---------------- Contact ----------------
function contact(t, locale) {
  const c = t.contact;
  return [
    pageHero({ locale, image: 'maisonLounge', eyebrow: c.hero.eyebrow, title: esc(c.hero.title) }),
    `<section class="section" aria-label="${esc(c.hero.eyebrow)}">
      <div class="section__inner contact">
        <div class="contact__details" data-reveal>
          ${addressBlock(t, { withLinks: true })}
          <p class="actions">
            ${cta(t, { href: telHref(), label: t.ui.call, iconName: 'phone' })}
            ${cta(t, { href: site.links.instagramMessage, label: c.write, variant: 'outline', external: true, iconName: 'instagram' })}
          </p>
          <p>${cta(t, { href: site.links.maps, label: c.map, variant: 'text', external: true, withArrow: true })}</p>
        </div>
        <figure class="contact__media" data-reveal="image">${img('maisonArch', locale, { ratio: '4:5', sizes: '(max-width: 899px) 100vw, 50vw', widths: [480, 720, 960, 1280] })}</figure>
      </div>
    </section>`,
    faq(t, t.faq.items.slice(0, 3)),
    bookBand(t, locale)
  ].join('\n');
}

// ---------------- Privacy ----------------
function privacy(t, locale) {
  const p = t.privacy;
  return [
    `<section class="section legal" aria-labelledby="legal-title">
      <div class="legal__inner">
        <h1 class="section-title section-title--page" id="legal-title">${esc(p.title)}</h1>
        <p class="legal__updated">${esc(p.updated)}</p>
        ${p.sections.map(([h, text]) => `<h2>${esc(h)}</h2><p>${esc(text)}</p>`).join('')}
      </div>
    </section>`,
    bookBand(t, locale)
  ].join('\n');
}

// ---------------- 404 ----------------
function notFound(t, locale) {
  const n = t.notFound;
  return pageIntro({
    eyebrow: n.eyebrow,
    title: esc(n.title),
    text: n.text,
    extra: `<p class="actions actions--center">${cta(t, { href: localePath(locale, 'home'), label: n.home })}${cta(t, { href: localePath(locale, 'prestations'), label: n.services, variant: 'outline' })}</p>`
  });
}

export const pages = [
  { route: 'home', metaKey: 'home', render: home, structuredData: true },
  { route: 'maison', metaKey: 'maison', render: maison, structuredData: true },
  { route: 'prestations', metaKey: 'prestations', render: prestations },
  ...categories.map((c) => ({ route: c.route, metaKey: c.route, render: servicePage(c.id) })),
  { route: 'marques', metaKey: 'marques', render: marques },
  { route: 'galerie', metaKey: 'galerie', render: galerie },
  { route: 'tarifs', metaKey: 'tarifs', render: tarifs },
  { route: 'reservation', metaKey: 'reservation', render: reservation },
  { route: 'contact', metaKey: 'contact', render: contact, structuredData: true },
  { route: 'privacy', metaKey: 'privacy', render: privacy }
];

export { notFound };
