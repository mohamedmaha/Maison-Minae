// Zero-dependency lint for this project:
//   - every .js/.mjs file parses (node --check)
//   - browser scripts are classic scripts without unsafe DOM sinks, eval or console.log
//   - no "debugger" and no focused tests (.only) anywhere
//   - every CSS custom property used is defined, braces balance
//   - JSON files parse
// Exit code 1 when anything is found.
import { spawnSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKIP = new Set(['node_modules', 'dist', '.git', '.tmp', 'test-results', 'lighthouse', 'docs']);
const problems = [];

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const files = await walk(ROOT);
const rel = (f) => relative(ROOT, f).replace(/\\/g, '/');
const code = files.filter((f) => ['.js', '.mjs'].includes(extname(f)));

for (const file of code) {
  const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (r.status !== 0) problems.push(`${rel(file)}: syntax error\n${r.stderr.trim().split('\n').slice(0, 4).join('\n')}`);
  const src = await readFile(file, 'utf8');
  if (/^\s*debugger\b/m.test(src)) problems.push(`${rel(file)}: debugger statement`);
  if (/\b(test|describe|it)\.only\(/.test(src)) problems.push(`${rel(file)}: focused test (.only)`);
}

for (const file of code.filter((f) => rel(f).startsWith('src/assets/js/'))) {
  const src = await readFile(file, 'utf8');
  const rules = [
    [/^\s*(import|export)\s/m, 'module syntax in a classic browser script'],
    [/\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML|document\.write/, 'HTML injection sink (use textContent / DOM APIs)'],
    [/\beval\s*\(|new Function\s*\(|setTimeout\(\s*['"`]|setInterval\(\s*['"`]/, 'string evaluation (blocked by the CSP)'],
    [/console\.log\(/, 'console.log left in browser code'],
    [/setAttribute\(\s*['"]style['"]/, 'style attribute (blocked by the CSP)']
  ];
  for (const [re, message] of rules) if (re.test(src)) problems.push(`${rel(file)}: ${message}`);
}

const css = files.filter((f) => extname(f) === '.css');
for (const file of css) {
  const src = (await readFile(file, 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  const defined = new Set([...src.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const m of src.matchAll(/var\((--[\w-]+)\s*(,)?/g)) if (!defined.has(m[1]) && !m[2]) problems.push(`${rel(file)}: var(${m[1]}) is never defined`);
  const open = (src.match(/{/g) || []).length;
  const close = (src.match(/}/g) || []).length;
  if (open !== close) problems.push(`${rel(file)}: unbalanced braces (${open} { vs ${close} })`);
}

for (const file of files.filter((f) => extname(f) === '.json')) {
  try {
    JSON.parse(await readFile(file, 'utf8'));
  } catch (err) {
    problems.push(`${rel(file)}: invalid JSON (${err.message})`);
  }
}

const unique = [...new Set(problems)];
console.log(`Linted ${code.length} scripts, ${css.length} stylesheets.`);
if (unique.length) {
  for (const p of unique) console.log(`  ✗ ${p}`);
  process.exit(1);
}
console.log('  ✓ no problems found');
