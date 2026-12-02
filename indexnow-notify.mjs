import { createHash, randomUUID } from 'node:crypto';
import { mkdir, open, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX_URLS = 10000;
const MAX_PAGE_BYTES = 5 * 1024 * 1024;
const STATUSES = { 200: 'received', 202: 'validation_pending' };

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

export function canonicalOrigin(business) {
  let url;
  try { url = new URL(business?.domain); } catch { throw new Error('Business domain must be a valid canonical HTTPS origin.'); }
  if (url.protocol !== 'https:' || !url.hostname.startsWith('www.') || url.username || url.password || url.search || url.hash || url.pathname !== '/' || url.port) {
    throw new Error('Business domain must be the canonical HTTPS www origin without a path or port.');
  }
  return url.origin;
}

export function validatePublicUrl(value, origin) {
  let url;
  try { url = new URL(value); } catch { throw new Error('Manifest contains an invalid public URL.'); }
  if (typeof value !== 'string' || url.protocol !== 'https:' || url.origin !== origin || url.username || url.password || url.search || url.hash || url.href !== value) {
    throw new Error('URLs must use the exact canonical HTTPS origin without credentials, queries, fragments or normalization.');
  }
  return value;
}

export function validateManifest(manifest, origin) {
  if (!manifest || !Array.isArray(manifest.changes) || manifest.changes.length > MAX_URLS) {
    throw new Error('Manifest must contain a changes array with at most 10000 URLs.');
  }
  const seen = new Set();
  return manifest.changes.map(change => {
    const url = validatePublicUrl(change?.url, origin);
    if (seen.has(url)) throw new Error('Manifest contains duplicate URLs.');
    seen.add(url);
    if (typeof change.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(change.sha256)) throw new Error('Every change must contain a full HTML SHA-256 hash.');
    if (typeof change.reason !== 'string' || !change.reason.trim() || change.reason.length > 1000) throw new Error('Every change needs a nonempty reason of at most 1000 characters.');
    return { url, sha256: change.sha256.toLowerCase(), reason: change.reason.trim() };
  });
}

function decodeAttribute(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (match, entity) => {
    const named = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
    if (!entity.startsWith('#')) return named[entity.toLowerCase()];
    const number = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
    return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : match;
  });
}

export function selfCanonical(html, pageUrl) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1];
  if (!head) return false;
  const clean = head.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const canonicals = [];
  for (const tag of clean.matchAll(/<link\b[^>]*>/gi)) {
    const attributes = new Map();
    for (const attribute of tag[0].slice(5, -1).matchAll(/([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
      const name = attribute[1].toLowerCase();
      if (attributes.has(name)) return false;
      attributes.set(name, decodeAttribute(attribute[2] ?? attribute[3] ?? attribute[4] ?? ''));
    }
    if ((attributes.get('rel') || '').toLowerCase().split(/\s+/).includes('canonical')) canonicals.push(attributes.get('href'));
  }
  if (canonicals.length !== 1 || !canonicals[0]) return false;
  try { return new URL(canonicals[0], pageUrl).href === pageUrl; } catch { return false; }
}

export function redact(value, key) {
  if (typeof value === 'string') return key ? value.split(`${key}.txt`).join('[redacted ownership file]').split(key).join('[redacted]') : value;
  if (Array.isArray(value)) return value.map(item => redact(item, key));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([name]) => !['key', 'keyLocation'].includes(name)).map(([name, item]) => [name, redact(item, key)]));
  return value;
}

async function atomicJson(file, value) {
  await mkdir(dirname(file), { recursive: true });
  const temporary = `${file}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, JSON.stringify(value, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
    await rename(temporary, file);
  } finally { await rm(temporary, { force: true }).catch(() => {}); }
}

async function readJson(file, label) {
  try {
    if ((await stat(file)).size > 10 * 1024 * 1024) throw new Error('oversize');
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') throw error;
    throw new Error(`${label} could not be read as a bounded JSON document.`);
  }
}

export async function readLedger(file, origin) {
  let state;
  try { state = await readJson(file, 'State ledger'); }
  catch (error) {
    if (error.code === 'ENOENT') return new Map();
    throw error;
  }
  if (state?.version !== 1 || state.origin !== origin || !Array.isArray(state.entries)) throw new Error('State ledger has an invalid version, origin or entries.');
  const entries = new Map();
  for (const entry of state.entries) {
    validatePublicUrl(entry?.url, origin);
    if (entries.has(entry.url) || !/^[a-f0-9]{64}$/.test(entry.sha256 || '') || !STATUSES[entry.httpStatus] || entry.notificationStatus !== STATUSES[entry.httpStatus]) throw new Error('State ledger contains an invalid or duplicate notification record.');
    entries.set(entry.url, entry);
  }
  return entries;
}

async function boundedRequest(url, options, context, limit, label, headersOnly = false) {
  const remaining = context.deadline - Date.now();
  if (remaining <= 0) throw new Error('Notification preflight exceeded its overall time limit.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.min(context.timeoutMs, remaining));
  try {
    const response = await context.fetchImpl(url, { ...options, redirect: 'manual', signal: controller.signal });
    if (headersOnly) {
      await response.body?.cancel();
      return { status: response.status };
    }
    const length = Number(response.headers.get('content-length'));
    if (Number.isFinite(length) && length > limit) throw new Error('oversize');
    const chunks = [];
    let bytes = 0;
    if (response.body) {
      const reader = response.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          if (bytes > limit) { await reader.cancel(); throw new Error('oversize'); }
          chunks.push(Buffer.from(value));
        }
      } finally { reader.releaseLock(); }
    }
    return { status: response.status, headers: response.headers, bytes: Buffer.concat(chunks) };
  } catch {
    // Fetch errors can contain the private ownership URL. Never expose their messages.
    throw new Error(`${label} failed, timed out or exceeded its response limit.`);
  } finally { clearTimeout(timer); }
}

async function preflight(changes, origin, key, context) {
  const ownership = await boundedRequest(`${origin}/${key}.txt`, { method: 'GET', headers: { 'Cache-Control': 'no-cache' } }, context, 128, 'Ownership preflight');
  if (ownership.status !== 200 || !ownership.bytes.equals(Buffer.from(key, 'utf8'))) throw new Error('Ownership preflight requires HTTP 200 with the exact configured key.');
  let next = 0;
  let failure;
  const checked = [];
  async function worker() {
    while (!failure && next < changes.length) {
      const change = changes[next++];
      try {
        const response = await boundedRequest(change.url, { method: 'GET', headers: { 'Cache-Control': 'no-cache' } }, context, MAX_PAGE_BYTES, 'Page preflight');
        if (response.status !== 200) throw new Error(`Page preflight requires HTTP 200: ${change.url}`);
        if (!/^text\/html\b/i.test(response.headers.get('content-type') || '')) throw new Error(`Page preflight requires HTML: ${change.url}`);
        if (sha256(response.bytes) !== change.sha256) throw new Error(`Deployed HTML hash differs from the manifest: ${change.url}`);
        if (!selfCanonical(response.bytes.toString('utf8'), change.url)) throw new Error(`Page must have exactly one self-canonical in its head: ${change.url}`);
        checked.push(change.url);
      } catch (error) { failure ||= error; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, changes.length) }, () => worker()));
  if (failure) throw failure;
  return checked.length;
}

export async function notifyIndexNow({ business, manifest, key, mode, statePath, receiptPath, fetchImpl = globalThis.fetch, timeoutMs = 15000, totalTimeoutMs = 120000 }) {
  const receipt = { version: 1, mode, endpoint: INDEXNOW_ENDPOINT, startedAt: new Date().toISOString(), result: 'validation_failed', notificationStatus: 'not_sent', indexingProved: false, submittedCount: 0, preflightCount: 0, skipped: [], changes: [] };
  let lockPath;
  let lockHeld = false;
  let phase = 'validation';
  try {
    if (!['dry-run', 'submit'].includes(mode)) throw new Error('Choose an explicit dry-run or submit mode.');
    if (typeof key !== 'string' || !/^[a-f0-9]{32}$/i.test(key)) throw new Error('INDEXNOW_KEY must contain exactly 32 hexadecimal characters.');
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 30000 || !Number.isInteger(totalTimeoutMs) || totalTimeoutMs < 1 || totalTimeoutMs > 120000) throw new Error('Network time limits are invalid.');
    if (mode === 'submit' && (!statePath || !receiptPath)) throw new Error('Submit requires both a state path and a receipt path.');
    if (statePath && receiptPath && resolve(statePath) === resolve(receiptPath)) throw new Error('State and receipt paths must be different.');
    const origin = canonicalOrigin(business);
    receipt.origin = origin;
    const changes = validateManifest(manifest, origin);
    if (mode === 'submit') {
      lockPath = `${resolve(statePath)}.lock`;
      await mkdir(dirname(lockPath), { recursive: true });
      try { const handle = await open(lockPath, 'wx'); lockHeld = true; await handle.close(); }
      catch { throw new Error('State ledger is locked or its directory is unavailable.'); }
    }
    const ledger = statePath ? await readLedger(statePath, origin) : new Map();
    const pending = changes.filter(change => {
      const previous = ledger.get(change.url);
      if (previous?.sha256 !== change.sha256) return true;
      receipt.skipped.push({ url: change.url, sha256: change.sha256, reason: 'same_hash_already_notified', notificationStatus: previous.notificationStatus });
      return false;
    });
    receipt.changes = pending;
    if (!pending.length) {
      receipt.result = changes.length ? 'nothing_new' : 'no_changes';
    } else {
      phase = 'preflight';
      const context = { fetchImpl, timeoutMs, deadline: Date.now() + totalTimeoutMs };
      receipt.preflightCount = await preflight(pending, origin, key, context);
      receipt.ownershipVerified = true;
      if (mode === 'dry-run') {
        receipt.result = 'dry_run_validated';
      } else {
        phase = 'notification';
        receipt.notificationStatus = 'response_unknown';
        const response = await boundedRequest(INDEXNOW_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(origin).host, key, keyLocation: `${origin}/${key}.txt`, urlList: pending.map(change => change.url) }) }, context, 0, 'Notification request', true);
        receipt.httpStatus = response.status;
        receipt.notificationStatus = STATUSES[response.status] || 'rejected';
        if (!STATUSES[response.status]) throw new Error(`Notification was not accepted, HTTP ${response.status}. No automatic retry was made.`);
        receipt.result = STATUSES[response.status];
        receipt.submittedCount = pending.length;
        phase = 'state';
        const recordedAt = new Date().toISOString();
        for (const change of pending) ledger.set(change.url, { url: change.url, sha256: change.sha256, httpStatus: response.status, notificationStatus: STATUSES[response.status], recordedAt });
        await atomicJson(resolve(statePath), { version: 1, origin, entries: [...ledger.values()].sort((a, b) => a.url.localeCompare(b.url)) });
      }
    }
    receipt.completedAt = new Date().toISOString();
    const safe = redact(receipt, key);
    phase = 'receipt';
    if (receiptPath) await atomicJson(resolve(receiptPath), safe);
    return safe;
  } catch (error) {
    receipt.result = `${phase}_failed`;
    receipt.error = redact(error.message, key);
    receipt.completedAt = new Date().toISOString();
    const safe = redact(receipt, key);
    if (receiptPath && (!statePath || resolve(statePath) !== resolve(receiptPath))) {
      try { await atomicJson(resolve(receiptPath), safe); }
      catch { safe.receiptWriteFailed = true; }
    }
    const failure = new Error(safe.error);
    failure.receipt = safe;
    throw failure;
  } finally {
    if (lockHeld) await rm(lockPath, { force: true }).catch(() => {});
  }
}

export function parseArgs(args) {
  const result = {};
  const flags = new Set();
  for (let index = 0; index < args.length; index++) {
    const flag = args[index];
    if (flags.has(flag)) throw new Error('Duplicate CLI option.');
    flags.add(flag);
    if (['--dry-run', '--submit'].includes(flag)) {
      if (result.mode) throw new Error('Choose exactly one of --dry-run or --submit.');
      result.mode = flag.slice(2);
    } else if (['--manifest', '--state', '--receipt'].includes(flag)) {
      const value = args[++index];
      if (!value || value.startsWith('--')) throw new Error('A CLI path option is missing its value.');
      result[{ '--manifest': 'manifestPath', '--state': 'statePath', '--receipt': 'receiptPath' }[flag]] = resolve(value);
    } else throw new Error('Unknown CLI option.');
  }
  if (!result.manifestPath || !result.mode) throw new Error('Use --manifest PATH with an explicit --dry-run or --submit.');
  if (result.mode === 'submit' && (!result.statePath || !result.receiptPath)) throw new Error('Submit requires --state PATH and --receipt PATH.');
  const paths = [result.manifestPath, result.statePath, result.receiptPath].filter(Boolean);
  if (new Set(paths).size !== paths.length) throw new Error('Manifest, state and receipt paths must be different.');
  return result;
}

export async function main(args = process.argv.slice(2), env = process.env) {
  const options = parseArgs(args);
  const business = await readJson(new URL('./business.json', import.meta.url), 'Business configuration');
  const manifest = await readJson(options.manifestPath, 'Manifest');
  return notifyIndexNow({ ...options, business, manifest, key: env.INDEXNOW_KEY });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const receipt = await main();
    console.log(JSON.stringify({ result: receipt.result, submittedCount: receipt.submittedCount, preflightCount: receipt.preflightCount, skippedCount: receipt.skipped.length, httpStatus: receipt.httpStatus, indexingProved: false }));
  } catch (error) {
    console.error(`IndexNow stopped: ${redact(error.message, process.env.INDEXNOW_KEY)}`);
    process.exitCode = 1;
  }
}
