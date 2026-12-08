// Build-time environment, validated once. Invalid values stop the build with a clear
// message instead of producing broken canonical URLs or an unsafe booking endpoint.
//   SITE_URL          https://www.example.ma (origin only; no path, query or credentials)
//   INDEXABLE         "true" to allow search engines (anything else = noindex)
//   BOOKING_ENDPOINT  https URL of an optional form backend (disabled when unset)
//   OUT_DIR           output folder (default: dist) — used by tests for isolated builds

function fail(name, message) {
  throw new Error(`Invalid ${name}: ${message}`);
}

export function parseEnv(source = process.env) {
  const out = { siteUrl: '', indexable: false, bookingEndpoint: null, outDir: 'dist' };

  const siteUrl = (source.SITE_URL || '').trim();
  if (siteUrl) {
    let u;
    try {
      u = new URL(siteUrl);
    } catch {
      fail('SITE_URL', `"${siteUrl}" is not a URL (expected e.g. https://www.example.ma)`);
    }
    if (!/^https?:$/.test(u.protocol)) fail('SITE_URL', 'must start with https:// (or http:// for local tests)');
    if (u.username || u.password) fail('SITE_URL', 'must not contain credentials');
    if (u.search || u.hash || (u.pathname && u.pathname !== '/')) fail('SITE_URL', 'must be an origin only, without path, query or fragment');
    out.siteUrl = u.origin;
  }

  const indexable = (source.INDEXABLE || '').trim().toLowerCase();
  if (indexable && !['true', 'false'].includes(indexable)) fail('INDEXABLE', 'use "true" or "false"');
  out.indexable = indexable === 'true';
  if (out.indexable && !out.siteUrl) fail('INDEXABLE', 'indexing requires SITE_URL (canonical URLs and sitemap)');

  const endpoint = (source.BOOKING_ENDPOINT || '').trim();
  if (endpoint) {
    let u;
    try {
      u = new URL(endpoint);
    } catch {
      fail('BOOKING_ENDPOINT', 'is not a URL');
    }
    if (u.protocol !== 'https:') fail('BOOKING_ENDPOINT', 'must use https:// (personal data is sent to it)');
    if (u.username || u.password) fail('BOOKING_ENDPOINT', 'must not contain credentials; configure them on the provider side');
    out.bookingEndpoint = u.href;
  }

  const outDir = (source.OUT_DIR || '').trim();
  if (outDir) {
    if (/\.\.|^[\\/]|^[a-z]:/i.test(outDir)) fail('OUT_DIR', 'must be a relative folder inside the project');
    out.outDir = outDir;
  }
  return out;
}

export const env = parseEnv();
