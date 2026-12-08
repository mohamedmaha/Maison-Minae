// Full-page screenshots of the built site at several viewport widths.
//   node scripts/screenshots.mjs --out docs/screenshots/after --pages /,/prestations/ --widths 1440,390
//   --base http://127.0.0.1:4321   use a running server instead of starting one for dist/
//   --fold                         capture the first screen only
// Needs a local Edge or Chrome (BROWSER=/path/to/chrome to choose one).
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launch } from './lib/cdp.mjs';
import { createStaticServer } from '../serve.mjs';

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .join(' ')
    .split('--')
    .filter(Boolean)
    .map((a) => {
      const [k, ...v] = a.trim().split(' ');
      return [k, v.join(' ')];
    })
);

let server = null;
let base = args.base;
if (!base) {
  server = createStaticServer({ root: process.env.OUT_DIR || 'dist', log: { error() {} } });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
}
const out = args.out || 'docs/screenshots/latest';
const pages = (args.pages || '/').split(',');
const HEIGHTS = { 2560: 1440, 1920: 1080, 1536: 864, 1440: 900, 1280: 800, 1024: 768, 820: 1180, 768: 1024, 430: 932, 412: 915, 390: 844, 375: 667, 360: 800, 320: 568 };
const widths = (args.widths || '1440,390').split(',').map(Number);

await mkdir(out, { recursive: true });
const browser = await launch();
try {
  for (const width of widths) {
    const page = await browser.newPage({ width, height: HEIGHTS[width] || 900, reducedMotion: true });
    for (const path of pages) {
      await page.goto(base + path);
      // Load below-the-fold photos too, so the full-page capture has no empty frames.
      await page.evaluate(`document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'))`);
      const loaded = await page.waitForImages();
      // Walk the page so every image is decoded and rasterised, then return to the top.
      await page.evaluate(`(async () => {
        await Promise.all([...document.images].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
        for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.8)) {
          scrollTo(0, y);
          await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60)));
        }
        scrollTo(0, 0);
        await new Promise((r) => setTimeout(r, 200));
      })()`);
      const img = 'fold' in args
        ? Buffer.from((await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64')
        : await page.screenshot({ scale: width >= 1024 ? 0.6 : 1 });
      const name = `${path.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'home'}-${width}.jpg`;
      await writeFile(join(out, name), img);
      console.log(`${name.padEnd(34)} images ${loaded}  ${(img.length / 1024).toFixed(0)} KB`);
    }
    if (page.errors.length) console.log('  errors:', page.errors.join(' | '));
    await page.close();
  }
} finally {
  await browser.close();
  server?.close();
}
