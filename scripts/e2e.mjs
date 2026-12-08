// End-to-end checks in a real (headless) browser. Requires the dev server (npm run serve).
//   node scripts/e2e.mjs            full run: responsive sweep + interaction tests
//   node scripts/e2e.mjs --quick    interaction tests only
// Never follows Instagram, phone or Maps links and never submits anything externally.
import { launch, sleep } from './lib/cdp.mjs';
import { routes } from '../src/content/site.js';

const BASE = process.env.BASE_URL || 'http://localhost:4321';
const quick = process.argv.includes('--quick');
const VIEWPORTS = [
  [1920, 1080],
  [1440, 900],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [375, 667],
  [320, 568]
];
const PATHS = Object.values(routes).flatMap((p) => [p, '/en' + p]);

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? '  ✓' : '  ✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const browser = await launch();
try {
  // ---------- 1. Responsive sweep ----------
  if (!quick) {
    console.log(`Responsive sweep: ${PATHS.length} pages × ${VIEWPORTS.length} viewports`);
    for (const [width, height] of VIEWPORTS) {
      const page = await browser.newPage({ width, height });
      const issues = [];
      for (const path of PATHS) {
        await page.goto(BASE + path);
        const r = await page.evaluate(`(async () => {
          document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'));
          const start = Date.now();
          while ([...document.images].some((i) => !i.complete) && Date.now() - start < 8000) await new Promise((r) => setTimeout(r, 50));
          const cw = document.documentElement.clientWidth;
          const over = [...document.querySelectorAll('body *')].filter((e) => {
            const b = e.getBoundingClientRect();
            return b.width && b.right > cw + 1 && !e.closest('.drawer, .dropdown-panel, dialog, .hero__media');
          }).map((e) => e.className.baseVal ?? e.className).slice(0, 3);
          const broken = [...document.images].filter((i) => i.complete && !i.naturalWidth && !i.closest('dialog')).map((i) => i.currentSrc || i.src).slice(0, 3);
          const end = document.querySelector('.header__end').getBoundingClientRect();
          const logo = document.querySelector('.header__logo').getBoundingClientRect();
          return { sw: document.documentElement.scrollWidth, cw, over, broken, headerFits: end.right <= cw + 1 && logo.left >= 0 && end.left >= logo.right - 1 };
        })()`);
        if (r.sw > r.cw) issues.push(`${path}: horizontal scroll ${r.sw}/${r.cw} (${r.over.join(', ')})`);
        if (r.broken.length) issues.push(`${path}: broken image ${r.broken.join(', ')}`);
        if (!r.headerFits) issues.push(`${path}: header does not fit`);
      }
      if (page.errors.length) issues.push(`console: ${[...new Set(page.errors)].slice(0, 3).join(' | ')}`);
      record(`${width}×${height}: ${PATHS.length} pages fit, images load, no console errors`, issues.length === 0, issues.slice(0, 4).join(' ; '));
      await page.close();
    }
  }

  // ---------- 2. Interactions ----------
  console.log('Interaction tests');
  const desk = await browser.newPage({ width: 1440, height: 900 });

  await desk.goto(BASE + '/');
  await desk.click('.nav-item--menu [data-dropdown-toggle]');
  await sleep(450);
  let r = await desk.evaluate(`(() => { const p = document.getElementById('mega-prestations'); return { vis: getComputedStyle(p).visibility, exp: document.querySelector('.nav-item--menu [data-dropdown-toggle]').getAttribute('aria-expanded'), links: p.querySelectorAll('a').length }; })()`);
  record('Services menu opens on click (aria-expanded, 5 universes + 3 links)', r.vis === 'visible' && r.exp === 'true' && r.links === 8, JSON.stringify(r));
  await desk.key('Escape');
  await sleep(450);
  r = await desk.evaluate(`getComputedStyle(document.getElementById('mega-prestations')).visibility`);
  record('Services menu closes with Escape', r === 'hidden', r);

  await desk.goto(BASE + '/prestations/onglerie/');
  await desk.click('.lang__toggle');
  await sleep(300);
  r = await desk.evaluate(`[...document.querySelectorAll('#lang-menu a')].map((a) => a.getAttribute('href') + (a.hasAttribute('aria-current') ? '*' : '')).join(' ')`);
  record('Language menu links to the same page in each language', r === '/prestations/onglerie/* /en/prestations/onglerie/', r);

  await desk.goto(BASE + '/');
  await desk.click('.faq__item summary');
  await sleep(200);
  r = await desk.evaluate(`document.querySelector('.faq__item').open`);
  record('FAQ item opens', r === true);

  await desk.goto(BASE + '/galerie/');
  const count = () => desk.evaluate(`document.querySelectorAll('[data-gallery] [data-tag]:not([hidden])').length`);
  r = await count();
  await desk.click('[data-filter="ongles"]');
  const ongles = await count();
  const pressed = await desk.evaluate(`document.querySelector('[data-filter="ongles"]').getAttribute('aria-pressed')`);
  await desk.click('[data-filter="all"]');
  record('Gallery filters (12 → 3 nails → 12)', r === 12 && ongles === 3 && pressed === 'true' && (await count()) === 12, `${r} → ${ongles} → ${await count()}`);
  await desk.click('[data-lightbox-index="0"]');
  await sleep(300);
  const opened = await desk.evaluate(`document.querySelector('[data-lightbox]').open`);
  await desk.key('ArrowRight');
  await sleep(200);
  const counter = await desk.evaluate(`document.querySelector('[data-lightbox-counter]').textContent`);
  const alt = await desk.evaluate(`document.querySelector('.lightbox__img').alt`);
  await desk.key('Escape');
  await sleep(300);
  const closed = await desk.evaluate(`!document.querySelector('[data-lightbox]').open && document.activeElement.matches('[data-lightbox-index]')`);
  record('Lightbox opens, arrow keys navigate, Escape closes and returns focus', opened && counter === '2 / 12' && !!alt && closed, `${counter}, alt="${alt}"`);

  await desk.goto(BASE + '/tarifs/');
  await desk.click('[data-filter="head-spa"]');
  r = await desk.evaluate(`[...document.querySelectorAll('[data-price-group]')].filter((g) => !g.hidden).map((g) => g.dataset.priceGroup).join(',')`);
  const prices = await desk.evaluate(`[...document.querySelectorAll('.service-row__price')].map((p) => p.textContent.trim())`);
  record('Prices filter shows one universe; every price reads "Tarif sur demande" or included', r === 'head-spa' && prices.every((p) => /Tarif sur demande|Offert avec/.test(p)), `${r}; ${[...new Set(prices)].join(' | ')}`);

  // Booking journey
  await desk.goto(BASE + '/reservation/');
  const step = () => desk.evaluate(`[...document.querySelectorAll('[data-step]')].find((s) => !s.hidden).dataset.step`);
  await desk.click('[data-next]');
  r = await desk.evaluate(`document.querySelector('[data-error-for="category"]').textContent`);
  record('Booking: cannot continue without choosing a universe', (await step()) === '1' && r.length > 0, r);
  await desk.click('input[name="category"][value="head-spa"] + .choice__box');
  await desk.click('[data-next]');
  r = await desk.evaluate(`[...document.querySelectorAll('[data-step="2"] .choice')].filter((c) => !c.hidden).map((c) => c.querySelector('input').value).join(',')`);
  record('Booking: services filtered to the chosen universe (+ advice)', (await step()) === '2' && r === 'head-spa,conseil', r);
  await desk.click('input[name="service"][value="head-spa"] + .choice__box');
  await desk.click('[data-next]');
  await desk.evaluate(`(() => { const d = document.getElementById('bk-date'); d.value = '2020-01-01'; d.dispatchEvent(new Event('change', { bubbles: true })); document.getElementById('bk-time').value = '15:00'; })()`);
  await desk.click('[data-next]');
  r = await desk.evaluate(`document.querySelector('[data-error-for="date"]').textContent`);
  record('Booking: a past date is refused', (await step()) === '3' && r.length > 0, r);
  await desk.evaluate(`(() => { const d = document.getElementById('bk-date'); const t = new Date(d.min + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + 2); d.value = t.toISOString().slice(0, 10); })()`);
  await desk.click('[data-next]');
  await desk.click('#bk-name');
  await desk.type('Test Visiteur');
  await desk.click('#bk-phone');
  await desk.type('06 00 00 00 00');
  await desk.click('[data-next]');
  r = await desk.evaluate(`({ step: [...document.querySelectorAll('[data-step]')].find((s) => !s.hidden).dataset.step, msg: document.querySelector('[data-message]').value, dl: document.querySelector('[data-summary]').textContent, ig: document.querySelector('[data-send-instagram]').getAttribute('href'), tel: document.querySelector('.booking__send a[href^="tel:"]').getAttribute('href'), disclaimer: document.querySelector('.booking__disclaimer').textContent, endpoint: !!document.querySelector('[data-send-endpoint]') })`);
  record(
    'Booking: review shows the request, a not-confirmed notice, Instagram and phone channels only',
    r.step === '5' && /Bonjour Maison Minaé/.test(r.msg) && /Head Spa/.test(r.msg) && /vers 15h00/.test(r.msg) && /Test Visiteur/.test(r.dl) && r.ig === 'https://ig.me/m/maisonminae.ma' && r.tel === 'tel:+212537565088' && /pas une réservation confirmée/.test(r.disclaimer) && !r.endpoint,
    r.msg.split('\n').slice(2, 4).join(' / ')
  );
  // Copy without following the link.
  r = await desk.evaluate(`(async () => { const a = document.querySelector('[data-send-instagram]'); a.addEventListener('click', (e) => e.preventDefault(), { once: true }); a.click(); await new Promise((r) => setTimeout(r, 300)); return document.querySelector('[data-status]').textContent; })()`);
  record('Booking: "copy and message" prepares the text (link not followed)', r.length > 0, r);
  await desk.click('[data-back]');
  record('Booking: back button returns to the previous step', (await step()) === '4');

  await desk.goto(BASE + '/reservation/?service=soin-tokio-inkarami');
  r = await desk.evaluate(`({ step: [...document.querySelectorAll('[data-step]')].find((s) => !s.hidden).dataset.step, cat: document.querySelector('input[name="category"]:checked')?.value, svc: document.querySelector('input[name="service"]:checked')?.value })`);
  record('Booking deep link from a service row preselects universe and service', r.step === '3' && r.cat === 'coiffure' && r.svc === 'soin-tokio-inkarami', JSON.stringify(r));

  // Reveal animations: everything revealed once scrolled into view.
  await desk.goto(BASE + '/');
  r = await desk.evaluate(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); } await new Promise((r) => setTimeout(r, 600)); return document.querySelectorAll('[data-reveal]:not(.is-revealed)').length + '/' + document.querySelectorAll('[data-reveal]').length; })()`);
  record('Scroll reveals: every element revealed after scrolling', r.startsWith('0/'), `${r} still hidden`);
  record('No console errors on desktop pages', desk.errors.length === 0, desk.errors.slice(0, 3).join(' | '));
  await desk.close();

  const reduced = await browser.newPage({ width: 1440, height: 900, reducedMotion: true });
  await reduced.goto(BASE + '/la-maison/');
  r = await reduced.evaluate(`[...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity !== '1').length`);
  record('Reduced motion: no content hidden by animations', r === 0, `${r} hidden`);
  await reduced.close();

  // Mobile drawer
  const mob = await browser.newPage({ width: 390, height: 844 });
  await mob.goto(BASE + '/');
  await mob.click('.header__toggle');
  await sleep(600);
  r = await mob.evaluate(`({ open: document.body.classList.contains('drawer-open'), focus: document.activeElement.className, x: Math.round(document.getElementById('drawer').getBoundingClientRect().x), inert: document.getElementById('drawer').inert })`);
  await mob.key('Escape');
  await sleep(600);
  const after = await mob.evaluate(`({ open: document.body.classList.contains('drawer-open'), focus: document.activeElement.className, inert: document.getElementById('drawer').inert })`);
  record('Mobile drawer opens (focus inside), Escape closes and returns focus', r.open && r.x === 0 && !r.inert && /drawer__close/.test(r.focus) && !after.open && after.inert && /header__toggle/.test(after.focus), `${JSON.stringify(r)} → ${JSON.stringify(after)}`);
  r = await mob.evaluate(`(async () => {
    const bar = document.querySelector('.booking-sticky');
    const hiddenAtTop = bar.getBoundingClientRect().top >= innerHeight - 1;
    scrollTo({ top: innerHeight * 1.5, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 700));
    const shownAfter = bar.getBoundingClientRect().bottom <= innerHeight + 1;
    return { hiddenAtTop, shownAfter, book: bar.querySelector('.booking-sticky__book').getAttribute('href'), call: bar.querySelector('.booking-sticky__call').getAttribute('href') };
  })()`);
  record('Mobile booking bar: hidden on the first screen, then Réserver + click-to-call', r.hiddenAtTop && r.shownAfter && r.book === '/reservation/' && r.call === 'tel:+212537565088', JSON.stringify(r));
  await mob.close();

  // HTTP-level checks
  const res404 = await fetch(BASE + '/cette-page-nexiste-pas/');
  record('Unknown address returns the 404 page', res404.status === 404 && /Page introuvable/.test(await res404.text()));
  const redirects = [
    ['/services/', '/prestations/'],
    ['/le-studio/', '/la-maison/'],
    ['/shop/', '/nos-marques/'],
    ['/reserver/', '/reservation/'],
    ['/en/privacy-policy/', '/en/politique-de-confidentialite/'],
    ['/ru/', '/en/']
  ];
  const badRedirects = [];
  for (const [from, to] of redirects) {
    const html = await (await fetch(BASE + from)).text();
    if (!html.includes(`url=${to}"`)) badRedirects.push(from);
  }
  record('Old MIEL-era addresses redirect to the new pages', badRedirects.length === 0, badRedirects.join(', '));
  const robots = await (await fetch(BASE + '/robots.txt')).text();
  const home = await (await fetch(BASE + '/')).text();
  record('Private demo is not indexable (robots Disallow + noindex)', /Disallow: \//.test(robots) && /noindex/.test(home));
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
