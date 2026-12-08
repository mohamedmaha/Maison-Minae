// Static site generator: renders every page in every locale into dist/.
// No runtime dependencies; run with `node build.mjs`.
//
// Environment (validated in src/content/env.js):
//   SITE_URL=https://example.ma   absolute URLs for canonical, hreflang, Open Graph, sitemap
//   INDEXABLE=true                allow search engines (default: noindex everywhere)
//   BOOKING_ENDPOINT=https://…    optional form backend for booking requests (off by default)
//   OUT_DIR=.tmp/build-x          isolated output folder (tests)
//
// Images and fonts are self-hosted: any missing size or font is downloaded once into
// src/public/images/ or src/assets/fonts/ and reused afterwards (offline builds).
import { mkdir, readFile, readdir, rename, rm, stat, writeFile, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';

import fr from './src/content/i18n/fr.js';
import en from './src/content/i18n/en.js';
import { env } from './src/content/env.js';
import { site, locales, localePath, legacyRoutes } from './src/content/site.js';
import { imageManifest, takePreloads } from './src/content/images.js';
import { layout, redirectPage, INLINE_SCRIPT } from './src/templates/layout.js';
import { pages, notFound } from './src/templates/pages.js';
import { ensureFonts, preloadFiles } from './scripts/fonts.mjs';

const dicts = { fr, en };
const out = env.outDir;
const imageCache = 'src/public/images';

const hash = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);

async function write(path, content) {
  const file = join(out, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
}

const exists = (file) =>
  stat(file).then(
    () => true,
    () => false
  );

/** Crop and resize one of the Maison's own photos (needs the optional `sharp` package). */
async function fromOriginal(source, file) {
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    throw new Error('Brand photos need the image library: run `npm install sharp`, then build again.');
  }
  const [path, query] = source.slice('file:'.length).split('?');
  const params = new URLSearchParams(query);
  const pipeline = sharp(join('src', path)).rotate().resize(Number(params.get('w')), Number(params.get('h')), { fit: 'cover', position: 'attention' });
  await (file.endsWith('.jpg') ? pipeline.jpeg({ quality: 80, mozjpeg: true }) : pipeline.webp({ quality: 74 })).toFile(file + '.part');
  await rename(file + '.part', file);
}

async function download(url, file, attempt = 1) {
  if (url.startsWith('file:')) return fromOriginal(url, file);
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get('content-type') || '';
    if (!type.startsWith('image/')) throw new Error(`unexpected content-type "${type}"`);
    // Write to a temp name first so an interrupted download never leaves a broken file.
    await writeFile(file + '.part', Buffer.from(await res.arrayBuffer()));
    await rename(file + '.part', file);
  } catch (err) {
    if (attempt < 3) return download(url, file, attempt + 1);
    throw new Error(`Could not download ${url}: ${err.message}`);
  }
}

async function ensureImages() {
  await mkdir(imageCache, { recursive: true });
  const manifest = imageManifest();
  const missing = [];
  for (const [name, url] of manifest) if (!(await exists(join(imageCache, name)))) missing.push([name, url]);

  if (missing.length) {
    console.log(`Downloading ${missing.length} image file(s) into ${imageCache}/ …`);
    let next = 0;
    const worker = async () => {
      while (next < missing.length) {
        const [name, url] = missing[next++];
        await download(url, join(imageCache, name));
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  }

  const unused = new Set((await readdir(imageCache)).filter((f) => !manifest.has(f) && !f.endsWith('.part')));
  return { count: manifest.size, unused };
}

// ---------- Deployment headers (one source for Netlify, Cloudflare Pages and Vercel) ----------

export function securityHeaders() {
  const scriptHash = `'sha256-${createHash('sha256').update(INLINE_SCRIPT).digest('base64')}'`;
  const connect = ["'self'", ...(site.booking.requestEndpoint ? [new URL(site.booking.requestEndpoint).origin] : [])];
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${scriptHash}`,
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    `connect-src ${connect.join(' ')}`,
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join('; ');
  return {
    'Content-Security-Policy': csp,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'X-Frame-Options': 'DENY',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Strict-Transport-Security': 'max-age=31536000',
    ...(site.indexable ? {} : { 'X-Robots-Tag': 'noindex, nofollow' })
  };
}

// CSS and JS are always referenced with ?v=<content hash>, so they can be cached for a year.
// Fonts and photos keep stable names, so they get a shorter lifetime.
const CACHE_RULES = [
  ['/assets/css/*', 'public, max-age=31536000, immutable'],
  ['/assets/js/*', 'public, max-age=31536000, immutable'],
  ['/assets/fonts/*', 'public, max-age=2592000'],
  ['/images/*', 'public, max-age=2592000']
];

function headersFile() {
  const lines = ['# Generated by build.mjs — security and cache headers (Netlify, Cloudflare Pages).', '/*'];
  for (const [k, v] of Object.entries(securityHeaders())) lines.push(`  ${k}: ${v}`);
  for (const [path, value] of CACHE_RULES) lines.push(path, `  Cache-Control: ${value}`);
  return lines.join('\n') + '\n';
}

function vercelConfig(redirects) {
  const toSource = (glob) => glob.replace('/*', '/(.*)');
  return (
    JSON.stringify(
      {
        $schema: 'https://openapi.vercel.sh/vercel.json',
        trailingSlash: true,
        redirects: redirects.map(([source, destination]) => ({ source, destination, permanent: true })),
        headers: [
          { source: '/(.*)', headers: Object.entries(securityHeaders()).map(([key, value]) => ({ key, value })) },
          ...CACHE_RULES.map(([path, value]) => ({ source: toSource(path), headers: [{ key: 'Cache-Control', value }] }))
        ]
      },
      null,
      2
    ) + '\n'
  );
}

// Vercel's Git integration builds the repository and reads ./vercel.json at its root
// (dist/vercel.json only applies when dist/ itself is uploaded). The root file is this build's
// Vercel configuration plus how to build it. `node build.mjs --write-vercel-json` regenerates
// it; a build running on Vercel stops if it no longer matches, so the deployed headers (CSP
// included) are always the ones this build generated.
function rootVercelConfig(redirects) {
  const { $schema, ...rest } = JSON.parse(vercelConfig(redirects));
  return JSON.stringify({ $schema, buildCommand: 'npm run build', outputDirectory: out.split(/[\\/]/).join('/'), ...rest }, null, 2) + '\n';
}

async function syncRootVercelConfig(redirects) {
  const expected = rootVercelConfig(redirects);
  if (process.argv.includes('--write-vercel-json')) {
    await writeFile('vercel.json', expected);
    console.log('Wrote vercel.json (repository root) for Vercel Git deployments.');
  } else if (process.env.VERCEL) {
    const raw = await readFile('vercel.json', 'utf8').catch(() => null);
    if (raw === null) {
      console.log('Note: vercel.json was not readable during this build, so its headers could not be compared with the generated ones.');
      return;
    }
    let current;
    try {
      current = JSON.parse(raw);
    } catch {
      throw new Error('vercel.json at the repository root is not valid JSON. Run "node build.mjs --write-vercel-json" and commit it.');
    }
    const want = JSON.parse(expected);
    const differing = ['buildCommand', 'outputDirectory', 'trailingSlash', 'redirects', 'headers'].filter((key) => JSON.stringify(current[key]) !== JSON.stringify(want[key]));
    if (differing.length)
      throw new Error(
        `vercel.json at the repository root does not match this build (${differing.join(', ')}; e.g. after setting BOOKING_ENDPOINT, INDEXABLE or OUT_DIR). ` +
          'Run "node build.mjs --write-vercel-json" with the same environment variables, commit vercel.json, and deploy again.'
      );
  }
}

async function build() {
  const started = Date.now();
  await ensureFonts();
  await rm(out, { recursive: true, force: true });
  await cp('src/assets', join(out, 'assets'), { recursive: true, filter: (src) => !/fonts[\\/]fonts\.(css|json)$/.test(src) });

  // One stylesheet: the local @font-face rules first, then the site styles.
  const css = (await readFile('src/assets/fonts/fonts.css', 'utf8')) + '\n' + (await readFile('src/assets/css/main.css', 'utf8'));
  await writeFile(join(out, 'assets/css/main.css'), css);

  const assets = {
    css: hash(css),
    js: hash(await readFile('src/assets/js/main.js')),
    rules: hash(await readFile('src/assets/js/booking-rules.js')),
    fonts: await preloadFiles()
  };

  let count = 0;
  for (const locale of locales) {
    const t = dicts[locale];
    for (const page of pages) {
      const body = page.render(t, locale);
      const html = layout({ t, locale, route: page.route, metaKey: page.metaKey, body, preloads: takePreloads(), dicts, assets, structuredData: page.structuredData });
      await write(join(localePath(locale, page.route), 'index.html'), html);
      count++;
    }
    // 404 page per language (served for unknown paths; /en/… gets the English one where the host supports it).
    const nf = notFound(t, locale);
    await write(join(locale === 'fr' ? '' : locale, '404.html'), layout({ t, locale, route: null, metaKey: 'notFound', body: nf, preloads: takePreloads(), dicts, assets, noindex: true }));
    count++;
  }

  // Redirects from the previous site's addresses (and the removed Russian locale).
  const redirects = [];
  for (const [oldPath, route] of Object.entries(legacyRoutes)) {
    redirects.push([oldPath, localePath('fr', route)], [`/en${oldPath}`, localePath('en', route)], [`/ru${oldPath}`, localePath('en', route)]);
  }
  redirects.push(['/ru/', localePath('en', 'home')]);
  for (const [from, to] of redirects) await write(join(from, 'index.html'), redirectPage(to));
  // Netlify / Cloudflare Pages (real 301s, query strings kept by the host), and Vercel.
  await write('_redirects', redirects.map(([from, to]) => `${from} ${to} 301`).join('\n') + '\n');
  await write('_headers', headersFile());
  await write('vercel.json', vercelConfig(redirects));
  await syncRootVercelConfig(redirects);

  // Search engines: blocked until the owner authorises publication (INDEXABLE=true).
  if (site.indexable) {
    await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
  } else {
    await write('robots.txt', 'User-agent: *\nDisallow: /\n');
  }
  if (site.url) {
    const urls = pages
      .map((page) =>
        locales
          .map(
            (locale) => `  <url>
    <loc>${site.url}${localePath(locale, page.route)}</loc>
${[...locales, 'x-default']
  .map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${site.url}${localePath(alt === 'x-default' ? 'fr' : alt, page.route)}"/>`)
  .join('\n')}
  </url>`
          )
          .join('\n')
      )
      .join('\n');
    await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);
  }

  const images = await ensureImages();
  await cp('src/public', out, { recursive: true, filter: (src) => !src.endsWith('.part') && !images.unused.has(src.split(/[\\/]/).pop()) });

  console.log(`Built ${count} pages, ${redirects.length} redirects and ${images.count} image files into ${out}/ in ${Date.now() - started} ms`);
  if (images.unused.size) console.log(`Note: ${images.unused.size} cached image(s) are no longer referenced (not deployed). Remove them from ${imageCache}/ if not needed.`);
  if (!site.url) console.log('Note: SITE_URL is not set, so canonical URLs, Open Graph images and sitemap.xml were skipped.');
  if (!site.indexable) console.log('Note: INDEXABLE is not "true", so every page is noindex and robots.txt disallows crawling.');
  if (site.booking.requestEndpoint) console.log(`Note: booking requests will be sent to ${new URL(site.booking.requestEndpoint).origin}.`);
}

build().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
