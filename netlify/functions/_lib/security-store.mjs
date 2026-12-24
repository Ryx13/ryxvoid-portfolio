// ============================================================
// Persistent security state in Netlify Blobs:
//  - login attempt counters (per network, and across all networks)
//  - a rolling log of security events, for the admin panel
//  - the session version, bumped to end every session at once
//  - single sessions ended by logging out
// ============================================================
import { store, readJSON, updateJSON } from './blob-json.mjs';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_NETWORK = 5;
const MAX_OVERALL = 40;
const LOG_LIMIT = 200;

// An IPv6 user controls a whole /64 block, so count the block, not the address.
export function networkOf(ip) {
  if (!ip.includes(':')) return ip;
  if (ip.includes('.')) return ip.slice(ip.lastIndexOf(':') + 1); // IPv4 inside IPv6
  const [head, tail = ''] = ip.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = ip.includes('::') ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '').toLowerCase()).join(':');
}

// Adds one to a counter and reports whether it is over the limit. Counting
// happens before the check, so parallel guesses are all counted.
export async function countUp(key, max, windowMs) {
  const now = Date.now();
  try {
    const entry = await updateJSON('security', key, (e) => {
      if (!e || now - e.first > windowMs) return { count: 1, first: now };
      if (e.count > max) return undefined;
      return { count: e.count + 1, first: e.first };
    });
    return { limited: entry.count > max, count: entry.count, retryAfterMs: Math.max(0, windowMs - (now - entry.first)) };
  } catch {
    return { limited: true, count: max + 1, retryAfterMs: 60 * 1000 }; // if unsure, refuse
  }
}

// Overall limit stops guessing spread across many addresses. A device that has
// logged in before skips it, so an attacker can't lock the owner out.
export async function countLoginAttempt(ip, knownDevice) {
  const own = await countUp(`login:${networkOf(ip)}`, MAX_PER_NETWORK, WINDOW_MS);
  if (own.limited || knownDevice) return own;
  return countUp('login-overall', MAX_OVERALL, WINDOW_MS);
}

export const clearLoginAttempts = (ip) => store('security').delete(`login:${networkOf(ip)}`);

export async function logEvent(event, ip, detail = '') {
  const entry = { event, ip: maskIp(ip), detail, at: new Date().toISOString() };
  await updateJSON('security', 'login-log', (log) => [entry, ...(log || [])].slice(0, LOG_LIMIT)).catch(() => {});
}

export async function getEventLog() {
  const log = (await readJSON('security', 'login-log')) || [];
  // Entries written by the previous version only had a success flag.
  return log.map((e) => (e.event ? e : { ...e, event: e.success ? 'login' : 'login-failed', detail: '' }));
}

export async function getSessionVersion() {
  const v = await readJSON('security', 'session-version');
  return typeof v === 'number' ? v : 1;
}

export const bumpSessionVersion = () =>
  updateJSON('security', 'session-version', (v) => (typeof v === 'number' ? v : 1) + 1);

export const endSession = (id, expiresAt) =>
  updateJSON('security', 'ended-sessions', (list) => [
    ...(list || []).filter((s) => s.exp > Date.now() / 1000),
    { id, exp: expiresAt },
  ]);

export async function sessionEnded(id) {
  return ((await readJSON('security', 'ended-sessions')) || []).some((s) => s.id === id);
}

export function maskIp(ip) {
  if (!ip || ip === 'unknown') return 'unknown';
  const parts = ip.split('.');
  if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.xxx`;
  return `${networkOf(ip)}::xxx`;
}
