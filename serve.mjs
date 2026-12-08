// Zero-dependency static server for dist/, behaving like a static host:
//   /prestations   → 301 /prestations/   (query string kept)
//   /prestations/  → /prestations/index.html
//   unknown path   → 404 with 404.html (en/404.html under /en/)
// Hardened for local use: malformed URLs get 400, paths cannot leave the root (symbolic
// links included), only GET/HEAD are served, and it listens on 127.0.0.1 unless HOST says
// otherwise. Response headers from dist/_headers (the deployment headers) are applied, so
// the Content-Security-Policy is exercised locally too.
//
//   npm run serve                     http://127.0.0.1:4321/
//   PORT=4322 npm run serve           another port (see the error message for Windows syntax)
//   HOST=0.0.0.0 npm run serve        expose on the local network (only if you need it)
import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brotliCompressSync, gzipSync, constants as zlibConstants } from 'node:zlib';

// Text types are compressed like on a static host (Netlify, Cloudflare Pages and Vercel all
// serve Brotli/gzip), so local measurements match production. Images and fonts are already
// compressed formats.
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.mjs', '.json', '.webmanifest', '.xml', '.txt', '.svg']);

/** Pick br or gzip from an Accept-Encoding header (q-values honoured), or null. */
export function negotiateEncoding(header = '') {
  const accepted = new Map();
  for (const part of String(header).toLowerCase().split(',')) {
    const [name, ...params] = part.trim().split(';').map((s) => s.trim());
    if (!name) continue;
    const q = params.find((p) => p.startsWith('q='));
    accepted.set(name, q ? Number(q.slice(2)) : 1);
  }
  for (const encoding of ['br', 'gzip']) if ((accepted.get(encoding) ?? accepted.get('*') ?? 0) > 0) return encoding;
  return null;
}

export const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

/** Parse a Netlify/Cloudflare-style _headers file into [{ pattern, headers }]. */
export function parseHeadersFile(text) {
  const rules = [];
  let current = null;
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    if (!/^\s/.test(raw)) {
      current = { pattern: raw.trim(), headers: {} };
      rules.push(current);
    } else if (current) {
      const i = raw.indexOf(':');
      if (i > 0) current.headers[raw.slice(0, i).trim()] = raw.slice(i + 1).trim();
    }
  }
  return rules;
}

const patternToRegExp = (pattern) => new RegExp('^' + pattern.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');

/** True when `target` is `root` or inside it (no prefix tricks: "dist-x" is not inside "dist"). */
export function isInside(root, target) {
  const rel = relative(root, target);
  return rel === '' || (!isAbsolute(rel) && rel.split(sep)[0] !== '..');
}

export function createStaticServer({ root = 'dist', log = console } = {}) {
  const rootPath = resolve(root);
  let rootReal = null;
  const headersFile = join(rootPath, '_headers');
  const rules = existsSync(headersFile) ? parseHeadersFile(readFileSync(headersFile, 'utf8')).map((r) => ({ ...r, re: patternToRegExp(r.pattern) })) : [];

  const headersFor = (pathname) => {
    const out = { 'X-Content-Type-Options': 'nosniff' };
    for (const rule of rules) if (rule.re.test(pathname)) Object.assign(out, rule.headers);
    delete out['Strict-Transport-Security']; // meaningless over local http
    out['Cache-Control'] = 'no-cache'; // development: always revalidate
    return out;
  };

  const sendText = (res, status, text, extra = {}) => {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', ...extra });
    res.end(text);
  };

  async function fileFor(pathname) {
    const target = resolve(rootPath, '.' + pathname);
    if (!isInside(rootPath, target)) return { forbidden: true };
    let info;
    try {
      info = await stat(target);
    } catch {
      return { missing: true };
    }
    const file = info.isDirectory() ? join(target, 'index.html') : target;
    let real;
    try {
      real = await realpath(file);
    } catch {
      return { missing: true, directory: info.isDirectory() };
    }
    rootReal ??= await realpath(rootPath);
    if (!isInside(rootReal, real)) return { forbidden: true }; // symbolic link pointing outside
    return { file: real, directory: info.isDirectory() };
  }

  async function notFound(req, res, pathname) {
    const localized = pathname.startsWith('/en/') ? join(rootPath, 'en', '404.html') : null;
    const page = [localized, join(rootPath, '404.html')].find((p) => p && existsSync(p));
    const body = page ? await readFile(page) : Buffer.from('Not found');
    res.writeHead(404, { ...headersFor(pathname), 'Content-Type': page ? MIME['.html'] : 'text/plain; charset=utf-8', 'Content-Length': body.length });
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  async function handle(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return sendText(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    // Origin-form only: "*", absolute URLs and scheme-relative "//host/…" targets are refused.
    // Backslashes are checked on the raw target: the URL parser would silently turn them into "/".
    if (!req.url || !req.url.startsWith('/') || req.url.startsWith('//') || req.url.includes('\\')) return sendText(res, 400, 'Bad Request');

    let url;
    let pathname;
    try {
      url = new URL(req.url, 'http://localhost');
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return sendText(res, 400, 'Bad Request'); // malformed percent-encoding or invalid UTF-8
    }
    if (pathname.includes('\0') || pathname.includes('\\')) return sendText(res, 400, 'Bad Request');

    const found = await fileFor(pathname);
    if (found.forbidden) return sendText(res, 403, 'Forbidden');

    // /dir → /dir/ (like static hosts), keeping the query string. Leading slashes are
    // collapsed: "/.//en" normalises to "//en", and "Location: //en/" would send the
    // browser to another host (open redirect).
    if (found.directory && !pathname.endsWith('/')) {
      const location = '/' + url.pathname.replace(/^\/+/, '') + '/' + url.search;
      res.writeHead(301, { Location: location, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      return res.end();
    }
    if (!found.file) return notFound(req, res, pathname);

    const ext = extname(found.file).toLowerCase();
    const headers = { ...headersFor(pathname), 'Content-Type': MIME[ext] || 'application/octet-stream' };
    let body = await readFile(found.file);
    if (COMPRESSIBLE.has(ext)) {
      headers.Vary = 'Accept-Encoding';
      const encoding = negotiateEncoding(req.headers['accept-encoding']);
      if (encoding) {
        body = await compressed(found.file, body, encoding);
        headers['Content-Encoding'] = encoding;
      }
    }
    headers['Content-Length'] = body.length;
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  // Compressed copies, cached per file, modification time and encoding.
  const cache = new Map();
  async function compressed(file, raw, encoding) {
    const { mtimeMs } = await stat(file);
    const key = `${encoding}:${file}`;
    const hit = cache.get(key);
    if (hit && hit.mtimeMs === mtimeMs) return hit.body;
    const body =
      encoding === 'br'
        ? brotliCompressSync(raw, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 9, [zlibConstants.BROTLI_PARAM_SIZE_HINT]: raw.length } })
        : gzipSync(raw, { level: 9 });
    cache.set(key, { mtimeMs, body });
    return body;
  }

  return createServer((req, res) => {
    handle(req, res).catch((err) => {
      // Log the failure without internal paths or request data beyond method and status.
      log.error(`[serve] ${req.method} → 500 (${err.code || err.name})`);
      if (!res.headersSent) sendText(res, 500, 'Internal Server Error');
      else res.destroy();
    });
  });
}

/** Validate PORT: an integer 1–65535 (0 = any free port, used by tests). */
export function parsePort(value, { allowZero = false } = {}) {
  const text = String(value ?? '').trim();
  if (!/^\d{1,5}$/.test(text)) return null;
  const n = Number(text);
  return (allowZero ? n >= 0 : n >= 1) && n <= 65535 ? n : null;
}

function startFromCli() {
  const rawPort = process.env.PORT ?? '4321';
  const port = parsePort(rawPort);
  if (port === null) {
    console.error(`Invalid PORT "${rawPort}". Use a whole number between 1 and 65535, for example 4322.`);
    process.exit(2);
  }
  const host = (process.env.HOST || '127.0.0.1').trim();
  const root = process.env.SERVE_ROOT || process.env.OUT_DIR || 'dist';
  if (!existsSync(join(root, 'index.html'))) {
    console.error(`Nothing to serve: ${root}/index.html not found. Run "npm run build" first.`);
    process.exit(1);
  }

  const server = createStaticServer({ root });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        [
          `Port ${port} is already in use on ${host}. Another program (often another "npm run serve") is using it.`,
          'Stop that program, or start this server on another port:',
          `  PowerShell:       $env:PORT=${port + 1}; npm run serve`,
          `  Command Prompt:   set PORT=${port + 1}&& npm run serve`,
          `  Bash / Git Bash:  PORT=${port + 1} npm run serve`,
          `Find the program using it:  netstat -ano | findstr :${port}   (Windows)   or   lsof -i :${port}   (macOS/Linux)`,
          'The test scripts start their own server, or use BASE_URL to target this one.'
        ].join('\n')
      );
    } else if (err.code === 'EACCES') {
      console.error(`Permission denied to listen on ${host}:${port}. Use a port above 1024, e.g. PORT=4322.`);
    } else if (err.code === 'EADDRNOTAVAIL' || err.code === 'ENOTFOUND') {
      console.error(`Cannot listen on HOST "${host}". Use 127.0.0.1 (default) or 0.0.0.0.`);
    } else {
      console.error(`Server failed to start: ${err.code || err.message}`);
    }
    process.exit(1);
  });

  server.listen(port, host, () => {
    const shown = host === '0.0.0.0' || host === '::' ? 'localhost' : host;
    console.log(`Maison Minaé dev server: http://${shown}:${port}/  (serving ${root}/, Ctrl+C to stop)`);
    if (host === '0.0.0.0' || host === '::') console.log('Warning: HOST exposes this server to your local network.');
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) startFromCli();
