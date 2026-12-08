// Build-output tests for the three deployment configurations, each built into its own
// folder under .tmp/ so dist/ is never touched:
//   A  private demo (default)           noindex everywhere, robots Disallow, no sitemap
//   B  production-equivalent            SITE_URL=https://www.example.com INDEXABLE=true
//   C  form backend (mock endpoint)     BOOKING_ENDPOINT=https://api.example.com/booking
// Plus content consistency (single source of truth for hours and slots, i18n parity),
// CSP coherence and build reproducibility.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { readFile, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, routes, locales, localePath, bookingConfig, bookingSlots, hoursText } from '../src/content/site.js';
import { INLINE_SCRIPT } from '../src/templates/layout.js';
import fr from '../src/content/i18n/fr.js';
import en from '../src/content/i18n/en.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const run = promisify(execFile);
const OUT = { A: '.tmp/test-build-a', A2: '.tmp/test-build-a2', B: '.tmp/test-build-b', C: '.tmp/test-build-c' };
const CLEAN_ENV = { SITE_URL: '', INDEXABLE: '', BOOKING_ENDPOINT: '' };
const ENV = {
  A: { ...CLEAN_ENV, OUT_DIR: OUT.A },
  A2: { ...CLEAN_ENV, OUT_DIR: OUT.A2 },
  B: { ...CLEAN_ENV, OUT_DIR: OUT.B, SITE_URL: 'https://www.example.com', INDEXABLE: 'true' },
  C: { ...CLEAN_ENV, OUT_DIR: OUT.C, BOOKING_ENDPOINT: 'https://api.example.com/booking' }
};

const build = (env) => run(process.execPath, ['build.mjs'], { cwd: ROOT, env: { ...process.env, ...env } });
const read = (cfg, path) => readFile(join(ROOT, OUT[cfg], path), 'utf8');
const pagePath = (locale, route) => localePath(locale, route).replace(/^\//, '') + 'index.html';

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const htmlPages = async (cfg) => (await walk(join(ROOT, OUT[cfg]))).filter((f) => f.endsWith('.html'));
const isRedirectStub = (html) => html.includes('http-equiv="refresh"');

before(async () => {
  await Promise.all(Object.values(OUT).map((d) => rm(join(ROOT, d), { recursive: true, force: true })));
  for (const cfg of ['A', 'A2', 'B', 'C']) await build(ENV[cfg]);
});

after(async () => {
  await Promise.all(Object.values(OUT).map((d) => rm(join(ROOT, d), { recursive: true, force: true })));
});

describe('A — private demo (default build)', () => {
  test('robots.txt disallows everything and there is no sitemap', async () => {
    assert.equal(await read('A', 'robots.txt'), 'User-agent: *\nDisallow: /\n');
    assert.ok(!existsSync(join(ROOT, OUT.A, 'sitemap.xml')));
  });

  test('every page carries noindex, and the headers add X-Robots-Tag', async () => {
    for (const file of await htmlPages('A')) assert.match(await readFile(file, 'utf8'), /<meta name="robots" content="noindex/, relative(ROOT, file));
    assert.match(await read('A', '_headers'), /X-Robots-Tag: noindex, nofollow/);
    assert.match(await read('A', 'vercel.json'), /X-Robots-Tag/);
  });

  test('no canonical or hreflang URLs are invented without SITE_URL', async () => {
    const home = await read('A', 'index.html');
    assert.doesNotMatch(home, /rel="canonical"/);
    assert.doesNotMatch(home, /<link rel="alternate" hreflang/);
    assert.doesNotMatch(home, /og:url/);
  });

  test('no form endpoint: the review step offers copy, Instagram and phone only', async () => {
    const page = await read('A', pagePath('fr', 'reservation'));
    assert.doesNotMatch(page, /data-send-endpoint/);
    for (const hook of ['data-copy', 'data-open-instagram', 'data-call']) assert.match(page, new RegExp(hook));
    assert.doesNotMatch(await read('A', '_headers'), /connect-src 'self' https?:/);
  });
});

describe('B — production-equivalent (example domain, isolated build)', () => {
  test('robots.txt allows crawling and points to the sitemap', async () => {
    assert.equal(await read('B', 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: https://www.example.com/sitemap.xml\n');
  });

  test('pages are indexable, with canonical, hreflang (incl. x-default) and og:url', async () => {
    for (const locale of locales)
      for (const route of Object.keys(routes)) {
        const html = await read('B', pagePath(locale, route));
        const url = 'https://www.example.com' + localePath(locale, route);
        assert.doesNotMatch(html, /name="robots"/, `${locale}/${route}`);
        assert.ok(html.includes(`<link rel="canonical" href="${url}">`), `${locale}/${route} canonical`);
        assert.ok(html.includes(`<meta property="og:url" content="${url}">`), `${locale}/${route} og:url`);
        for (const code of [...locales, 'x-default']) assert.match(html, new RegExp(`hreflang="${code}" href="https://www\\.example\\.com/`), `${locale}/${route} ${code}`);
      }
    assert.doesNotMatch(await read('B', '_headers'), /X-Robots-Tag/);
  });

  test('the 404 pages stay noindex', async () => {
    assert.match(await read('B', '404.html'), /noindex/);
    assert.match(await read('B', 'en/404.html'), /noindex/);
  });

  test('sitemap lists every page in both languages with alternates', async () => {
    const xml = await read('B', 'sitemap.xml');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.equal(locs.length, Object.keys(routes).length * locales.length);
    for (const locale of locales) for (const route of Object.keys(routes)) assert.ok(locs.includes('https://www.example.com' + localePath(locale, route)), `${locale}/${route}`);
    assert.match(xml, /hreflang="x-default"/);
    assert.doesNotMatch(xml, /404/);
  });

  test('structured data is valid JSON and matches the configured hours', async () => {
    const html = await read('B', 'index.html');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.ok(blocks.length >= 1);
    const data = JSON.parse(blocks[0][1]);
    const graph = JSON.stringify(data);
    assert.ok(graph.includes(`"opens":"${site.hours.opens}"`), 'opens');
    assert.ok(graph.includes(`"closes":"${site.hours.closes}"`), 'closes');
    assert.ok(graph.includes(site.phone), 'telephone');
    assert.ok(graph.includes('https://www.example.com'), 'absolute URLs');
  });
});

describe('C — mock booking endpoint', () => {
  test('the endpoint origin is allowed in connect-src and nowhere else', async () => {
    const headers = await read('C', '_headers');
    assert.match(headers, /connect-src 'self' https:\/\/api\.example\.com;/);
    assert.doesNotMatch(headers, /script-src[^;]*api\.example\.com/);
    const vercel = JSON.parse(await read('C', 'vercel.json'));
    const csp = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy').value;
    assert.match(csp, /connect-src 'self' https:\/\/api\.example\.com/);
  });

  test('the review step offers the send button and the page data carries the endpoint', async () => {
    const page = await read('C', pagePath('fr', 'reservation'));
    assert.match(page, /data-send-endpoint/);
    const data = JSON.parse(page.match(/<script type="application\/json" id="booking-data">([\s\S]*?)<\/script>/)[1]);
    assert.equal(data.endpoint, 'https://api.example.com/booking');
  });
});

describe('security headers and CSP', () => {
  test('the CSP hash matches the single inline script, and no other inline code exists', async () => {
    const hash = createHash('sha256').update(INLINE_SCRIPT).digest('base64');
    const headers = await read('A', '_headers');
    assert.ok(headers.includes(`script-src 'self' 'sha256-${hash}'`), 'hash in CSP');
    for (const file of await htmlPages('A')) {
      const html = await readFile(file, 'utf8');
      if (isRedirectStub(html)) continue;
      const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)];
      for (const [, attrs, body] of inline) {
        if (/type="application\/(ld\+)?json"/.test(attrs)) continue;
        assert.equal(body, INLINE_SCRIPT, `${relative(ROOT, file)}: unexpected inline script`);
      }
      assert.doesNotMatch(html, /\son[a-z]+=["']/i, `${relative(ROOT, file)}: inline event handler`);
      assert.doesNotMatch(html, /\sstyle=["']/i, `${relative(ROOT, file)}: inline style attribute (blocked by style-src 'self')`);
      assert.doesNotMatch(html, /javascript:/i, `${relative(ROOT, file)}: javascript: URL`);
    }
  });

  test('every response gets the baseline security headers', async () => {
    const headers = await read('A', '_headers');
    for (const h of [
      "default-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      'X-Content-Type-Options: nosniff',
      'Referrer-Policy: strict-origin-when-cross-origin',
      'X-Frame-Options: DENY',
      'Permissions-Policy:',
      'Strict-Transport-Security: max-age='
    ])
      assert.ok(headers.includes(h), h);
    assert.doesNotMatch(headers, /unsafe-inline|unsafe-eval/);
  });

  test('_headers and vercel.json describe the same policy; vercel.json is valid', async () => {
    const vercel = JSON.parse(await read('A', 'vercel.json'));
    assert.equal(vercel.trailingSlash, true);
    const vcsp = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy').value;
    assert.ok((await read('A', '_headers')).includes(vcsp));
    const redirects = (await read('A', '_redirects')).trim().split('\n');
    assert.equal(vercel.redirects.length, redirects.length);
    for (const r of vercel.redirects) assert.ok(redirects.some((line) => line.startsWith(r.source + ' ' + r.destination)), r.source);
  });

  test('root vercel.json (Vercel Git builds) = the generated configuration + build command and dist/', async () => {
    // Vercel reads ./vercel.json, not dist/vercel.json, when it builds the repository.
    const root = JSON.parse(await readFile(join(ROOT, 'vercel.json'), 'utf8'));
    const generated = JSON.parse(await read('A', 'vercel.json'));
    assert.equal(root.buildCommand, 'npm run build');
    assert.equal(root.outputDirectory, 'dist');
    for (const key of ['$schema', 'trailingSlash', 'redirects', 'headers']) assert.deepEqual(root[key], generated[key], key);
  });

  test('a build on Vercel stops when root vercel.json does not match the configuration', async () => {
    const dir = '.tmp/test-build-vercel';
    try {
      await assert.rejects(build({ ...CLEAN_ENV, OUT_DIR: dir, BOOKING_ENDPOINT: 'https://api.example.com/booking', VERCEL: '1' }), (err) => {
        assert.equal(err.code, 1);
        assert.match(err.stderr, /vercel\.json at the repository root does not match/);
        return true;
      });
    } finally {
      await rm(join(ROOT, dir), { recursive: true, force: true });
    }
  });

  test('page data JSON cannot break out of its script element', async () => {
    const page = await read('A', pagePath('en', 'reservation'));
    const json = page.match(/<script type="application\/json" id="booking-data">([\s\S]*?)<\/script>/)[1];
    assert.doesNotMatch(json, /<|>|&(?!quot;)/);
    JSON.parse(json);
  });
});

describe('content consistency (BUG-006)', () => {
  test('time options on both reservation pages equal the configured slots', async () => {
    for (const locale of locales) {
      const page = await read('A', pagePath(locale, 'reservation'));
      const select = page.match(/<select id="bk-time"[\s\S]*?<\/select>/)[0];
      const values = [...select.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
      assert.deepEqual(values, bookingSlots(), locale);
      const data = JSON.parse(page.match(/id="booking-data">([\s\S]*?)<\/script>/)[1]);
      assert.deepEqual(data.config, bookingConfig(), locale);
    }
  });

  test('the opening hours shown on pages come from the configuration', async () => {
    for (const locale of locales) {
      const contact = await read('A', pagePath(locale, 'contact'));
      assert.ok(contact.includes(hoursText(locale).replace(/'/g, '&#39;')) || contact.includes(hoursText(locale)), `${locale} contact`);
    }
    // No hard-coded hour that disagrees with the configuration anywhere in the copy.
    for (const dict of [fr, en]) {
      const text = JSON.stringify(dict);
      for (const m of text.matchAll(/\b(\d{1,2})[h:](\d{2})\b(?:\s*(am|pm)\b)?/g)) {
        const h = Number(m[1]);
        const hour = m[3] ? (h % 12) + (m[3] === 'pm' ? 12 : 0) : h; // "7:30 pm" → 19
        const hhmm = `${String(hour).padStart(2, '0')}:${m[2]}`;
        assert.ok(bookingSlots().includes(hhmm) || hhmm === site.hours.closes, `unexpected time ${m[0]} in ${dict.code} copy`);
      }
    }
  });

  test('French and English dictionaries have the same structure', () => {
    const shape = (v, path = '') =>
      v && typeof v === 'object' && !Array.isArray(v)
        ? Object.keys(v).sort().flatMap((k) => shape(v[k], `${path}.${k}`))
        : Array.isArray(v)
          ? [`${path}[${v.length}]`]
          : [`${path}:${typeof v}`];
    assert.deepEqual(shape(en), shape(fr));
  });

  test('every rule code has a message in both languages', () => {
    const codes = [
      'category-required',
      'service-required',
      'date-required',
      'date-invalid',
      'date-past',
      'date-too-far',
      'date-closed',
      'date-no-slots-today',
      'time-required',
      'time-invalid',
      'time-elapsed',
      'name-required',
      'phone-required',
      'phone-characters',
      'phone-plus',
      'phone-short',
      'phone-long',
      'phone-format'
    ];
    for (const dict of [fr, en]) for (const code of codes) assert.ok(dict.reservation.form.messages[code], `${dict.code}: ${code}`);
  });

  test('a request is never presented as a confirmed appointment', async () => {
    for (const locale of locales) {
      const page = await read('A', pagePath(locale, 'reservation'));
      assert.match(page, locale === 'fr' ? /pas une réservation confirmée/ : /not a confirmed (appointment|booking)/i);
    }
  });
});

describe('localisation', () => {
  test('each page declares its language, has its own title, and links to an existing translation', async () => {
    const titles = new Map();
    for (const locale of locales)
      for (const route of Object.keys(routes)) {
        const html = await read('A', pagePath(locale, route));
        assert.match(html, new RegExp(`<html lang="${locale}">`), `${locale}/${route}`);
        const title = html.match(/<title>([^<]+)<\/title>/)[1];
        assert.ok(title.length > 10, `${locale}/${route} title`);
        assert.match(html, /<meta name="description" content="[^"]{40,}">/, `${locale}/${route} description`);
        titles.set(`${locale}/${route}`, title);
        for (const code of locales) {
          const target = localePath(code, route);
          assert.ok(html.includes(`href="${target}" hreflang="${code}"`), `${locale}/${route} → ${code}`);
          assert.ok(existsSync(join(ROOT, OUT.A, pagePath(code, route))), target);
        }
      }
    for (const route of Object.keys(routes)) assert.notEqual(titles.get(`fr/${route}`), titles.get(`en/${route}`), `${route}: English title differs from French`);
  });

  test('English pages carry no French interface text', async () => {
    const french = /\b(Réserver|Prestations|Appeler la Maison|Tarif sur demande|Fermer|Langue)\b/;
    for (const route of Object.keys(routes)) {
      const html = await read('A', pagePath('en', route));
      const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\b(lang="fr"[^>]*>)?Français\b/g, '');
      assert.doesNotMatch(visible, french, `en/${route}`);
    }
  });
});

describe('performance budget (smoke)', () => {
  // Uncompressed sizes; current values are well below. A failure means something grew a lot.
  const budget = { 'assets/css/main.css': 90_000, 'assets/js/main.js': 40_000, 'assets/js/booking-rules.js': 15_000 };
  test('stylesheet and scripts stay within budget', async () => {
    for (const [file, max] of Object.entries(budget)) {
      const size = Buffer.byteLength(await read('A', file));
      assert.ok(size <= max, `${file}: ${size} bytes > ${max}`);
    }
  });

  test('pages stay light and load no script they do not need', async () => {
    for (const locale of locales)
      for (const route of Object.keys(routes)) {
        const html = await read('A', pagePath(locale, route));
        assert.ok(Buffer.byteLength(html) <= 80_000, `${locale}/${route}: ${Buffer.byteLength(html)} bytes of HTML`);
        assert.equal(html.includes('booking-rules.js'), route === 'reservation', `${locale}/${route}: booking rules only on the reservation page`);
        assert.equal((html.match(/<script src=/g) || []).length, route === 'reservation' ? 2 : 1, `${locale}/${route}: script count`);
        assert.match(html, /<script src="[^"]+" defer>/, 'scripts are deferred');
      }
  });

  test('only the hero image is eager; the rest is lazy', async () => {
    const home = await read('A', 'index.html');
    const imgs = [...home.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    assert.equal(imgs.filter((i) => /fetchpriority="high"/.test(i)).length, 1);
    assert.ok(imgs.filter((i) => /loading="lazy"/.test(i)).length >= imgs.length - 2);
    assert.ok(imgs.every((i) => /\swidth="\d+"/.test(i) && /\sheight="\d+"/.test(i)), 'every image reserves its space (no layout shift)');
  });
});

describe('reproducibility', () => {
  test('two builds of the same sources are byte-identical', async () => {
    const files = async (cfg) => {
      const dir = join(ROOT, OUT[cfg]);
      const out = {};
      for (const f of await walk(dir)) out[relative(dir, f)] = createHash('sha256').update(await readFile(f)).digest('hex');
      return out;
    };
    assert.deepEqual(await files('A2'), await files('A'));
  });
});
