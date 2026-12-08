// Static QA over dist/: internal links and anchors resolve, every page has exactly one
// <h1>, a lang attribute, alt text on images, no placeholder copy, and external
// links that open a new tab carry rel="noopener". Exits 1 on any failure.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const root = 'dist';
// Previous-site references that must never reach the public Maison Minaé pages.
const LEGACY = [/\bmiel\b/i, /mielparis/i, /Courcelles/i, /\+33|33673295307|6 73 29 53 07/, /planity/i, /€/, /\bParis\b/, /75008/, /Allie Goodbun|Hoora Kahi|Samar Jalali/, /Satoshi|Petrona|Dancing Script/, /NailSalon/];
const problems = [];

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const toUrlPath = (file) => '/' + relative(root, file).split(sep).join('/').replace(/index\.html$/, '');

async function exists(urlPath) {
  const clean = urlPath.split('?')[0];
  const candidates = clean.endsWith('/') ? [join(root, clean, 'index.html')] : [join(root, clean), join(root, clean, 'index.html')];
  for (const c of candidates) {
    try {
      if ((await stat(c)).isFile()) return c;
    } catch {}
  }
  return null;
}

const files = await walk(root);
const idsByFile = new Map();
const html = new Map();
for (const f of files) {
  const src = await readFile(f, 'utf8');
  html.set(f, src);
  idsByFile.set(f, new Set([...src.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

let links = 0;
for (const [file, src] of html) {
  const page = toUrlPath(file);
  const where = relative(root, file);

  // Redirect stubs for old addresses: only check that the target exists.
  const refresh = src.match(/http-equiv="refresh" content="0; url=([^"]+)"/);
  if (refresh) {
    if (!(await exists(refresh[1]))) problems.push(`${where}: redirect to missing ${refresh[1]}`);
    continue;
  }

  if (!/<html lang="(fr|en)">/.test(src)) problems.push(`${where}: missing lang`);
  const h1 = (src.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${where}: ${h1} <h1> elements`);
  for (const m of src.matchAll(/<img\b[^>]*>/g)) if (!/\salt="[^"]+"/.test(m[0])) problems.push(`${where}: <img> without alt`);
  // Visible text only (attributes such as a form field's placeholder are fine).
  const text = src.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  for (const word of ['lorem', 'ipsum', 'TODO', 'FIXME', 'placeholder', 'undefined', 'NaN', '[object']) {
    if (text.includes(word)) problems.push(`${where}: contains "${word}"`);
  }
  // Legacy-brand audit: nothing from the previous MIEL Paris site may reach the public pages.
  for (const re of LEGACY) if (re.test(src)) problems.push(`${where}: legacy reference ${re}`);
  const ids = [...src.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) problems.push(`${where}: duplicate id(s) ${[...new Set(dup)].join(', ')}`);
  for (const m of src.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) if (!/rel="[^"]*noopener/.test(m[0])) problems.push(`${where}: target=_blank without noopener`);

  // Every local image referenced by src, srcset or imagesrcset must exist in dist/.
  const imageRefs = new Set();
  for (const m of src.matchAll(/\s(?:src|srcset|imagesrcset|data-full|data-src|data-srcset)="([^"]+)"/g))
    for (const part of m[1].split(',')) {
      const url = part.trim().split(/\s+/)[0];
      if (url.startsWith('/images/')) imageRefs.add(url);
    }
  for (const url of imageRefs) if (!(await exists(url))) problems.push(`${where}: missing image ${url}`);
  if (/images\.unsplash\.com/.test(src.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')))
    problems.push(`${where}: still hotlinks images.unsplash.com`);
  if (/fonts\.googleapis\.com|fonts\.gstatic\.com|fontshare\.com/.test(src)) problems.push(`${where}: still loads fonts from a CDN`);
  for (const m of src.matchAll(/<link rel="preload" href="([^"]+)" as="font"/g))
    if (!(await exists(m[1]))) problems.push(`${where}: preloads missing font ${m[1]}`);

  for (const m of src.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    links++;
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    if (href === '#' || href === '') {
      problems.push(`${where}: empty link "${href}"`);
      continue;
    }
    const [path, hash] = href.split('#');
    const targetPath = path === '' ? page : path;
    const target = await exists(targetPath);
    if (!target) {
      problems.push(`${where}: broken link ${href}`);
      continue;
    }
    if (hash && !idsByFile.get(target)?.has(hash)) problems.push(`${where}: missing anchor #${hash} in ${targetPath}`);
  }
}

// Every url() in the built stylesheet must point at a file that exists.
const css = await readFile(join(root, 'assets/css/main.css'), 'utf8');
const cssUrls = [...css.matchAll(/url\(['"]?(\/[^'")]+)['"]?\)/g)].map((m) => m[1]);
for (const url of cssUrls) if (!(await exists(url))) problems.push(`main.css: missing ${url}`);
if (/@import|url\(['"]?(https?:)?\/\//.test(css)) problems.push('main.css: still loads remote files (@import or absolute url())');
const js = await readFile(join(root, 'assets/js/main.js'), 'utf8');
for (const re of LEGACY) {
  if (re.test(css)) problems.push(`main.css: legacy reference ${re}`);
  if (re.test(js)) problems.push(`main.js: legacy reference ${re}`);
}

console.log(`Checked ${files.length} pages, ${links} links, ${cssUrls.length} stylesheet URLs.`);
if (problems.length) {
  console.log(problems.map((p) => '  ✗ ' + p).join('\n'));
  process.exit(1);
}
console.log('  ✓ no problems found');
