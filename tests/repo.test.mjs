// Repository hygiene and security: no secrets, safe ignores, safe CI, safe escaping helpers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, jsonForScript } from '../src/templates/components.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFile(join(ROOT, p), 'utf8');

function repoFiles() {
  try {
    // Tracked files plus new files that are not ignored: everything that could be committed.
    return execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  } catch {
    return null;
  }
}

test('.gitignore keeps secrets, builds and test artefacts out of Git', async () => {
  const lines = (await read('.gitignore')).split(/\r?\n/);
  for (const entry of ['node_modules/', 'dist/', '.env', '.env.*', '.tmp/', 'test-results/', 'lighthouse/', '*.log']) assert.ok(lines.includes(entry), entry);
  assert.ok(lines.includes('!.env.example'), '.env.example stays documented');
});

test('no credentials or private keys in files that could be committed', async (t) => {
  const files = repoFiles();
  if (!files) return t.skip('git is not available');
  const patterns = [
    [/-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/, 'private key'],
    [/\bAKIA[0-9A-Z]{16}\b/, 'AWS access key'],
    [/\bgh[pousr]_[A-Za-z0-9]{36,}\b/, 'GitHub token'],
    [/\bsk_live_[A-Za-z0-9]{16,}/, 'Stripe live key'],
    [/\bxox[baprs]-[A-Za-z0-9-]{10,}/, 'Slack token'],
    [/\bAIza[0-9A-Za-z_-]{35}\b/, 'Google API key'],
    [/(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*['"][^'"\s]{8,}['"]/i, 'hard-coded secret']
  ];
  const text = files.filter((f) => /\.(m?js|json|md|ya?ml|txt|html|css|env|example|toml)$|^\.[a-z]+$/i.test(f) && !f.startsWith('node_modules/'));
  const found = [];
  for (const f of text) {
    if (!existsSync(join(ROOT, f))) continue;
    const src = await read(f);
    for (const [re, label] of patterns) if (re.test(src)) found.push(`${f}: ${label}`);
  }
  assert.deepEqual(found, []);
  assert.ok(!files.some((f) => /(^|\/)\.env$|(^|\/)\.env\.(?!example$)/.test(f)), 'no .env file is tracked');
});

test('package.json: no runtime dependencies, dev tools only, complete scripts', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.dependencies, undefined);
  assert.deepEqual(Object.keys(pkg.devDependencies || {}), ['axe-core']);
  assert.equal(pkg.private, true, 'never published to npm by accident');
  for (const s of ['build', 'serve', 'check', 'lint', 'test', 'e2e', 'a11y', 'shots', 'qa']) assert.ok(pkg.scripts[s], s);
  assert.match(pkg.engines.node, />=\s*22/);
});

test('CI workflow: read-only token, no secrets, no deployment', async () => {
  const yml = await read('.github/workflows/qa.yml');
  assert.match(yml, /permissions:\s*\n\s*contents: read/);
  assert.doesNotMatch(yml, /\$\{\{\s*secrets\./);
  // Comments may explain that nothing is deployed; the steps themselves may not deploy.
  assert.doesNotMatch(yml.replace(/^\s*#.*$/gm, ''), /\b(vercel|netlify|wrangler|gh-pages|deploy|publish)\b/i);
  assert.match(yml, /npm ci/);
  assert.match(yml, /node-version: 22/);
});

test('CI workflow: no unquoted value contains ": " (invalid YAML; GitHub rejects the whole file)', async () => {
  // Regression: "name: Install (dev tools only: axe-core)" made the workflow invalid, so no job ran.
  const yml = await read('.github/workflows/qa.yml');
  const bad = yml
    .split(/\r?\n/)
    .map((line, i) => ({ line, n: i + 1 }))
    .filter(({ line }) => !/^\s*#/.test(line))
    .filter(({ line }) => {
      const m = /^\s*(?:-\s+)?[\w.-]+:\s+(.+)$/.exec(line);
      if (!m) return false;
      const value = m[1].replace(/\s+#.*$/, '');
      if (/^['"|>[{]/.test(value)) return false; // quoted, block or flow scalar
      return /:\s/.test(value);
    });
  assert.deepEqual(bad.map(({ n, line }) => `${n}: ${line.trim()}`), []);
});

test('esc() neutralises HTML special characters', () => {
  assert.equal(esc(`<img src=x onerror="alert('1')">&`), '&lt;img src=x onerror=&quot;alert(\'1\')&quot;&gt;&amp;');
  assert.equal(esc(undefined), '');
  assert.equal(esc(0), '0');
});

const LS = String.fromCharCode(0x2028); // line separator
const PS = String.fromCharCode(0x2029); // paragraph separator

test('jsonForScript() output cannot close its script element and still parses', () => {
  const value = { a: '</script><script>alert(1)</script>', b: '<!--', c: `x${LS}y${PS}z`, d: 'a & b' };
  const out = jsonForScript(value);
  assert.doesNotMatch(out, new RegExp(`[<>&${LS}${PS}]`));
  assert.deepEqual(JSON.parse(out), value);
});

test('local preview configuration starts the hardened server', async () => {
  const launch = JSON.parse(await read('.claude/launch.json'));
  assert.ok(launch.configurations.every((c) => c.runtimeArgs.includes('serve.mjs')));
});
