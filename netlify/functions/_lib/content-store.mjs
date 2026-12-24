// ============================================================
// The one place that reads/writes the site's content record in JSONBin.
//
// SAFETY RULE: every write replaces the WHOLE record, so a write must
// always start from a successful read. readRecord() throws when the read
// fails. Never treat a failed read as "the record is empty", because
// saving on top of that would erase all site content.
//
// Every write also stores a backup of the previous content first.
// ============================================================
import crypto from 'node:crypto';
import { store, readJSON, listKeys } from './blob-json.mjs';

const BASE = 'https://api.jsonbin.io/v3/b';
const BACKUP_LIMIT = 60;
const CACHE_MS = 10 * 60 * 1000;
const RETRY_AFTER_FAILURE_MS = 60 * 1000;

export const SECTIONS = ['home', 'about', 'skills', 'education', 'experience', 'services', 'achievements', 'items'];

export class ContentError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function config() {
  const binId = process.env.JSONBIN_BIN_ID;
  const accessKey = process.env.JSONBIN_ACCESS_KEY;
  if (!binId || !accessKey) throw new ContentError(503, 'Storage is not configured');
  return { binId, accessKey };
}

export async function readRecord() {
  const { binId, accessKey } = config();
  let record;
  try {
    const res = await fetch(`${BASE}/${binId}/latest`, {
      headers: { 'X-Access-Key': accessKey },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    ({ record } = await res.json());
  } catch (err) {
    throw new ContentError(502, `Your saved content could not be read (${err.message})`);
  }
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new ContentError(502, 'Your saved content could not be read');
  }
  return record;
}

async function writeRecord(record) {
  const { binId, accessKey } = config();
  try {
    const res = await fetch(`${BASE}/${binId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Access-Key': accessKey },
      body: JSON.stringify(record),
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
  } catch (err) {
    throw new ContentError(502, `Storage did not accept the save (${err.message})`);
  }
}

// Contact messages are private, so they never travel with content.
export function contentOf(record) {
  const { messages, ...content } = record;
  return content;
}

// What visitors may see: no messages, no drafts.
export function publicContent(record) {
  const content = contentOf(record);
  if (Array.isArray(content.items)) content.items = content.items.filter((i) => i?.status !== 'draft');
  return content;
}

// A fingerprint of the content, independent of key order. The admin panel sends
// it back when saving, so an old tab can't overwrite newer work.
export function revisionOf(record) {
  const sorted = (v) => {
    if (Array.isArray(v)) return v.map(sorted);
    if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])]));
    return v;
  };
  const plain = JSON.parse(JSON.stringify(contentOf(record)));
  return crypto.createHash('sha256').update(JSON.stringify(sorted(plain))).digest('hex').slice(0, 16);
}

async function backup(record, reason) {
  const at = Date.now();
  const key = `${at}_${reason}_${crypto.randomBytes(3).toString('hex')}`;
  await store('backups').setJSON(key, { at, reason, content: contentOf(record) });
  const old = (await listKeys('backups')).sort().reverse().slice(BACKUP_LIMIT);
  await Promise.all(old.map((k) => store('backups').delete(k).catch(() => {})));
}

export async function listBackups() {
  return (await listKeys('backups')).sort().reverse().map((id) => {
    const [at, reason] = id.split('_');
    return { id, at: Number(at), reason };
  });
}

export const getBackup = (id) => readJSON('backups', id);

// Merges `sections` over the stored record: anything not sent is preserved.
export async function saveContent(sections, baseRevision, reason) {
  const existing = await readRecord();
  if (revisionOf(existing) !== baseRevision) {
    throw new ContentError(409, 'Your content was changed somewhere else since this page loaded');
  }
  await backup(existing, reason);
  const next = { ...existing, ...sections };
  await writeRecord(next);
  await writeCache({ at: Date.now(), content: publicContent(next) }).catch(() => {});
  return { content: contentOf(next), revision: revisionOf(next) };
}

// Contact messages saved by older versions of the site live inside the record.
export async function removeLegacyMessage(id) {
  const existing = await readRecord();
  const messages = (existing.messages || []).filter((m) => m.id !== id);
  await writeRecord({ ...existing, messages });
}

// ---- Public copy -------------------------------------------
// Visitors are served a cached copy. This saves JSONBin requests (free
// accounts have a fixed number) and keeps the site up if JSONBin is down.
const writeCache = (value) => store('content-cache').setJSON('public', value);

export async function getPublicContent() {
  const cached = await readJSON('content-cache', 'public').catch(() => null);
  const now = Date.now();
  if (cached?.content && (now - cached.at < CACHE_MS || now < (cached.retryAt || 0))) return cached.content;

  try {
    const content = publicContent(await readRecord());
    await writeCache({ at: now, content }).catch(() => {});
    return content;
  } catch (err) {
    if (!cached?.content) throw err;
    await writeCache({ ...cached, retryAt: now + RETRY_AFTER_FAILURE_MS }).catch(() => {});
    return cached.content;
  }
}
