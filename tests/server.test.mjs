// HTTP tests for serve.mjs against an isolated fixture folder (BUG-002, BUG-005, BUG-008).
// Requests that a normal HTTP client refuses to send (backslashes, absolute-form, "*") go
// over a raw socket.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { createStaticServer, parsePort, isInside, parseHeadersFile, MIME, negotiateEncoding } from '../serve.mjs';

const SERVE = fileURLToPath(new URL('../serve.mjs', import.meta.url));
let base;
let root;
let server;
let port;
const quiet = { error() {} };

before(async () => {
  base = await mkdtemp(join(tmpdir(), 'minae-serve-'));
  root = join(base, 'site');
  await mkdir(join(root, 'en'), { recursive: true });
  await mkdir(join(root, 'prestations'), { recursive: true });
  await mkdir(join(root, 'dossier é'), { recursive: true });
  await mkdir(join(root, 'assets'), { recursive: true });
  await mkdir(join(root, 'empty-dir'), { recursive: true });
  await mkdir(join(base, 'site-secret'), { recursive: true });
  await writeFile(join(root, 'index.html'), '<!doctype html><title>home</title>');
  await writeFile(join(root, '404.html'), '<!doctype html><title>Page introuvable</title>');
  await writeFile(join(root, 'en', 'index.html'), '<!doctype html><title>en</title>');
  await writeFile(join(root, 'en', '404.html'), '<!doctype html><title>Page not found</title>');
  await writeFile(join(root, 'prestations', 'index.html'), '<!doctype html><title>prestations</title>');
  await writeFile(join(root, 'dossier é', 'index.html'), 'accent');
  for (const ext of ['css', 'js', 'mjs', 'json', 'webmanifest', 'xml', 'txt', 'svg', 'png', 'jpg', 'jpeg', 'webp', 'avif', 'gif', 'ico', 'woff', 'woff2', 'unknownext'])
    await writeFile(join(root, 'assets', `file.${ext}`), 'x');
  await writeFile(join(root, 'assets', 'UPPER.WOFF2'), 'x');
  await writeFile(join(root, '_headers'), '/*\n  X-Test-Header: yes\n  Strict-Transport-Security: max-age=31536000\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n');
  await writeFile(join(base, 'secret.txt'), 'TOP SECRET');
  await writeFile(join(base, 'site-secret', 'file.txt'), 'TOP SECRET');

  server = createStaticServer({ root, log: quiet });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  port = server.address().port;
});

after(async () => {
  await new Promise((r) => server.close(r));
  await rm(base, { recursive: true, force: true });
});

function request(method, path, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path, headers, agent: false }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    req.end();
  });
}

function raw(requestLine) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, '127.0.0.1', () => socket.write(`${requestLine}\r\nHost: localhost\r\nConnection: close\r\n\r\n`));
    let data = '';
    socket.on('data', (c) => (data += c));
    socket.on('end', () => {
      const [head, ...rest] = data.split('\r\n\r\n');
      const [statusLine, ...lines] = head.split('\r\n');
      const headers = Object.fromEntries(lines.map((l) => [l.slice(0, l.indexOf(':')).toLowerCase(), l.slice(l.indexOf(':') + 1).trim()]));
      resolve({ status: Number(statusLine.split(' ')[1]), headers, body: rest.join('\r\n\r\n') });
    });
    socket.on('error', reject);
  });
}

describe('valid requests', () => {
  test('serves index files with HTML type', async () => {
    const r = await request('GET', '/');
    assert.equal(r.status, 200);
    assert.equal(r.headers['content-type'], 'text/html; charset=utf-8');
    assert.match(r.body, /home/);
  });

  test('serves percent-encoded UTF-8 paths', async () => {
    const r = await request('GET', '/dossier%20%C3%A9/');
    assert.equal(r.status, 200);
    assert.equal(r.body, 'accent');
  });

  test('directory without trailing slash: 301 that keeps the query string', async () => {
    const r = await request('GET', '/prestations?service=head-spa&x=1');
    assert.equal(r.status, 301);
    assert.equal(r.headers.location, '/prestations/?service=head-spa&x=1');
  });

  test('a redirect can never point to another host', async () => {
    for (const path of ['/.//prestations', '/a/..//prestations', '/./..//prestations']) {
      const r = await raw(`GET ${path} HTTP/1.1`);
      if (r.status === 301) assert.ok(!r.headers.location.startsWith('//'), `${path} → ${r.headers.location}`);
    }
    assert.equal((await raw('GET //evil.example/prestations HTTP/1.1')).status, 400);
  });

  test('HEAD returns headers and Content-Length without a body', async () => {
    const get = await request('GET', '/');
    const head = await request('HEAD', '/');
    assert.equal(head.status, 200);
    assert.equal(head.body, '');
    assert.equal(head.headers['content-length'], String(Buffer.byteLength(get.body)));
    assert.equal(head.headers['content-type'], get.headers['content-type']);
  });

  test('unknown paths: 404 page, localised under /en/, also for HEAD', async () => {
    const fr = await request('GET', '/nexiste-pas/');
    assert.equal(fr.status, 404);
    assert.match(fr.body, /Page introuvable/);
    const en = await request('GET', '/en/missing/');
    assert.equal(en.status, 404);
    assert.match(en.body, /Page not found/);
    const head = await request('HEAD', '/missing');
    assert.equal(head.status, 404);
    assert.equal(head.body, '');
  });

  test('a directory without index.html is a 404, not a listing', async () => {
    assert.equal((await request('GET', '/empty-dir/')).status, 404);
  });
});

describe('content types and headers (BUG-008)', () => {
  const expected = {
    css: 'text/css; charset=utf-8',
    js: 'text/javascript; charset=utf-8',
    mjs: 'text/javascript; charset=utf-8',
    json: 'application/json; charset=utf-8',
    webmanifest: 'application/manifest+json; charset=utf-8',
    xml: 'application/xml; charset=utf-8',
    txt: 'text/plain; charset=utf-8',
    svg: 'image/svg+xml',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    avif: 'image/avif',
    gif: 'image/gif',
    ico: 'image/x-icon',
    woff: 'font/woff',
    woff2: 'font/woff2',
    unknownext: 'application/octet-stream'
  };
  for (const [ext, type] of Object.entries(expected))
    test(`.${ext} → ${type}, nosniff`, async () => {
      const r = await request('GET', `/assets/file.${ext}`);
      assert.equal(r.status, 200);
      assert.equal(r.headers['content-type'], type);
      assert.equal(r.headers['x-content-type-options'], 'nosniff');
    });

  test('extension matching is case-insensitive', async () => {
    assert.equal((await request('GET', '/assets/UPPER.WOFF2')).headers['content-type'], 'font/woff2');
  });

  test('every error response carries nosniff', async () => {
    for (const r of [await request('GET', '/missing'), await raw('GET /%E0%A4%A HTTP/1.1'), await request('POST', '/')])
      assert.equal(r.headers['x-content-type-options'], 'nosniff');
  });

  test('deployment headers from _headers are applied, HSTS is dropped locally, cache is no-cache', async () => {
    const r = await request('GET', '/assets/file.css');
    assert.equal(r.headers['x-test-header'], 'yes');
    assert.equal(r.headers['strict-transport-security'], undefined);
    assert.equal(r.headers['cache-control'], 'no-cache');
  });

  test('the MIME table covers every asset type the build emits', () => {
    for (const ext of ['.html', '.css', '.js', '.json', '.xml', '.txt', '.svg', '.webp', '.woff2']) assert.ok(MIME[ext], ext);
  });
});

describe('compression (like a static host)', () => {
  const get = (path, encoding) => request('GET', path, encoding ? { 'Accept-Encoding': encoding } : {});
  const rawBody = (path, encoding) =>
    new Promise((resolvePromise, reject) => {
      const req = http.request({ host: '127.0.0.1', port, path, headers: { 'Accept-Encoding': encoding }, agent: false }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolvePromise({ headers: res.headers, body: Buffer.concat(chunks) }));
      });
      req.on('error', reject);
      req.end();
    });

  test('text is served with Brotli or gzip when accepted, identical once decoded', async () => {
    const plain = (await get('/')).body;
    const br = await rawBody('/', 'gzip, deflate, br');
    assert.equal(br.headers['content-encoding'], 'br');
    assert.equal(br.headers.vary, 'Accept-Encoding');
    assert.equal(Number(br.headers['content-length']), br.body.length);
    assert.equal(brotliDecompressSync(br.body).toString('utf8'), plain);
    const gz = await rawBody('/', 'gzip');
    assert.equal(gz.headers['content-encoding'], 'gzip');
    assert.equal(gunzipSync(gz.body).toString('utf8'), plain);
  });

  test('no encoding without Accept-Encoding, with q=0, or for binary formats', async () => {
    assert.equal((await get('/')).headers['content-encoding'], undefined);
    assert.equal((await get('/', 'br;q=0, gzip;q=0')).headers['content-encoding'], undefined);
    assert.equal((await get('/', 'br;q=0, gzip')).headers['content-encoding'], 'gzip');
    assert.equal((await get('/assets/file.woff2', 'br')).headers['content-encoding'], undefined);
    assert.equal((await get('/assets/file.webp', 'gzip')).headers['content-encoding'], undefined);
  });

  test('negotiateEncoding parses q-values and wildcards', () => {
    assert.equal(negotiateEncoding('gzip, deflate, br'), 'br');
    assert.equal(negotiateEncoding('gzip'), 'gzip');
    assert.equal(negotiateEncoding('*'), 'br');
    assert.equal(negotiateEncoding('identity'), null);
    assert.equal(negotiateEncoding(''), null);
    assert.equal(negotiateEncoding('br;q=0,*;q=0'), null);
  });
});

describe('malformed and hostile requests (BUG-002)', () => {
  const cases = [
    ['GET /%E0%A4%A HTTP/1.1', 400, 'truncated percent-encoding'],
    ['GET /%C0%AF HTTP/1.1', 400, 'overlong UTF-8'],
    ['GET /%FF HTTP/1.1', 400, 'invalid UTF-8 byte'],
    ['GET /% HTTP/1.1', 400, 'lone percent'],
    ['GET /%zz HTTP/1.1', 400, 'non-hex escape'],
    ['GET /a%00b HTTP/1.1', 400, 'encoded NUL'],
    ['GET /a\\b HTTP/1.1', 400, 'backslash'],
    ['GET /%5c..%5csecret.txt HTTP/1.1', 400, 'encoded backslash traversal'],
    ['GET http://evil.example/ HTTP/1.1', 400, 'absolute-form target'],
    ['GET * HTTP/1.1', 400, 'asterisk-form target'],
    ['GET /..%2f..%2fsecret.txt HTTP/1.1', 403, 'encoded slash traversal'],
    ['GET /..%2fsite-secret%2ffile.txt HTTP/1.1', 403, 'sibling-prefix traversal']
  ];
  for (const [line, status, label] of cases)
    test(`${label}: ${status}`, async () => {
      const r = await raw(line);
      assert.equal(r.status, status, line);
      assert.doesNotMatch(r.body, /TOP SECRET/);
    });

  test('dot segments are resolved inside the root (never outside)', async () => {
    for (const line of ['GET /../secret.txt HTTP/1.1', 'GET /%2e%2e/secret.txt HTTP/1.1', 'GET /assets/../../secret.txt HTTP/1.1', 'GET /../site-secret/file.txt HTTP/1.1']) {
      const r = await raw(line);
      assert.ok([403, 404].includes(r.status), `${line} → ${r.status}`);
      assert.doesNotMatch(r.body, /TOP SECRET/);
    }
  });

  test('methods other than GET/HEAD: 405 with Allow', async () => {
    for (const method of ['POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']) {
      const r = await request(method, '/');
      assert.equal(r.status, 405, method);
      assert.equal(r.headers.allow, 'GET, HEAD');
    }
  });

  test('the server keeps serving after a burst of bad requests', async () => {
    await Promise.all(['/%E0%A4%A', '/%', '/a%00', '/%C0%AF', '/..%2f..%2fsecret.txt'].flatMap((p) => [raw(`GET ${p} HTTP/1.1`), raw(`HEAD ${p} HTTP/1.1`)]));
    assert.equal((await request('GET', '/')).status, 200);
  });

  test('a directory link (junction) pointing outside the root is refused', async (t) => {
    try {
      await symlink(join(base, 'site-secret'), join(root, 'linked'), 'junction');
    } catch (err) {
      return t.skip(`cannot create links here (${err.code})`);
    }
    const r = await request('GET', '/linked/file.txt');
    assert.equal(r.status, 403);
    assert.doesNotMatch(r.body, /TOP SECRET/);
  });

  test('a file symbolic link pointing outside the root is refused', async (t) => {
    try {
      await symlink(join(base, 'secret.txt'), join(root, 'link.txt'), 'file');
    } catch (err) {
      return t.skip(`symbolic links need extra rights on this system (${err.code})`);
    }
    const r = await request('GET', '/link.txt');
    assert.equal(r.status, 403);
    assert.doesNotMatch(r.body, /TOP SECRET/);
  });
});

describe('helpers', () => {
  test('isInside rejects prefix tricks and parents', () => {
    const r = resolve('/srv/dist');
    assert.ok(isInside(r, r));
    assert.ok(isInside(r, resolve('/srv/dist/a/b')));
    assert.ok(!isInside(r, resolve('/srv/dist-secret/a')));
    assert.ok(!isInside(r, resolve('/srv')));
    assert.ok(!isInside(r, resolve('/etc/passwd')));
  });

  test('parsePort accepts 1–65535 only', () => {
    assert.equal(parsePort('4321'), 4321);
    assert.equal(parsePort(' 8080 '), 8080);
    assert.equal(parsePort('65535'), 65535);
    for (const bad of ['', 'abc', '0', '-1', '65536', '80.5', '1e3', '0x50', '4321abc', undefined, null]) assert.equal(parsePort(bad), null, String(bad));
    assert.equal(parsePort('0', { allowZero: true }), 0);
  });

  test('parseHeadersFile reads path blocks and header lines', () => {
    const rules = parseHeadersFile('# comment\n/*\n  A: 1\n  B: x: y\n\n/assets/*\n  C: 3\n');
    assert.deepEqual(rules, [
      { pattern: '/*', headers: { A: '1', B: 'x: y' } },
      { pattern: '/assets/*', headers: { C: '3' } }
    ]);
  });
});

describe('command line (BUG-005)', () => {
  const run = (env, { until, timeout = 8000 } = {}) =>
    new Promise((resolvePromise) => {
      const child = spawn(process.execPath, [SERVE], { env: { ...process.env, SERVE_ROOT: root, HOST: '', ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '';
      let err = '';
      const finish = (code) => {
        clearTimeout(timer);
        resolvePromise({ code, out, err, child });
      };
      child.stdout.on('data', (d) => {
        out += d;
        if (until && until.test(out)) finish('running');
      });
      child.stderr.on('data', (d) => (err += d));
      child.on('exit', (code) => finish(code));
      const timer = setTimeout(() => {
        child.kill();
        finish('timeout');
      }, timeout);
    });

  const freePort = () =>
    new Promise((r) => {
      const s = net.createServer().listen(0, '127.0.0.1', () => {
        const p = s.address().port;
        s.close(() => r(p));
      });
    });

  test('invalid PORT values exit with code 2 and a clear message', async () => {
    for (const value of ['abc', '0', '70000', '-5', '12.5']) {
      const r = await run({ PORT: value });
      assert.equal(r.code, 2, value);
      assert.match(r.err, /Invalid PORT/);
    }
  });

  test('a port already in use: exit 1 with PowerShell, Command Prompt and Bash instructions', async () => {
    const blocker = net.createServer();
    await new Promise((r) => blocker.listen(0, '127.0.0.1', r));
    const busy = blocker.address().port;
    try {
      const r = await run({ PORT: String(busy), HOST: '127.0.0.1' });
      assert.equal(r.code, 1);
      assert.match(r.err, new RegExp(`Port ${busy} is already in use`));
      assert.ok(r.err.includes(`$env:PORT=${busy + 1}; npm run serve`), 'PowerShell syntax');
      assert.ok(r.err.includes(`set PORT=${busy + 1}&& npm run serve`), 'cmd syntax');
      assert.ok(r.err.includes(`PORT=${busy + 1} npm run serve`), 'bash syntax');
      assert.doesNotMatch(r.err, /\n\s+at /, 'no stack trace');
    } finally {
      blocker.close();
    }
  });

  test('missing build output: exit 1 with a hint to build', async () => {
    const r = await run({ SERVE_ROOT: join(base, 'does-not-exist'), PORT: '4399' });
    assert.equal(r.code, 1);
    assert.match(r.err, /npm run build/);
  });

  test('listens on 127.0.0.1 by default and serves the site', async () => {
    const p = await freePort();
    const r = await run({ PORT: String(p) }, { until: /dev server: http:\/\/127\.0\.0\.1:/ });
    try {
      assert.equal(r.code, 'running', r.err);
      const res = await fetch(`http://127.0.0.1:${p}/`);
      assert.equal(res.status, 200);
    } finally {
      r.child.kill();
    }
  });

  test('graceful shutdown on SIGTERM (POSIX only)', async (t) => {
    if (process.platform === 'win32') return t.skip('Windows has no catchable SIGTERM; Ctrl+C is handled by the console');
    const p = await freePort();
    const r = await run({ PORT: String(p) }, { until: /dev server/ });
    assert.equal(r.code, 'running');
    const exited = new Promise((res) => r.child.on('exit', (code) => res(code)));
    r.child.kill('SIGTERM');
    assert.equal(await exited, 0);
  });
});
