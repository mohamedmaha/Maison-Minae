// Static site generator: renders every page in every locale into dist/.
// No dependencies; run with `node build.mjs`.
//
// Images: pages reference self-hosted files under /images/. Any size not yet in
// src/public/images/ is downloaded once (WebP) and kept there, so later builds
// work offline and deployments never depend on a third-party image CDN.
// Fonts work the same way (scripts/fonts.mjs → src/assets/fonts/).
import { mkdir, readFile, readdir, rename, rm, stat, writeFile, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';

import fr from './src/content/i18n/fr.js';
import en from './src/content/i18n/en.js';
import ru from './src/content/i18n/ru.js';
import { site, locales, localePath } from './src/content/site.js';
import { imageManifest, takePreloads } from './src/content/images.js';
import { ensureFonts, PRELOAD as fontPreloads } from './scripts/fonts.mjs';
import { layout } from './src/templates/layout.js';
import { pages, notFound } from './src/templates/pages.js';

const dicts = { fr, en, ru };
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

async function download(url, file, attempt = 1) {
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
  if (unused.length) console.log(`Note: ${unused.length} cached image(s) are no longer referenced: ${unused.join(', ')}`);
  return manifest.size;
}

async function build() {
  const started = Date.now();
  await ensureFonts();
  await rm(out, { recursive: true, force: true });
  await cp('src/assets', join(out, 'assets'), { recursive: true });

  // One stylesheet: the local @font-face rules first, then the site styles.
  const css = (await readFile('src/assets/fonts/fonts.css', 'utf8')) + '\n' + (await readFile('src/assets/css/main.css', 'utf8'));
  await writeFile(join(out, 'assets/css/main.css'), css);
  await rm(join(out, 'assets/fonts/fonts.css'));

  const assets = {
    css: hash(css),
    js: hash(await readFile('src/assets/js/main.js')),
    fonts: fontPreloads
  };

  let count = 0;
  for (const locale of locales) {
    const t = dicts[locale];
    for (const page of pages) {
      const body = page.render(t, locale);
      const html = layout({
        t,
        locale,
        route: page.route,
        metaKey: page.metaKey,
        body,
        preloads: takePreloads(),
        dicts,
        assets,
        structuredData: page.structuredData
      });
      await write(join(localePath(locale, page.route), 'index.html'), html);
      count++;
    }
  }

  // One 404 page (French, the default locale) served for any unknown path.
  const notFoundBody = notFound(fr, 'fr');
  await write(
    '404.html',
    layout({ t: fr, locale: 'fr', route: null, metaKey: 'notFound', body: notFoundBody, preloads: takePreloads(), dicts, assets, noindex: true })
  );

  // sitemap.xml with hreflang alternates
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
  await write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
  );
  await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

  const imageCount = await ensureImages();
  await cp('src/public', out, { recursive: true, filter: (src) => !src.endsWith('.part') });

  console.log(`Built ${count + 1} pages and ${imageCount} image files into ${out}/ in ${Date.now() - started} ms`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
