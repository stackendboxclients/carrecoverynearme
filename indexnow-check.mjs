import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { INDEXNOW_ENDPOINT, canonicalOrigin, notifyIndexNow, parseArgs, redact, selfCanonical, sha256, validateManifest } from './indexnow-notify.mjs';

const business = { domain: 'https://www.dubaicarrecoverynearme.com' };
const origin = business.domain;
const key = randomBytes(16).toString('hex');
const pageUrl = `${origin}/services/car-towing/`;
const html = (url = pageUrl, text = 'Vehicle pickup details') => Buffer.from(`<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="canonical" href="${url}"></head><body><h1>${text}</h1></body></html>`, 'utf8');
const manifestFor = (bytes = html(), url = pageUrl) => ({ changes: [{ url, sha256: sha256(bytes), reason: 'Clarified the vehicle pickup requirements.' }] });

async function sandbox(t) {
  const directory = await mkdtemp(join(tmpdir(), 'indexnow-check-'));
  t.after(async () => {
    const target = resolve(directory);
    assert.ok(target.startsWith(resolve(join(tmpdir(), 'indexnow-check-'))), 'Cleanup must stay inside the named test directory.');
    await rm(target, { recursive: true, force: true });
  });
  return { statePath: join(directory, 'state.json'), receiptPath: join(directory, 'receipt.json') };
}

function mockFetch({ status = 200, ownership = key, ownershipStatus = 200, pages = new Map([[pageUrl, { bytes: html(), status: 200 }]]) } = {}) {
  const calls = [];
  async function fetchImpl(url, options) {
    calls.push({ url, options });
    assert.equal(options.redirect, 'manual');
    assert.ok(options.signal instanceof AbortSignal);
    if (options.method === 'POST') {
      assert.equal(url, INDEXNOW_ENDPOINT);
      const body = JSON.parse(options.body);
      assert.equal(body.host, new URL(origin).host);
      assert.ok(body.key === key, 'POST must use the configured ownership key.');
      assert.ok(body.keyLocation === `${origin}/${key}.txt`, 'POST must use the deployed ownership location.');
      assert.equal(options.headers['Content-Type'], 'application/json; charset=utf-8');
      return new Response('', { status });
    }
    if (url === `${origin}/${key}.txt`) return new Response(ownership, { status: ownershipStatus, headers: { 'Content-Type': 'text/plain' } });
    const page = pages.get(url);
    if (!page) throw new Error('Unexpected mock page request.');
    return new Response(page.bytes, { status: page.status, headers: { 'Content-Type': page.contentType || 'text/html; charset=utf-8' } });
  }
  return { fetchImpl, calls, posts: () => calls.filter(call => call.options.method === 'POST') };
}

test('Manifest and CLI validation restrict notifications to exact canonical public URLs', () => {
  assert.equal(canonicalOrigin(business), origin);
  assert.throws(() => canonicalOrigin({ domain: 'http://www.example.com' }));
  assert.throws(() => canonicalOrigin({ domain: `${origin}/services/` }));
  for (const url of ['https://outside.example/', 'https://dubaicarrecoverynearme.com/', 'http://www.dubaicarrecoverynearme.com/', `${pageUrl}?source=test`, `${pageUrl}#pickup`, 'https://name:password@www.dubaicarrecoverynearme.com/', `${origin}/other/../services/car-towing/`]) {
    assert.throws(() => validateManifest(manifestFor(html(), url), origin));
  }
  assert.throws(() => validateManifest({ changes: [manifestFor().changes[0], manifestFor().changes[0]] }, origin), /duplicate/);
  assert.throws(() => validateManifest({ changes: [{ ...manifestFor().changes[0], reason: ' ' }] }, origin), /reason/);
  assert.throws(() => validateManifest({ changes: [{ ...manifestFor().changes[0], sha256: 'abc' }] }, origin), /SHA-256/);
  assert.throws(() => validateManifest({ changes: Array(10001).fill(manifestFor().changes[0]) }, origin), /10000/);
  assert.throws(() => parseArgs(['--manifest', 'changes.json']), /explicit/);
  assert.throws(() => parseArgs(['--manifest', 'changes.json', '--submit']), /state/);
  assert.throws(() => parseArgs(['--manifest', 'changes.json', '--submit', '--dry-run']), /exactly one/);
  assert.throws(() => parseArgs(['--manifest', 'changes.json', '--dry-run', '--unknown']), /Unknown/);
  assert.throws(() => parseArgs(['--manifest', 'changes.json', '--dry-run', '--receipt', 'changes.json']), /different/);
  assert.equal(parseArgs(['--manifest', 'changes.json', '--dry-run']).mode, 'dry-run');
});

test('Canonical check requires exactly one real head canonical', () => {
  assert.ok(selfCanonical(html().toString(), pageUrl));
  assert.ok(selfCanonical(`<head><LINK href='${pageUrl}' REL='canonical'></head>`, pageUrl));
  assert.ok(selfCanonical('<head><link href="/services/car-towing/" rel="alternate canonical"></head>', pageUrl));
  assert.equal(selfCanonical(`<head><!-- <link rel="canonical" href="${pageUrl}"> --></head>`, pageUrl), false);
  assert.equal(selfCanonical(`<head><script>const markup='<link rel="canonical" href="${pageUrl}">';</script></head>`, pageUrl), false);
  assert.equal(selfCanonical(`<head><link rel="canonical" href="${pageUrl}"><link rel="canonical" href="${pageUrl}"></head>`, pageUrl), false);
  assert.equal(selfCanonical(`<head><link rel="canonical" href="${origin}/"></head>`, pageUrl), false);
});

test('Dry-run preflights real bytes without a POST or ledger write', async t => {
  const paths = await sandbox(t);
  const mock = mockFetch();
  const result = await notifyIndexNow({ business, manifest: manifestFor(), key, mode: 'dry-run', ...paths, fetchImpl: mock.fetchImpl });
  assert.equal(result.result, 'dry_run_validated');
  assert.equal(result.preflightCount, 1);
  assert.equal(result.submittedCount, 0);
  assert.equal(mock.posts().length, 0);
  await assert.rejects(readFile(paths.statePath), { code: 'ENOENT' });
});

for (const status of [200, 202]) {
  test(`HTTP ${status} is recorded with accurate status and same-hash replay is skipped`, async t => {
    const paths = await sandbox(t);
    const mock = mockFetch({ status });
    const first = await notifyIndexNow({ business, manifest: manifestFor(), key, mode: 'submit', ...paths, fetchImpl: mock.fetchImpl });
    assert.equal(first.result, status === 200 ? 'received' : 'validation_pending');
    assert.equal(first.notificationStatus, first.result);
    assert.equal(first.indexingProved, false);
    assert.equal(first.submittedCount, 1);
    assert.equal(mock.posts().length, 1);
    const ledger = JSON.parse(await readFile(paths.statePath, 'utf8'));
    assert.equal(ledger.entries[0].httpStatus, status);
    assert.equal(ledger.entries[0].sha256, manifestFor().changes[0].sha256);
    assert.equal(ledger.entries[0].notificationStatus, first.result);
    const replay = mockFetch();
    const second = await notifyIndexNow({ business, manifest: manifestFor(), key, mode: 'submit', ...paths, fetchImpl: replay.fetchImpl });
    assert.equal(second.result, 'nothing_new');
    assert.equal(second.skipped.length, 1);
    assert.equal(replay.calls.length, 0);
    const receiptText = await readFile(paths.receiptPath, 'utf8');
    assert.ok(!receiptText.includes(key), 'Receipt must redact ownership material.');
    assert.ok(!receiptText.includes('keyLocation'));
    assert.ok(!(await readFile(paths.statePath, 'utf8')).includes(key));
  });
}

test('A later meaningful hash is notified and replaces the last URL hash', async t => {
  const paths = await sandbox(t);
  const firstMock = mockFetch();
  await notifyIndexNow({ business, manifest: manifestFor(), key, mode: 'submit', ...paths, fetchImpl: firstMock.fetchImpl });
  const changed = html(pageUrl, 'Updated loading access instructions');
  const secondMock = mockFetch({ pages: new Map([[pageUrl, { bytes: changed, status: 200 }]]) });
  const next = await notifyIndexNow({ business, manifest: manifestFor(changed), key, mode: 'submit', ...paths, fetchImpl: secondMock.fetchImpl });
  assert.equal(next.submittedCount, 1);
  const ledger = JSON.parse(await readFile(paths.statePath, 'utf8'));
  assert.equal(ledger.entries.length, 1);
  assert.equal(ledger.entries[0].sha256, sha256(changed));
});

test('Wrong ownership contents or status stop all POSTs and redact the receipt', async t => {
  for (const values of [{ ownership: key + '\n' }, { ownershipStatus: 404 }]) {
    const paths = await sandbox(t);
    const mock = mockFetch(values);
    await assert.rejects(notifyIndexNow({ business, manifest: manifestFor(), key, mode: 'submit', ...paths, fetchImpl: mock.fetchImpl }), /Ownership/);
    assert.equal(mock.posts().length, 0);
    const receipt = await readFile(paths.receiptPath, 'utf8');
    assert.ok(!receipt.includes(key));
    await assert.rejects(readFile(paths.statePath), { code: 'ENOENT' });
  }
});

test('Hash mismatch in any page prevents a partial batch POST', async t => {
  const paths = await sandbox(t);
  const otherUrl = `${origin}/services/flatbed-towing/`;
  const otherHtml = html(otherUrl);
  const mock = mockFetch({ pages: new Map([[pageUrl, { bytes: html(), status: 200 }], [otherUrl, { bytes: Buffer.concat([otherHtml, Buffer.from('changed')]), status: 200 }]]) });
  const manifest = { changes: [...manifestFor().changes, manifestFor(otherHtml, otherUrl).changes[0]] };
  await assert.rejects(notifyIndexNow({ business, manifest, key, mode: 'submit', ...paths, fetchImpl: mock.fetchImpl }), /hash/);
  assert.equal(mock.posts().length, 0);
  await assert.rejects(readFile(paths.statePath), { code: 'ENOENT' });
});

test('Redirects, non-HTML and wrong canonicals fail before notification', async t => {
  for (const page of [{ bytes: html(), status: 302 }, { bytes: html(), status: 200, contentType: 'text/plain' }, { bytes: html(origin + '/'), status: 200 }]) {
    const paths = await sandbox(t);
    const mock = mockFetch({ pages: new Map([[pageUrl, page]]) });
    await assert.rejects(notifyIndexNow({ business, manifest: manifestFor(page.bytes), key, mode: 'submit', ...paths, fetchImpl: mock.fetchImpl }));
    assert.equal(mock.posts().length, 0);
  }
});

test('HTTP 429 and other bad responses get one POST and no acceptance ledger', async t => {
  for (const status of [429, 400, 403, 422, 500]) {
    const paths = await sandbox(t);
    const mock = mockFetch({ status });
    await assert.rejects(notifyIndexNow({ business, manifest: manifestFor(), key, mode: 'submit', ...paths, fetchImpl: mock.fetchImpl }), /No automatic retry/);
    assert.equal(mock.posts().length, 1);
    await assert.rejects(readFile(paths.statePath), { code: 'ENOENT' });
    const receipt = JSON.parse(await readFile(paths.receiptPath, 'utf8'));
    assert.equal(receipt.httpStatus, status);
    assert.equal(receipt.result, 'notification_failed');
    assert.equal(receipt.indexingProved, false);
  }
});

test('Network aborts hide private fetch error details and never POST', async t => {
  const paths = await sandbox(t);
  let postCount = 0;
  const fetchImpl = (url, options) => {
    if (options.method === 'POST') postCount++;
    return new Promise((resolvePromise, reject) => options.signal.addEventListener('abort', () => reject(new Error(`Private request failed: ${url}`)), { once: true }));
  };
  const failure = await notifyIndexNow({ business, manifest: manifestFor(), key, mode: 'submit', ...paths, fetchImpl, timeoutMs: 10, totalTimeoutMs: 100 }).then(() => assert.fail('Expected timeout'), error => error);
  assert.ok(!failure.message.includes(key));
  assert.equal(failure.receipt.result, 'preflight_failed');
  assert.equal(postCount, 0);
  assert.ok(!(await readFile(paths.receiptPath, 'utf8')).includes(key));
});

test('Invalid manifests and existing ledger locks make no network requests', async t => {
  const paths = await sandbox(t);
  const mock = mockFetch();
  await assert.rejects(notifyIndexNow({ business, manifest: { changes: [manifestFor().changes[0], manifestFor().changes[0]] }, key, mode: 'submit', ...paths, fetchImpl: mock.fetchImpl }), /duplicate/);
  await writeFile(paths.statePath + '.lock', '');
  await assert.rejects(notifyIndexNow({ business, manifest: manifestFor(), key, mode: 'submit', ...paths, fetchImpl: mock.fetchImpl }), /locked/);
  assert.equal(mock.calls.length, 0);
});

test('Page preflights keep network concurrency bounded at four', async t => {
  const paths = await sandbox(t);
  const changes = Array.from({ length: 9 }, (_, index) => {
    const url = `${origin}/guide-${index}/`;
    return manifestFor(html(url), url).changes[0];
  });
  let active = 0;
  let peak = 0;
  const fetchImpl = async (url, options) => {
    assert.equal(options.method, 'GET');
    if (url === `${origin}/${key}.txt`) return new Response(key);
    active++;
    peak = Math.max(peak, active);
    await new Promise(done => setTimeout(done, 5));
    active--;
    return new Response(html(url), { headers: { 'Content-Type': 'text/html' } });
  };
  const result = await notifyIndexNow({ business, manifest: { changes }, key, mode: 'dry-run', ...paths, fetchImpl });
  assert.equal(result.preflightCount, changes.length);
  assert.equal(peak, 4);
});

test('Invalid ledger origin and an invalid environment key fail before network access', async t => {
  const paths = await sandbox(t);
  const mock = mockFetch();
  await writeFile(paths.statePath, JSON.stringify({ version: 1, origin: 'https://outside.example', entries: [] }));
  await assert.rejects(notifyIndexNow({ business, manifest: manifestFor(), key, mode: 'submit', ...paths, fetchImpl: mock.fetchImpl }), /origin/);
  await assert.rejects(notifyIndexNow({ business, manifest: manifestFor(), key: 'invalid', mode: 'submit', ...paths, fetchImpl: mock.fetchImpl }), /32 hexadecimal/);
  assert.equal(mock.calls.length, 0);
});

test('Empty manifest is a safe no-op and redaction removes private fields recursively', async t => {
  const paths = await sandbox(t);
  const mock = mockFetch();
  const result = await notifyIndexNow({ business, manifest: { changes: [] }, key, mode: 'submit', ...paths, fetchImpl: mock.fetchImpl });
  assert.equal(result.result, 'no_changes');
  assert.equal(mock.calls.length, 0);
  const safe = redact({ key, keyLocation: `${origin}/${key}.txt`, nested: [{ text: `${key}.txt ${key}` }] }, key);
  assert.ok(!JSON.stringify(safe).includes(key));
  assert.ok(!('key' in safe));
  assert.ok(!('keyLocation' in safe));
});
