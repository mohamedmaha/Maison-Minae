// Build environment validation: invalid values must stop the build, never produce a broken site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseEnv } from '../src/content/env.js';

test('defaults: private, no canonical origin, no endpoint, dist/', () => {
  assert.deepEqual(parseEnv({}), { siteUrl: '', indexable: false, bookingEndpoint: null, outDir: 'dist' });
});

test('SITE_URL is reduced to its origin and must be an origin', () => {
  assert.equal(parseEnv({ SITE_URL: 'https://www.example.com' }).siteUrl, 'https://www.example.com');
  assert.equal(parseEnv({ SITE_URL: 'https://www.example.com/' }).siteUrl, 'https://www.example.com');
  for (const bad of ['www.example.com', 'ftp://example.com', 'https://user:pw@example.com', 'https://example.com/fr/', 'https://example.com/?a=1', 'https://example.com/#x', 'javascript:alert(1)'])
    assert.throws(() => parseEnv({ SITE_URL: bad }), /Invalid SITE_URL/, bad);
});

test('INDEXABLE only accepts true/false and requires SITE_URL', () => {
  assert.equal(parseEnv({ INDEXABLE: 'false' }).indexable, false);
  assert.equal(parseEnv({ INDEXABLE: 'TRUE', SITE_URL: 'https://www.example.com' }).indexable, true);
  assert.throws(() => parseEnv({ INDEXABLE: 'true' }), /requires SITE_URL/);
  assert.throws(() => parseEnv({ INDEXABLE: 'yes' }), /Invalid INDEXABLE/);
  assert.throws(() => parseEnv({ INDEXABLE: '1' }), /Invalid INDEXABLE/);
});

test('BOOKING_ENDPOINT must be https without credentials', () => {
  assert.equal(parseEnv({ BOOKING_ENDPOINT: 'https://api.example.com/requests' }).bookingEndpoint, 'https://api.example.com/requests');
  for (const bad of ['http://api.example.com/requests', 'https://key:secret@api.example.com/', 'not a url', 'data:text/plain,x'])
    assert.throws(() => parseEnv({ BOOKING_ENDPOINT: bad }), /Invalid BOOKING_ENDPOINT/, bad);
});

test('OUT_DIR must stay inside the project', () => {
  assert.equal(parseEnv({ OUT_DIR: '.tmp/build-a' }).outDir, '.tmp/build-a');
  for (const bad of ['../outside', '/tmp/x', 'C:/x', 'c:\\x', '\\\\server\\share', 'a/../../b'])
    assert.throws(() => parseEnv({ OUT_DIR: bad }), /Invalid OUT_DIR/, bad);
});

test('error messages never echo endpoint credentials', () => {
  try {
    parseEnv({ BOOKING_ENDPOINT: 'https://key:s3cr3t@api.example.com/' });
    assert.fail('should throw');
  } catch (err) {
    assert.doesNotMatch(err.message, /s3cr3t/);
  }
});
