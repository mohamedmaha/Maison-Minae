// Static site generator: renders every page in every locale into dist/.
// No dependencies; run with `node build.mjs`.
//
// Production settings (environment):
//   SITE_URL=https://example.ma   absolute URLs for canonical, hreflang, Open Graph, sitemap
//   INDEXABLE=true                allow search engines (default: noindex + robots Disallow)
//   BOOKING_ENDPOINT=https://…    optional form endpoint for booking requests
//
// Images and fonts are self-hosted: any missing size or font is downloaded once into
// src/public/images/ or src/assets/fonts/ and reused afterwards (offline builds).
import { mkdir, readFile, readdir, rename, rm, stat, writeFile, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';

import fr from './src/content/i18n/fr.js';
import en from './src/content/i18n/en.js';
import { site, locales, localePath, legacyRoutes } from './src/content/site.js';
import { imageManifest, takePreloads } from './src/content/images.js';
import { layout, redirectPage } from './src/templates/layout.js';
import { pages, notFound } from './src/templates/pages.js';
import { ensureFonts, preloadFiles } from './scripts/fonts.mjs';

const dicts = { fr, en };
const out = 'dist';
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

  const unused = (await readdir(imageCache)).filter((f) => !manifest.has(f) && !f.endsWith('.part'));
  return { count: manifest.size, unused };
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
  }

  // 404 (French, the default locale) served for any unknown path.
  const notFoundBody = notFound(fr, 'fr');
  await write('404.html', layout({ t: fr, locale: 'fr', route: null, metaKey: 'notFound', body: notFoundBody, preloads: takePreloads(), dicts, assets, noindex: true }));

  // Redirects from the previous site's addresses (and the removed Russian locale).
  const redirects = [];
  for (const [oldPath, route] of Object.entries(legacyRoutes)) {
    redirects.push([oldPath, localePath('fr', route)], [`/en${oldPath}`, localePath('en', route)], [`/ru${oldPath}`, localePath('en', route)]);
  }
  redirects.push(['/ru/', localePath('en', 'home')]);
  for (const [from, to] of redirects) await write(join(from, 'index.html'), redirectPage(to));
  // Netlify / Cloudflare Pages format (real 301s where supported).
  await write('_redirects', redirects.map(([from, to]) => `${from} ${to} 301`).join('\n') + '\n');

  // Search engines: blocked until the owner authorises publication (INDEXABLE=true).
  if (site.indexable) {
    await write('robots.txt', `User-agent: *\nAllow: /\n${site.url ? `\nSitemap: ${site.url}/sitemap.xml\n` : ''}`);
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
${locales.map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${site.url}${localePath(alt, page.route)}"/>`).join('\n')}
  </url>`
          )
          .join('\n')
      )
      .join('\n');
    await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);
  }

  const images = await ensureImages();
  await cp('src/public', out, { recursive: true, filter: (src) => !src.endsWith('.part') && !images.unused.some((u) => src.endsWith(u)) });

  console.log(`Built ${count + 1} pages, ${redirects.length} redirects and ${images.count} image files into ${out}/ in ${Date.now() - started} ms`);
  if (images.unused.length) console.log(`Note: ${images.unused.length} cached image(s) are no longer referenced (not deployed). Remove them from ${imageCache}/ if not needed.`);
  if (!site.url) console.log('Note: SITE_URL is not set, so canonical URLs, Open Graph images and sitemap.xml were skipped.');
  if (!site.indexable) console.log('Note: INDEXABLE is not "true", so every page is noindex and robots.txt disallows crawling.');
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
