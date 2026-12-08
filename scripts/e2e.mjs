// End-to-end checks in a real headless Chromium browser (Edge or Chrome).
//
//   node scripts/e2e.mjs                    every section
//   node scripts/e2e.mjs --quick            every section except the full responsive sweep
//   node scripts/e2e.mjs --only=a11y,booking
//       sections: responsive, a11y, keyboard, interactions, booking, clipboard, endpoint, nojs, http
//
// Starts its own server for dist/ on a free port (BASE_URL=http://… targets a running one).
// Safety: every https:// request is blocked in the browser, external links are never followed,
// the booking endpoint is a mock answered inside the browser (CDP Fetch); nothing is sent
// to Instagram, a phone or any other service. Failures leave a screenshot in test-results/e2e/.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './lib/cdp.mjs';
import { createStaticServer } from '../serve.mjs';
import { routes, site } from '../src/content/site.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ARTIFACTS = join(ROOT, 'test-results', 'e2e');
const args = process.argv.slice(2);
const quick = args.includes('--quick');
const onlyArg = args.find((a) => a.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice(7).split(',')) : null;
const wants = (section) => (only ? only.has(section) : !(quick && section === 'responsive'));

const PATHS = Object.values(routes).flatMap((p) => [p, '/en' + p]);
const KEY_PATHS = ['/', '/prestations/', '/prestations/coiffure/', '/tarifs/', '/galerie/', '/reservation/', '/contact/', '/en/'];
// Viewports from the QA brief, the stylesheet's breakpoint edges (1180, 1024, 900, 768, 480, 360)
// and phones in landscape (the max-height: 500px rules).
const BRIEF_VIEWPORTS = [[320, 568], [360, 800], [375, 667], [390, 844], [412, 915], [430, 932], [768, 1024], [820, 1180], [1024, 768], [1280, 800], [1440, 900], [1536, 864], [1920, 1080], [2560, 1440]];
const EDGE_VIEWPORTS = [[359, 740], [479, 900], [480, 900], [767, 1000], [899, 1000], [900, 1000], [1023, 800], [1179, 800], [1180, 800]];
const LANDSCAPE = [[568, 320], [667, 375], [844, 390], [932, 430]];
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const CSP_WATCH = `window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + (e.blockedURI || '')));`;

// ---------- server ----------
const servers = [];
async function startServer(root) {
  const server = createStaticServer({ root, log: { error() {} } });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}`;
}
let BASE = (process.env.BASE_URL || '').replace(/\/$/, '');
if (!BASE) {
  const out = process.env.OUT_DIR || 'dist';
  if (!existsSync(join(ROOT, out, 'index.html'))) {
    console.error(`${out}/index.html not found: run "npm run build" first.`);
    process.exit(1);
  }
  BASE = await startServer(join(ROOT, out));
}
console.log(`Testing ${BASE}`);

// ---------- reporting ----------
const results = [];
let shots = 0;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60);
async function record(name, ok, detail = '', page = null) {
  results.push({ name, ok, detail });
  console.log(`${ok ? '  ✓' : '  ✗'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok && page) {
    try {
      await mkdir(ARTIFACTS, { recursive: true });
      const file = join(ARTIFACTS, `${String(++shots).padStart(2, '0')}-${slug(name)}.jpg`);
      await writeFile(file, await page.viewportShot());
      console.log(`    screenshot: ${relative(ROOT, file)}`);
    } catch {}
  }
}
const warnings = [];

// ---------- helpers ----------
const fakeClock = (iso) => `(() => {
  const RealDate = Date;
  let offset = ${Date.parse(iso)} - RealDate.now();
  function FakeDate(...args) {
    if (!new.target) return new FakeDate().toString();
    return args.length ? new RealDate(...args) : new RealDate(RealDate.now() + offset);
  }
  FakeDate.prototype = RealDate.prototype;
  Object.setPrototypeOf(FakeDate, RealDate);
  FakeDate.now = () => RealDate.now() + offset;
  globalThis.Date = FakeDate;
  globalThis.__advanceClock = (ms) => { offset += ms; };
})();`;

const step = (p) => p.evaluate(`[...document.querySelectorAll('[data-step]')].find((s) => !s.hidden).dataset.step`);
const errorText = (p, name) => p.evaluate(`document.querySelector('[data-error-for="${name}"]').textContent`);
const messages = (p) => p.evaluate(`JSON.parse(document.getElementById('booking-data').textContent).messages`);
const setDate = (p, v) =>
  p.evaluate(`(() => { const d = document.getElementById('bk-date'); d.value = ${JSON.stringify(v)}; d.dispatchEvent(new Event('input', { bubbles: true })); d.dispatchEvent(new Event('change', { bubbles: true })); return d.value; })()`);
const setTime = (p, v) => p.evaluate(`(() => { const t = document.getElementById('bk-time'); t.value = ${JSON.stringify(v)}; t.dispatchEvent(new Event('change', { bubbles: true })); return t.value; })()`);
const enabledTimes = (p) => p.evaluate(`[...document.querySelectorAll('#bk-time option')].filter((o) => o.value && !o.disabled).map((o) => o.value)`);
const dateBounds = (p) => p.evaluate(`({ min: document.getElementById('bk-date').min, max: document.getElementById('bk-date').max })`);
const tomorrowOf = (p) => p.evaluate(`(() => { const t = new Date(document.getElementById('bk-date').min + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); })()`);
const status = (p) => p.evaluate(`(() => { const s = document.querySelector('[data-status]'); return { state: s.dataset.state || '', text: s.textContent }; })()`);

async function toStep3(p) {
  await p.click('input[name="category"][value="head-spa"] + .choice__box');
  await p.click('[data-next]');
  await p.click('input[name="service"][value="head-spa"] + .choice__box');
  await p.click('[data-next]');
}
async function fillToReview(p, { date, time = '15:00', name = 'Test Visiteur', phone = '06 00 00 00 00', note = '' } = {}) {
  await toStep3(p);
  await setDate(p, date || (await tomorrowOf(p)));
  await setTime(p, time);
  await p.click('[data-next]');
  await p.click('#bk-name');
  await p.type(name);
  await p.click('#bk-phone');
  await p.type(phone);
  if (note) {
    await p.click('#bk-note');
    await p.type(note);
  }
  await p.click('[data-next]');
  return step(p);
}

let AXE_SOURCE = null;
async function axe(page, { tags = WCAG_TAGS } = {}) {
  AXE_SOURCE ??= await readFile(join(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
  if (!(await page.evaluate(`typeof window.axe === 'object'`))) await page.evaluate(AXE_SOURCE + '\n;true');
  return page.evaluate(`axe.run(document, { runOnly: { type: 'tag', values: ${JSON.stringify(tags)} }, resultTypes: ['violations'] })
    .then((r) => r.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length, nodes: v.nodes.slice(0, 2).map((n) => n.target.join(' ')) })))`);
}
const fmtViolations = (v) => v.map((x) => `${x.id} (${x.impact}, ${x.count}): ${x.nodes.join(' | ')}`).join(' ; ');

async function section(name, fn) {
  if (!wants(name)) return;
  console.log(`\n[${name}]`);
  try {
    await fn();
  } catch (err) {
    await record(`${name}: section crashed`, false, err.stack?.split('\n').slice(0, 3).join(' ') || String(err));
  }
}

await rm(ARTIFACTS, { recursive: true, force: true });
const browser = await launch();
try {
  // ---------- 1. Responsive ----------
  await section('responsive', async () => {
    const sweep = [
      ...BRIEF_VIEWPORTS.map(([w, h]) => ({ w, h, paths: PATHS, label: 'brief' })),
      ...EDGE_VIEWPORTS.map(([w, h]) => ({ w, h, paths: KEY_PATHS, label: 'breakpoint edge' })),
      ...LANDSCAPE.map(([w, h]) => ({ w, h, paths: KEY_PATHS, label: 'landscape', mobile: true }))
    ];
    for (const { w, h, paths, label, mobile } of sweep) {
      const page = await browser.newPage({ width: w, height: h, mobile: mobile ?? w < 768, initScript: CSP_WATCH });
      const issues = [];
      for (const path of paths) {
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
          const h1 = document.querySelectorAll('h1').length;
          return { sw: document.documentElement.scrollWidth, cw, over, broken, h1, csp: window.__csp, headerFits: end.right <= cw + 1 && logo.left >= 0 && end.left >= logo.right - 1 };
        })()`);
        if (r.sw > r.cw) issues.push(`${path}: horizontal scroll ${r.sw}/${r.cw} (${r.over.join(', ')})`);
        if (r.broken.length) issues.push(`${path}: broken image ${r.broken.join(', ')}`);
        if (!r.headerFits) issues.push(`${path}: header does not fit`);
        if (r.h1 !== 1) issues.push(`${path}: ${r.h1} h1 elements`);
        if (r.csp.length) issues.push(`${path}: CSP violation ${r.csp.join(', ')}`);
      }
      if (page.errors.length) issues.push(`console: ${[...new Set(page.errors)].slice(0, 3).join(' | ')}`);
      if (page.blocked.length) issues.push(`external requests: ${page.blocked.slice(0, 3).join(', ')}`);
      await record(`${w}×${h} (${label}): ${paths.length} pages fit, images load, one h1, no console/CSP errors`, issues.length === 0, issues.slice(0, 4).join(' ; '), page);
      await page.close();
    }
  });

  // ---------- 2. Accessibility (axe-core, WCAG 2.2 A/AA) ----------
  await section('a11y', async () => {
    // Pages are audited with reduced motion so colours are measured in their final state, not
    // halfway through a fade-in (which axe reports as low contrast). The default, animated
    // presentation is audited once below after every reveal has finished.
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const page = await browser.newPage({ width: w, height: h, reducedMotion: true });
      const failures = [];
      let bp = 0;
      for (const path of PATHS) {
        await page.goto(BASE + path);
        const v = await axe(page);
        if (v.length) failures.push(`${path}: ${fmtViolations(v)}`);
        const best = await axe(page, { tags: ['best-practice'] });
        bp += best.length;
        if (best.length) warnings.push(`best-practice ${w}px ${path}: ${fmtViolations(best)}`);
      }
      await record(`axe WCAG 2.2 AA at ${w}px: ${PATHS.length} pages without violations`, failures.length === 0, failures.slice(0, 3).join(' || '), page);
      console.log(`    (best-practice findings, not failures: ${bp})`);
      await page.close();
    }

    const animated = await browser.newPage({ width: 1440, height: 900 });
    const settledFailures = [];
    for (const path of ['/', '/prestations/', '/reservation/', '/la-maison/']) {
      await animated.goto(BASE + path);
      await animated.evaluate(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 300) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 80)); } scrollTo({ top: 0, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 1500)); })()`);
      const v = await axe(animated);
      if (v.length) settledFailures.push(`${path}: ${fmtViolations(v)}`);
    }
    await record('axe with animations on, after every reveal has finished: no violations', settledFailures.length === 0, settledFailures.join(' || '), animated);
    await animated.close();

    // Interactive states.
    const desk = await browser.newPage({ width: 1440, height: 900, reducedMotion: true });
    await desk.goto(BASE + '/');
    await desk.click('.nav-item--menu [data-dropdown-toggle]');
    await sleep(450);
    let v = await axe(desk);
    await record('axe: services mega menu open', v.length === 0, fmtViolations(v), desk);
    await desk.key('Escape');
    await desk.click('.lang__toggle');
    await sleep(350);
    v = await axe(desk);
    await record('axe: language menu open', v.length === 0, fmtViolations(v), desk);

    await desk.goto(BASE + '/galerie/');
    await desk.click('[data-lightbox-index="0"]');
    await sleep(400);
    v = await axe(desk);
    await record('axe: gallery lightbox open', v.length === 0, fmtViolations(v), desk);

    await desk.goto(BASE + '/reservation/');
    await desk.click('[data-next]');
    v = await axe(desk);
    await record('axe: booking step 1 with an error message', v.length === 0, fmtViolations(v), desk);
    await toStep3(desk);
    await desk.click('[data-next]');
    v = await axe(desk);
    await record('axe: booking step 3 with date/time errors', v.length === 0, fmtViolations(v), desk);
    await setDate(desk, await tomorrowOf(desk));
    await setTime(desk, '15:00');
    await desk.click('[data-next]');
    await desk.click('#bk-phone');
    await desk.type('abc');
    await desk.click('[data-next]');
    v = await axe(desk);
    await record('axe: booking step 4 with name/phone errors', v.length === 0, fmtViolations(v), desk);
    await desk.goto(BASE + '/reservation/');
    await fillToReview(desk);
    v = await axe(desk);
    await record('axe: booking review step', v.length === 0, fmtViolations(v), desk);
    await desk.close();

    const mob = await browser.newPage({ width: 390, height: 844, reducedMotion: true });
    await mob.goto(BASE + '/');
    await mob.click('.header__toggle');
    await sleep(600);
    v = await axe(mob);
    await record('axe: mobile drawer open', v.length === 0, fmtViolations(v), mob);
    await mob.close();
  });

  // ---------- 3. Keyboard ----------
  await section('keyboard', async () => {
    const page = await browser.newPage({ width: 1440, height: 900 });
    await page.goto(BASE + '/');
    await page.key('Tab');
    await sleep(350); // the link slides in (0.2 s transition)
    let r = await page.evaluate(`(() => { const a = document.activeElement; const b = a.getBoundingClientRect(); return { cls: a.className, visible: b.top >= 0 && b.bottom <= innerHeight && b.width > 0 && getComputedStyle(a).opacity !== '0' }; })()`);
    await record('Keyboard: first Tab reaches a visible "skip to content" link', /skip-link/.test(r.cls) && r.visible, JSON.stringify(r), page);
    await page.key('Enter');
    await sleep(200);
    r = await page.evaluate(`document.activeElement.id`);
    await record('Keyboard: skip link moves focus to the main content', r === 'main', r, page);

    await page.goto(BASE + '/');
    let outlines = [];
    for (let i = 0; i < 6; i++) {
      await page.key('Tab');
      outlines.push(await page.evaluate(`(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== 'none'; })()`));
    }
    await record('Keyboard: focused controls show a visible focus indicator', outlines.every(Boolean), outlines.join(','), page);

    await page.goto(BASE + '/');
    await page.evaluate(`document.querySelector('.nav-item--menu [data-dropdown-toggle]').focus()`);
    await page.key('Enter');
    await sleep(400);
    r = await page.evaluate(`document.querySelector('.nav-item--menu [data-dropdown-toggle]').getAttribute('aria-expanded')`);
    await page.key('Tab');
    const inside = await page.evaluate(`!!document.activeElement.closest('#mega-prestations')`);
    await page.key('Escape');
    await sleep(400);
    const back = await page.evaluate(`({ exp: document.querySelector('.nav-item--menu [data-dropdown-toggle]').getAttribute('aria-expanded'), focus: document.activeElement.matches('[data-dropdown-toggle]') })`);
    await record('Keyboard: services menu opens with Enter, Tab enters it, Escape closes and returns focus', r === 'true' && inside && back.exp === 'false' && back.focus, JSON.stringify({ r, inside, back }), page);

    await page.goto(BASE + '/reservation/');
    await page.evaluate(`document.querySelector('input[name="category"]').focus()`);
    await page.key('ArrowDown');
    r = await page.evaluate(`document.querySelector('input[name="category"]:checked')?.value || ''`);
    await page.key('Enter');
    await sleep(300);
    await record('Keyboard: universe chosen with arrow keys, Enter continues to the next step', r !== '' && (await step(page)) === '2', `${r}, step ${await step(page)}`, page);
    await page.close();

    const mob = await browser.newPage({ width: 390, height: 844 });
    await mob.goto(BASE + '/');
    await mob.click('.header__toggle');
    await sleep(600);
    const trapped = [];
    for (let i = 0; i < 25; i++) {
      await mob.key('Tab');
      trapped.push(await mob.evaluate(`!!document.activeElement.closest('#drawer')`));
    }
    const inert = await mob.evaluate(`['main', '.footer', '.chrome'].map((s) => document.querySelector(s)?.inert)`);
    await record('Keyboard: focus stays inside the open drawer (page behind is inert)', trapped.every(Boolean) && inert.every(Boolean), `${trapped.filter((x) => !x).length} escapes, inert=${inert}`, mob);
    await mob.close();
  });

  // ---------- 4. Interactions ----------
  await section('interactions', async () => {
    const desk = await browser.newPage({ width: 1440, height: 900, initScript: CSP_WATCH });

    await desk.goto(BASE + '/');
    const lazyBefore = await desk.evaluate(`({ imgs: document.querySelectorAll('#mega-prestations img').length, placeholders: document.querySelectorAll('#mega-prestations [data-lazy-img]').length })`);
    await desk.click('.nav-item--menu [data-dropdown-toggle]');
    await sleep(450);
    let r = await desk.evaluate(`(() => { const p = document.getElementById('mega-prestations'); return { vis: getComputedStyle(p).visibility, exp: document.querySelector('.nav-item--menu [data-dropdown-toggle]').getAttribute('aria-expanded'), links: p.querySelectorAll('a').length }; })()`);
    await record('Services menu opens on click (aria-expanded, 5 universes + 3 links)', r.vis === 'visible' && r.exp === 'true' && r.links === 8, JSON.stringify(r), desk);
    const lazyAfter = await desk.evaluate(`(async () => {
      const imgs = [...document.querySelectorAll('#mega-prestations img')];
      const start = Date.now();
      while (imgs.some((i) => !i.complete) && Date.now() - start < 5000) await new Promise((r) => setTimeout(r, 50));
      return { imgs: imgs.length, loaded: imgs.filter((i) => i.naturalWidth > 0 && i.alt).length };
    })()`);
    await record('Menu images load only when the menu opens (with alt text)', lazyBefore.imgs === 0 && lazyBefore.placeholders === 5 && lazyAfter.imgs === 5 && lazyAfter.loaded === 5, `${JSON.stringify(lazyBefore)} → ${JSON.stringify(lazyAfter)}`, desk);
    await desk.key('Escape');
    await sleep(450);
    r = await desk.evaluate(`getComputedStyle(document.getElementById('mega-prestations')).visibility`);
    await record('Services menu closes with Escape', r === 'hidden', r, desk);

    await desk.goto(BASE + '/prestations/onglerie/');
    await desk.click('.lang__toggle');
    await sleep(300);
    r = await desk.evaluate(`[...document.querySelectorAll('#lang-menu a')].map((a) => a.getAttribute('href') + (a.hasAttribute('aria-current') ? '*' : '')).join(' ')`);
    await record('Language menu links to the same page in each language', r === '/prestations/onglerie/* /en/prestations/onglerie/', r, desk);
    r = await desk.evaluate(`(() => { const b = document.querySelector('.lang__toggle'); return { name: b.textContent.replace(/\\s+/g, ' ').trim(), aria: b.getAttribute('aria-label') }; })()`);
    await record('Language button: accessible name starts with its visible label (no aria-label override)', r.aria === null && /^FR\b/.test(r.name), JSON.stringify(r), desk);

    await desk.goto(BASE + '/');
    await desk.click('.faq__item summary');
    await sleep(200);
    r = await desk.evaluate(`document.querySelector('.faq__item').open`);
    await record('FAQ item opens', r === true, '', desk);

    await desk.goto(BASE + '/galerie/');
    const count = () => desk.evaluate(`document.querySelectorAll('[data-gallery] [data-tag]:not([hidden])').length`);
    r = await count();
    await desk.click('[data-filter="ongles"]');
    const ongles = await count();
    const pressed = await desk.evaluate(`document.querySelector('[data-filter="ongles"]').getAttribute('aria-pressed')`);
    await desk.click('[data-filter="all"]');
    const all = await count();
    await record('Gallery filters (12 → 3 nails → 12), pressed state exposed', r === 12 && ongles === 3 && pressed === 'true' && all === 12, `${r} → ${ongles} → ${all}`, desk);
    r = await desk.evaluate(`[...document.querySelectorAll('[data-filter]')].map((b) => b.dataset.filter).filter((f) => f !== 'all' && !document.querySelector('[data-gallery] [data-tag~="' + f + '"], [data-gallery] [data-tag="' + f + '"]'))`);
    await record('Gallery offers only filters that have photos', r.length === 0, r.join(','), desk);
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
    await record('Lightbox opens, arrow keys navigate, Escape closes and returns focus', opened && counter === '2 / 12' && !!alt && closed, `${counter}, alt="${alt}"`, desk);
    r = await desk.evaluate(`(async () => {
      document.querySelector('[data-lightbox-index="0"]').click();
      await new Promise((r) => setTimeout(r, 200));
      const img = document.querySelector('.lightbox__img');
      img.dispatchEvent(new Event('error'));
      await new Promise((r) => setTimeout(r, 100));
      const err = document.querySelector('[data-lightbox-error]');
      const shown = !err.hidden && err.textContent.length > 0;
      document.querySelector('[data-lightbox-close]').click();
      return shown;
    })()`);
    await record('Lightbox shows a message when a photo fails to load', r === true, '', desk);

    await desk.goto(BASE + '/tarifs/');
    await desk.click('[data-filter="head-spa"]');
    r = await desk.evaluate(`[...document.querySelectorAll('[data-price-group]')].filter((g) => !g.hidden).map((g) => g.dataset.priceGroup).join(',')`);
    const prices = await desk.evaluate(`[...document.querySelectorAll('.service-row__price')].map((p) => p.textContent.trim())`);
    await record('Prices filter shows one universe; every price reads "Tarif sur demande" or included', r === 'head-spa' && prices.every((p) => /Tarif sur demande|Offert avec/.test(p)), `${r}; ${[...new Set(prices)].join(' | ')}`, desk);

    await desk.goto(BASE + '/reservation/?service=soin-tokio-inkarami');
    r = await desk.evaluate(`({ step: [...document.querySelectorAll('[data-step]')].find((s) => !s.hidden).dataset.step, cat: document.querySelector('input[name="category"]:checked')?.value, svc: document.querySelector('input[name="service"]:checked')?.value })`);
    await record('Booking deep link from a service row preselects universe and service', r.step === '3' && r.cat === 'coiffure' && r.svc === 'soin-tokio-inkarami', JSON.stringify(r), desk);
    await desk.goto(BASE + '/reservation/?service=does-not-exist');
    await record('Booking deep link with an unknown service is ignored (starts at step 1)', (await step(desk)) === '1', '', desk);

    await desk.goto(BASE + '/');
    r = await desk.evaluate(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); } await new Promise((r) => setTimeout(r, 600)); return document.querySelectorAll('[data-reveal]:not(.is-revealed)').length + '/' + document.querySelectorAll('[data-reveal]').length; })()`);
    await record('Scroll reveals: every element revealed after scrolling', r.startsWith('0/'), `${r} still hidden`, desk);
    r = await desk.evaluate(`window.__csp`);
    await record('No console errors, CSP violations or external requests on desktop pages', desk.errors.length === 0 && r.length === 0 && desk.blocked.length === 0, [...desk.errors.slice(0, 2), ...r, ...desk.blocked.slice(0, 2)].join(' | '), desk);
    await desk.close();

    const reduced = await browser.newPage({ width: 1440, height: 900, reducedMotion: true });
    await reduced.goto(BASE + '/la-maison/');
    r = await reduced.evaluate(`[...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity !== '1').length`);
    await record('Reduced motion: no content hidden by animations', r === 0, `${r} hidden`, reduced);
    await reduced.close();

    const mob = await browser.newPage({ width: 390, height: 844 });
    await mob.goto(BASE + '/');
    await mob.click('.header__toggle');
    await sleep(600);
    r = await mob.evaluate(`({ open: document.body.classList.contains('drawer-open'), focus: document.activeElement.className, x: Math.round(document.getElementById('drawer').getBoundingClientRect().x), inert: document.getElementById('drawer').inert, mainInert: document.querySelector('main').inert })`);
    await mob.key('Escape');
    await sleep(600);
    const after = await mob.evaluate(`({ open: document.body.classList.contains('drawer-open'), focus: document.activeElement.className, inert: document.getElementById('drawer').inert, mainInert: document.querySelector('main').inert })`);
    await record(
      'Mobile drawer opens (focus inside, page inert), Escape closes and returns focus',
      r.open && r.x === 0 && !r.inert && r.mainInert && /drawer__close/.test(r.focus) && !after.open && after.inert && !after.mainInert && /header__toggle/.test(after.focus),
      `${JSON.stringify(r)} → ${JSON.stringify(after)}`,
      mob
    );
    r = await mob.evaluate(`(async () => {
      const bar = document.querySelector('.booking-sticky');
      const hiddenAtTop = bar.getBoundingClientRect().top >= innerHeight - 1;
      scrollTo({ top: innerHeight * 1.5, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 700));
      const shownAfter = bar.getBoundingClientRect().bottom <= innerHeight + 1;
      return { hiddenAtTop, shownAfter, book: bar.querySelector('.booking-sticky__book').getAttribute('href'), call: bar.querySelector('.booking-sticky__call').getAttribute('href') };
    })()`);
    await record('Mobile booking bar: hidden on the first screen, then Réserver + click-to-call', r.hiddenAtTop && r.shownAfter && r.book === '/reservation/' && r.call === 'tel:' + site.phone, JSON.stringify(r), mob);
    await mob.close();
  });

  // ---------- 5. Booking rules in the browser (BUG-001, BUG-003, BUG-006) ----------
  await section('booking', async () => {
    // 17:20 UTC on Wednesday 10 June 2026 = 18:20 in Rabat (UTC+1). The device is set to
    // Kiritimati (UTC+14), where it is already 11 June: the form must follow Rabat, not the device.
    const open = async (iso, timezoneId = 'Pacific/Kiritimati') => {
      const p = await browser.newPage({ width: 1280, height: 900, initScript: fakeClock(iso), timezoneId });
      await p.goto(BASE + '/reservation/');
      return p;
    };
    let p = await open('2026-06-10T17:20:00Z');
    const msg = await messages(p);
    const atLoad = await dateBounds(p);
    await record('Page load leaves the Rabat clock (Intl time-zone data) until the visitor uses the form', atLoad.min === '' && atLoad.max === '', JSON.stringify(atLoad), p);
    await toStep3(p);
    let b = await dateBounds(p);
    await record('Date picker starts at today in Rabat, whatever the device time zone', b.min === '2026-06-10' && b.max === '2026-09-08', JSON.stringify(b), p);
    await setDate(p, '2026-06-10');
    let times = await enabledTimes(p);
    await record('Today at 18:20: only 18:30 and 19:00 can be chosen', times.join(',') === '18:30,19:00', times.join(','), p);
    await setTime(p, '10:00'); // a stale value forced past the disabled option
    await p.click('[data-next]');
    let e = await errorText(p, 'time');
    await record('Today at 18:20: 10:00 is refused with the "time has passed" message (reported bug)', (await step(p)) === '3' && e === msg['time-elapsed'], e, p);
    await setTime(p, '18:30');
    await p.click('[data-next]');
    await record('Today at 18:20: 18:30 is accepted', (await step(p)) === '4', '', p);
    await p.click('[data-back]');
    await p.evaluate(`window.__advanceClock(15 * 60000); document.dispatchEvent(new Event('visibilitychange'))`);
    await sleep(100);
    times = await enabledTimes(p);
    e = await errorText(p, 'time');
    const sel = await p.evaluate(`document.getElementById('bk-time').value`);
    await record('Page left open until 18:35: 18:30 is withdrawn and the visitor is told', times.join(',') === '19:00' && sel === '' && e === msg['time-elapsed'], `${times} / "${sel}" / ${e}`, p);
    await setDate(p, '2026-06-09');
    await p.click('[data-next]');
    e = await errorText(p, 'date');
    await record('Yesterday is refused', (await step(p)) === '3' && e === msg['date-past'], e, p);
    await setDate(p, '2026-06-11');
    times = await enabledTimes(p);
    await record('Tomorrow: all 20 times from 9:30 to 19:00 can be chosen', times.length === 20 && times[0] === '09:30' && times.at(-1) === '19:00', `${times.length}`, p);
    await setDate(p, '2026-09-09');
    await setTime(p, '15:00');
    await p.click('[data-next]');
    e = await errorText(p, 'date');
    await record('A date beyond the 90-day window is refused', e === msg['date-too-far'], e, p);
    await p.close();

    p = await open('2026-06-10T18:05:00Z'); // 19:05 in Rabat
    await toStep3(p);
    await setDate(p, '2026-06-10');
    e = await errorText(p, 'date');
    times = await enabledTimes(p);
    await record('Today after the last time (19:05): today is refused, no time offered', e === msg['date-no-slots-today'] && times.length === 0, `${e} / ${times.length}`, p);
    await p.close();

    p = await open('2026-06-10T22:50:00Z'); // 23:50 in Rabat
    await toStep3(p);
    b = await dateBounds(p);
    await p.evaluate(`window.__advanceClock(20 * 60000); document.dispatchEvent(new Event('visibilitychange'))`);
    await sleep(100);
    const b2 = await dateBounds(p);
    await record('Midnight in Rabat moves the first selectable date to the new day', b.min === '2026-06-10' && b2.min === '2026-06-11', `${b.min} → ${b2.min}`, p);
    await p.close();

    p = await open('2026-03-01T17:20:00Z', 'Europe/Paris'); // Ramadan 2026: Rabat on UTC+0 → 17:20
    await toStep3(p);
    await setDate(p, '2026-03-01');
    times = await enabledTimes(p);
    await record('During Ramadan (UTC+0) the offset comes from the time-zone database, not a fixed +1', times[0] === '17:30', times.slice(0, 2).join(','), p);
    await p.close();

    p = await open('2026-06-10T09:00:00Z');
    await fillToReview(p, { date: '2026-06-10', time: '18:30' });
    await p.evaluate(`window.__advanceClock(9 * 3600e3)`); // the review stays open until after 18:30
    await p.evaluate(`document.querySelector('[data-copy]').click()`);
    await sleep(200);
    const st = await status(p);
    await record('Review left open too long: copying re-checks and returns to the date step', (await step(p)) === '3' && st.state === 'error' && st.text === msg['review-changed'], `${await step(p)} ${st.state}`, p);
    await p.close();

    // Phone validation in the form (BUG-003).
    p = await browser.newPage({ width: 1280, height: 900 });
    await p.goto(BASE + '/reservation/');
    await toStep3(p);
    await setDate(p, await tomorrowOf(p));
    await setTime(p, '15:00');
    await p.click('[data-next]');
    await p.click('#bk-name');
    await p.type('Test Visiteur');
    const phoneCases = [
      ['06 12 34 5a 78', 'phone-characters'],
      ['06 12 34', 'phone-short'],
      ['01 23 45 67 89', 'phone-format'],
      ['+212 6 12 34 56 78', null],
      ['+44 20 7946 0958', null]
    ];
    const phoneResults = [];
    for (const [value, code] of phoneCases) {
      await p.evaluate(`document.getElementById('bk-phone').value = ${JSON.stringify(value)}`);
      await p.click('[data-next]');
      const s = await step(p);
      const text = await errorText(p, 'phone');
      const okCase = code ? s === '4' && text === msg[code] : s === '5';
      phoneResults.push(`${value}:${okCase ? 'ok' : `step ${s} "${text}"`}`);
      if (s === '5') await p.click('[data-back]');
    }
    await record('Phone field refuses letters and malformed numbers, accepts +212 and international', phoneResults.every((x) => x.endsWith(':ok')), phoneResults.join(' ; '), p);
    const aria = await p.evaluate(`(() => { const i = document.getElementById('bk-phone'); i.value = 'abc'; return null; })()`);
    await p.click('[data-next]');
    const a = await p.evaluate(`({ invalid: document.getElementById('bk-phone').getAttribute('aria-invalid'), described: document.getElementById('bk-phone').getAttribute('aria-describedby'), focus: document.activeElement.id })`);
    await record('Invalid phone: aria-invalid, error linked by aria-describedby, focus moved to the field', a.invalid === 'true' && /err-phone/.test(a.described) && a.focus === 'bk-phone', JSON.stringify(a) + (aria ?? ''), p);
    await p.close();
  });

  // ---------- 6. Copy and Instagram (BUG-004) ----------
  await section('clipboard', async () => {
    const p = await browser.newPage({ width: 1280, height: 900 });
    await p.goto(BASE + '/reservation/');
    await fillToReview(p);
    const msg = await messages(p);
    const expected = await p.evaluate(`document.querySelector('[data-message]').value`);

    await p.evaluate(`Object.defineProperty(navigator.clipboard, 'writeText', { configurable: true, value: async (t) => { window.__copied = t; } })`);
    await p.click('[data-copy]');
    await sleep(150);
    let s = await status(p);
    let copied = await p.evaluate(`window.__copied`);
    await record('Copy: Clipboard API success → "copied" status, exact request text', s.state === 'copied' && s.text === msg.copied && copied === expected, s.state, p);

    await p.evaluate(`Object.defineProperty(navigator.clipboard, 'writeText', { configurable: true, value: async () => { throw new DOMException('denied', 'NotAllowedError'); } }); document.execCommand = () => true;`);
    await p.click('[data-copy]');
    await sleep(150);
    s = await status(p);
    await record('Copy: Clipboard API refused, legacy copy works → "copied"', s.state === 'copied', s.state, p);

    await p.evaluate(`document.execCommand = () => false;`);
    await p.click('[data-copy]');
    await sleep(150);
    s = await status(p);
    let sel = await p.evaluate(`(() => { const m = document.querySelector('[data-message]'); return document.activeElement === m && m.selectionStart === 0 && m.selectionEnd === m.value.length; })()`);
    await record('Copy: both methods fail → distinct failure message, text left selected for manual copy', s.state === 'copy-failed' && s.text === msg['copy-failed'] && sel, `${s.state}, selected=${sel}`, p);

    await p.evaluate(`Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }); document.execCommand = () => { throw new Error('unsupported'); };`);
    await p.click('[data-copy]');
    await sleep(150);
    s = await status(p);
    await record('Copy: no Clipboard API and no legacy copy → failure message, no crash', s.state === 'copy-failed' && p.errors.length === 0, `${s.state} ${p.errors.join(' | ')}`, p);

    // Instagram is a separate, plain link. The test stops the navigation itself.
    await p.evaluate(`window.__copied = null; window.addEventListener('click', (e) => { const a = e.target.closest('[data-open-instagram]'); if (a) { window.__ig = { prevented: e.defaultPrevented }; e.preventDefault(); } });`);
    const before = await status(p);
    await p.click('[data-open-instagram]');
    await sleep(150);
    const ig = await p.evaluate(`({ ig: window.__ig, href: document.querySelector('[data-open-instagram]').getAttribute('href'), target: document.querySelector('[data-open-instagram]').target, rel: document.querySelector('[data-open-instagram]').rel })`);
    const afterIg = await status(p);
    await record(
      'Instagram: separate link (new tab, noopener), not blocked when the request is valid, copies nothing itself',
      ig.ig && ig.ig.prevented === false && ig.href === site.links.instagramMessage && ig.target === '_blank' && /noopener/.test(ig.rel) && afterIg.state === before.state,
      JSON.stringify(ig),
      p
    );
    await p.evaluate(`(() => { const f = document.getElementById('bk-phone'); f.value = 'abc'; })()`);
    await p.click('[data-open-instagram]');
    await sleep(150);
    const blockedIg = await p.evaluate(`window.__ig`);
    await record('Instagram: blocked and sent back to the field when the request has become invalid', blockedIg.prevented === true && (await step(p)) === '4', JSON.stringify(blockedIg), p);
    const targets = (await browser.send('Target.getTargets')).targetInfos.filter((t) => /instagram|ig\.me/.test(t.url));
    await record('No tab was opened towards Instagram and no external request was made', targets.length === 0 && p.blocked.length === 0, `${targets.length} tabs, ${p.blocked.length} blocked`, p);
    await p.close();
  });

  // ---------- 7. Optional endpoint (BUG-007), mocked inside the browser ----------
  await section('endpoint', async () => {
    const outDir = '.tmp/e2e-endpoint';
    const ENDPOINT = 'https://api.example.com/booking';
    await promisify(execFile)(process.execPath, ['build.mjs'], { cwd: ROOT, env: { ...process.env, OUT_DIR: outDir, BOOKING_ENDPOINT: ENDPOINT, SITE_URL: '', INDEXABLE: '' } });
    const base = await startServer(join(ROOT, outDir));
    const p = await browser.newPage({ width: 1280, height: 900, blockExternal: false, initScript: CSP_WATCH });

    // Every request is paused: local ones continue, the endpoint is answered by the mock,
    // anything else is refused.
    let mode = 'ok';
    const posts = [];
    const refused = [];
    const cors = (origin) => [
      { name: 'Access-Control-Allow-Origin', value: origin },
      { name: 'Access-Control-Allow-Methods', value: 'POST, OPTIONS' },
      { name: 'Access-Control-Allow-Headers', value: 'content-type, accept, idempotency-key' },
      { name: 'Content-Type', value: 'application/json' }
    ];
    await p.send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
    p.on('Fetch.requestPaused', async ({ requestId, request }) => {
      try {
        if (request.url.startsWith(base)) return await p.send('Fetch.continueRequest', { requestId });
        if (!request.url.startsWith(ENDPOINT)) {
          refused.push(request.url);
          return await p.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
        }
        if (request.method === 'OPTIONS') return await p.send('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: cors(base) });
        posts.push({ headers: request.headers, body: JSON.parse(request.postData || '{}'), mode });
        if (mode === 'network') return await p.send('Fetch.failRequest', { requestId, errorReason: 'ConnectionRefused' });
        if (mode === 'hang') return; // never answered: the page must time out on its own
        if (mode === 'slow') await sleep(1500);
        const code = mode === 'error' ? 500 : 200;
        await p.send('Fetch.fulfillRequest', { requestId, responseCode: code, responseHeaders: cors(base), body: Buffer.from(JSON.stringify({ ok: code === 200 })).toString('base64') });
      } catch {}
    });
    const header = (h, name) => Object.entries(h).find(([k]) => k.toLowerCase() === name)?.[1];

    await p.goto(base + '/reservation/');
    await fillToReview(p, { note: 'Premier essai' });
    const msg = await messages(p);
    let r = await p.evaluate(`({ endpoint: !!document.querySelector('[data-send-endpoint]'), copy: !!document.querySelector('[data-copy]') })`);
    await record('Endpoint build: the review offers "send" next to copy/Instagram/phone', r.endpoint && r.copy, JSON.stringify(r), p);

    mode = 'slow';
    await p.click('[data-send-endpoint]');
    const during = await p.evaluate(`({ disabled: document.querySelector('[data-send-endpoint]').disabled, busy: document.querySelector('[data-send-endpoint]').getAttribute('aria-busy'), state: document.querySelector('[data-status]').dataset.state })`);
    await p.click('[data-send-endpoint]');
    await p.evaluate(`document.querySelector('[data-send-endpoint]').click()`);
    await sleep(2200);
    let s = await status(p);
    await record('Double click while sending: one request only, button disabled and busy meanwhile', posts.length === 1 && during.disabled && during.busy === 'true' && during.state === 'sending', `${posts.length} POST, ${JSON.stringify(during)}`, p);
    const first = posts[0];
    await record(
      'Request body: request id = Idempotency-Key, appointment *request* kind, Rabat time zone, normalised phone',
      first && first.body.requestId && header(first.headers, 'idempotency-key') === first.body.requestId && first.body.kind === 'appointment-request' && first.body.timeZone === 'Africa/Casablanca' && first.body.phoneE164 === '+212600000000' && first.body.service === 'head-spa',
      first ? JSON.stringify({ ...first.body, message: '…' }) : 'no request',
      p
    );
    const after = await p.evaluate(`({ disabled: document.querySelector('[data-send-endpoint]').disabled, again: !document.querySelector('[data-again]').hidden, back: document.querySelector('[data-back]').hidden })`);
    await record('Success: "request sent, not yet confirmed" message, send disabled, explicit "new request"', s.state === 'sent' && s.text === msg.sent && after.disabled && after.again && after.back, `${s.state} ${JSON.stringify(after)}`, p);
    await p.evaluate(`document.querySelector('[data-send-endpoint]').click(); document.querySelector('[data-booking]').requestSubmit();`);
    await p.evaluate(`document.querySelector('[data-send-endpoint]').focus()`);
    await p.key('Enter');
    await sleep(500);
    await record('After success nothing is sent again (click, Enter, form submit)', posts.length === 1, `${posts.length} POST`, p);

    await p.click('[data-new-request]');
    await sleep(200);
    r = await p.evaluate(`({ step: [...document.querySelectorAll('[data-step]')].find((s) => !s.hidden).dataset.step, cat: !!document.querySelector('input[name="category"]:checked'), state: document.querySelector('[data-status]').dataset.state })`);
    await record('"New request" starts again from an empty form', r.step === '1' && !r.cat && !r.state, JSON.stringify(r), p);

    await fillToReview(p);
    mode = 'error';
    await p.click('[data-send-endpoint]');
    await sleep(500);
    s = await status(p);
    const enabled = await p.evaluate(`!document.querySelector('[data-send-endpoint]').disabled`);
    await record('HTTP 500: failure message, the button is usable again', s.state === 'send-error' && s.text === msg['send-error'] && enabled, s.state, p);
    mode = 'ok';
    await p.evaluate(`document.querySelector('[data-send-endpoint]').focus()`);
    await p.key('Enter');
    await sleep(500);
    s = await status(p);
    const [failed, retried] = posts.slice(-2);
    await record('Retry with the keyboard: one more request, same Idempotency-Key (no duplicate on the server)', posts.length === 3 && s.state === 'sent' && failed.body.requestId === retried.body.requestId, `${posts.length} POST, ${s.state}`, p);

    await p.click('[data-new-request]');
    await fillToReview(p);
    mode = 'network';
    await p.click('[data-send-endpoint]');
    await sleep(500);
    s = await status(p);
    await record('Network failure: failure message, no crash', s.state === 'send-error' && p.errors.filter((e) => !/Failed to load resource|ERR_/.test(e)).length === 0, `${s.state} ${p.errors.slice(0, 2).join(' | ')}`, p);
    const keyBefore = posts.at(-1).body.requestId;
    await p.click('[data-back]');
    await p.click('#bk-note');
    await p.type(' (modifiée)');
    await p.click('[data-next]');
    mode = 'ok';
    await p.click('[data-send-endpoint]');
    await sleep(500);
    await record('Changing the request after a failure sends it under a new request id', posts.at(-1).body.requestId !== keyBefore && (await status(p)).state === 'sent', '', p);

    await p.click('[data-new-request]');
    await fillToReview(p);
    mode = 'hang';
    const t0 = Date.now();
    await p.click('[data-send-endpoint]');
    let waited = 0;
    while ((await status(p)).state === 'sending' && waited < 20000) {
      await sleep(250);
      waited += 250;
    }
    s = await status(p);
    const elapsed = Math.round((Date.now() - t0) / 1000);
    await record('No answer: the page gives up after about 15 s with a timeout message', s.state === 'send-error' && s.text === msg['send-timeout'] && elapsed >= 14 && elapsed <= 19, `${elapsed}s, ${s.state}`, p);
    const csp = await p.evaluate(`window.__csp`);
    await record('Endpoint build: no CSP violations, nothing sent anywhere but the mock endpoint', csp.length === 0 && refused.length === 0, [...csp, ...refused].join(', '), p);
    await p.send('Fetch.disable');
    await p.close();
    await rm(join(ROOT, outDir), { recursive: true, force: true });
  });

  // ---------- 8. Without JavaScript ----------
  await section('nojs', async () => {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const p = await browser.newPage({ width: w, height: h, javaScript: false });
      await p.goto(BASE + '/');
      let r = await p.evaluate(`({ js: document.documentElement.classList.contains('js'), hidden: [...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity !== '1').length, toggle: getComputedStyle(document.querySelector('.header__toggle')).display, footerLinks: document.querySelectorAll('.footer a[href^="/"]').length })`);
      await record(`No JS ${w}px: all content visible, no dead menu button, footer navigation present`, !r.js && r.hidden === 0 && r.toggle === 'none' && r.footerLinks >= 10, JSON.stringify(r), p);
      await p.goto(BASE + '/reservation/');
      r = await p.evaluate(`({ form: getComputedStyle(document.querySelector('[data-booking]')).display, msg: [...document.querySelectorAll('.booking__nojs')].filter((e) => e.offsetParent && e.textContent.trim()).length, tel: !!document.querySelector('main a[href^="tel:"]') })`);
      await record(`No JS ${w}px: booking form replaced by a message, phone link available`, r.form === 'none' && r.msg >= 1 && r.tel, JSON.stringify(r), p);
      await p.goto(BASE + '/galerie/');
      r = await p.evaluate(`({ filters: getComputedStyle(document.querySelector('.filters')).display, visible: [...document.querySelectorAll('[data-gallery] img')].filter((i) => i.getBoundingClientRect().height > 0).length })`);
      await record(`No JS ${w}px: gallery photos visible, filters that need JS are hidden`, r.filters === 'none' && r.visible === 12, JSON.stringify(r), p);
      if (w >= 1180) {
        await p.goto(BASE + '/');
        await p.evaluate(`document.querySelector('.lang__toggle').focus()`);
        r = await p.evaluate(`getComputedStyle(document.getElementById('lang-menu')).visibility`);
        await record('No JS: language menu opens on keyboard focus', r === 'visible', r, p);
      }
      await p.close();
    }
  });

  // ---------- 9. HTTP ----------
  await section('http', async () => {
    const res404 = await fetch(BASE + '/cette-page-nexiste-pas/');
    await record('Unknown address returns the 404 page', res404.status === 404 && /Page introuvable/.test(await res404.text()));
    const resEn404 = await fetch(BASE + '/en/missing-page/');
    await record('Unknown English address returns the English 404 page', resEn404.status === 404 && /Page not found/i.test(await resEn404.text()));
    const redirects = [
      ['/services/', '/prestations/'],
      ['/le-studio/', '/la-maison/'],
      ['/shop/', '/nos-marques/'],
      ['/reserver/', '/reservation/'],
      ['/en/privacy-policy/', '/en/politique-de-confidentialite/'],
      ['/ru/', '/en/']
    ];
    const bad = [];
    for (const [from, to] of redirects) if (!(await (await fetch(BASE + from)).text()).includes(`url=${to}"`)) bad.push(from);
    await record('Old MIEL-era addresses redirect to the new pages', bad.length === 0, bad.join(', '));
    const robots = await (await fetch(BASE + '/robots.txt')).text();
    const home = await fetch(BASE + '/');
    const html = await home.text();
    await record('Private demo is not indexable (robots Disallow + noindex + X-Robots-Tag)', /Disallow: \//.test(robots) && /noindex/.test(html) && /noindex/.test(home.headers.get('x-robots-tag') || ''));
    const csp = home.headers.get('content-security-policy') || '';
    await record('Pages are served with the deployment security headers (CSP, nosniff, frame-ancestors)', /default-src 'self'/.test(csp) && /frame-ancestors 'none'/.test(csp) && home.headers.get('x-content-type-options') === 'nosniff', csp.slice(0, 80));
    const font = await fetch(BASE + '/assets/fonts/manrope-latin.woff2');
    await record('Fonts are served as font/woff2 (BUG-008)', font.status === 200 && font.headers.get('content-type') === 'font/woff2', font.headers.get('content-type'));
    const redirect = await fetch(BASE + '/reservation?service=head-spa', { redirect: 'manual' });
    await record('Directory redirect keeps the query string (BUG-002)', redirect.status === 301 && redirect.headers.get('location') === '/reservation/?service=head-spa', redirect.headers.get('location'));
  });
} finally {
  await browser.close();
  for (const s of servers) s.close();
}

if (warnings.length) {
  await mkdir(ARTIFACTS, { recursive: true });
  await writeFile(join(ARTIFACTS, 'a11y-best-practice.txt'), warnings.join('\n') + '\n');
  console.log(`\n${warnings.length} pages with axe best-practice notes (not failures): test-results/e2e/a11y-best-practice.txt`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
