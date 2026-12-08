// Lighthouse audit of the built site (optional, local only: not part of npm run qa or CI).
//
//   node scripts/lighthouse.mjs                         dist/, default pages, mobile + desktop
//   node scripts/lighthouse.mjs --root .tmp/build-b     another build (e.g. the indexable one)
//   node scripts/lighthouse.mjs / /reservation/         chosen pages
//   node scripts/lighthouse.mjs --runs=3 --form=mobile  median of 3 runs, mobile only
//
// Lighthouse is fetched by npx on first use (lighthouse@12, a dev tool; nothing is installed in
// package.json). Reports go to lighthouse/ (git-ignored), with a summary.json of the key numbers.
// The browser is started here because Lighthouse's own launcher cannot find Microsoft Edge.
import { spawn, exec, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser, sleep } from './lib/cdp.mjs';
import { createStaticServer } from '../serve.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const rootIndex = args.indexOf('--root');
const siteRoot = rootIndex >= 0 ? args.splice(rootIndex, 2)[1] : 'dist';
const option = (name, fallback) => {
  const i = args.findIndex((a) => a.startsWith(`--${name}=`));
  return i >= 0 ? args.splice(i, 1)[0].split('=')[1] : fallback;
};
const runs = Math.max(1, Math.min(9, Number(option('runs', '1')) || 1));
const forms = option('form', 'mobile,desktop').split(',').filter((f) => f === 'mobile' || f === 'desktop');
const pages = args.length ? args :['/', '/prestations/', '/prestations/coiffure/', '/reservation/', '/galerie/', '/en/'];
const OUT = join(ROOT, 'lighthouse');

const exe = findBrowser();
if (!exe) {
  console.error('No Chromium-based browser found. Set BROWSER=/path/to/chrome.');
  process.exit(1);
}
const server = createStaticServer({ root: join(ROOT, siteRoot), log: { error() {} } });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const port = 9600 + Math.floor(Math.random() * 300);
const profile = await mkdtemp(join(tmpdir(), 'lh-browser-'));
const browser = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
await sleep(2500);
await mkdir(OUT, { recursive: true });

const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const summary = [];
let failed = 0;

/** One Lighthouse run → the numbers kept in summary.json. */
async function audit(page, formFactor, out) {
  const lhArgs = ['--yes', 'lighthouse@12', base + page, `--port=${port}`, '--only-categories=performance,accessibility,best-practices,seo', '--output=json', `--output-path=${out}`, '--quiet'];
  if (formFactor === 'desktop') lhArgs.push('--preset=desktop');
  if (process.platform === 'win32') {
    // .cmd files need a shell on Windows; every argument is ours and is quoted here.
    const line = [npx, ...lhArgs].map((a) => (/[\s"&|<>^]/.test(a) ? `"${a.replace(/"/g, '""')}"` : a)).join(' ');
    await promisify(exec)(line, { maxBuffer: 1 << 26 });
  } else await promisify(execFile)(npx, lhArgs, { maxBuffer: 1 << 26 });
  const r = JSON.parse(await readFile(out, 'utf8'));
  const c = r.categories;
  const a = r.audits;
  return {
    page,
    formFactor,
    performance: Math.round(c.performance.score * 100),
    accessibility: Math.round(c.accessibility.score * 100),
    bestPractices: Math.round(c['best-practices'].score * 100),
    seo: Math.round(c.seo.score * 100),
    lcpMs: Math.round(a['largest-contentful-paint'].numericValue),
    cls: Number(a['cumulative-layout-shift'].numericValue.toFixed(3)),
    tbtMs: Math.round(a['total-blocking-time'].numericValue),
    fcpMs: Math.round(a['first-contentful-paint'].numericValue),
    weightKb: Math.round(a['total-byte-weight'].numericValue / 1024),
    failing: Object.values(a)
      .filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode === 'binary')
      .map((x) => x.id),
    report: relative(ROOT, out).split(sep).join('/')
  };
}

try {
  for (const page of pages)
    for (const formFactor of forms) {
      const name = `${(page.replace(/\//g, '_') || '_').replace(/^_|_$/g, '') || 'home'}-${formFactor}`;
      const rows = [];
      for (let i = 1; i <= runs; i++) {
        try {
          rows.push(await audit(page, formFactor, join(OUT, runs > 1 ? `${name}-run${i}.json` : `${name}.json`)));
        } catch (err) {
          const detail = String(err.stderr || '').split(/\r?\n/).filter((l) => l.trim() && !/DEP0190|trace-deprecation/.test(l)).slice(-3).join(' | ');
          console.log(`${page} ${formFactor}: Lighthouse failed (${err.code ?? err.message})${detail ? ': ' + detail : ''}`);
          failed++;
        }
      }
      if (!rows.length) continue;
      // Median run by performance score (ties: by TBT), as Lighthouse recommends for noisy lab data.
      const sorted = [...rows].sort((x, y) => x.performance - y.performance || y.tbtMs - x.tbtMs);
      const row = { ...sorted[Math.floor((sorted.length - 1) / 2)] };
      if (rows.length > 1) row.runs = rows.map(({ performance, lcpMs, tbtMs }) => ({ performance, lcpMs, tbtMs }));
      summary.push(row);
      console.log(
        `${`${page} ${formFactor}`.padEnd(32)} perf ${row.performance} · a11y ${row.accessibility} · best ${row.bestPractices} · seo ${row.seo} | LCP ${(row.lcpMs / 1000).toFixed(1)} s · CLS ${row.cls} · TBT ${row.tbtMs} ms · ${row.weightKb} KB${row.failing.length ? `  [${row.failing.join(', ')}]` : ''}` +
          (row.runs ? `  (median of ${rows.length}: perf ${rows.map((r) => r.performance).join('/')})` : '')
      );
    }
} finally {
  browser.kill();
  server.close();
  await sleep(500);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
await writeFile(join(OUT, 'summary.json'), JSON.stringify({ root: siteRoot, date: new Date().toISOString(), results: summary }, null, 2) + '\n');
console.log(`\nReports: lighthouse/ (summary.json). Measured on this machine, simulated throttling.`);
process.exit(failed ? 1 : 0);
