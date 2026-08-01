// ============================================================
// Persistent (cross-invocation) security state using Netlify Blobs:
//  - login attempt counters, for rate limiting / lockout
//  - a rolling log of recent login attempts, for the admin dashboard
//  - the "session version" counter, bumped to revoke all sessions
// Netlify Blobs is auto-configured when running on Netlify — no
// extra credentials needed in production.
// ============================================================
import { getStore } from '@netlify/blobs';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;
const LOG_LIMIT = 50;

function store() {
  return getStore('security');
}

export async function checkRateLimit(ip) {
  const s = store();
  const key = `attempts:${ip}`;
  const raw = await s.get(key, { type: 'json' });
  const now = Date.now();

  if (!raw || now - raw.firstAttempt > WINDOW_MS) {
    return { limited: false, remaining: MAX_ATTEMPTS };
  }

  const remaining = Math.max(0, MAX_ATTEMPTS - raw.count);
  return { limited: raw.count >= MAX_ATTEMPTS, remaining, retryAfterMs: WINDOW_MS - (now - raw.firstAttempt) };
}

export async function recordAttempt(ip, success) {
  const s = store();
  const key = `attempts:${ip}`;
  const now = Date.now();

  if (success) {
    await s.delete(key);
  } else {
    const raw = await s.get(key, { type: 'json' });
    if (!raw || now - raw.firstAttempt > WINDOW_MS) {
      await s.setJSON(key, { count: 1, firstAttempt: now });
    } else {
      await s.setJSON(key, { count: raw.count + 1, firstAttempt: raw.firstAttempt });
    }
  }

  // rolling log for the admin "Security" tab
  const logKey = 'login-log';
  const log = (await s.get(logKey, { type: 'json' })) || [];
  log.unshift({ ip: maskIp(ip), success, at: new Date(now).toISOString() });
  await s.setJSON(logKey, log.slice(0, LOG_LIMIT));
}

export async function getLoginLog() {
  const s = store();
  return (await s.get('login-log', { type: 'json' })) || [];
}

export async function getSessionVersion() {
  const s = store();
  const v = await s.get('session-version', { type: 'json' });
  return typeof v === 'number' ? v : 1;
}

export async function bumpSessionVersion() {
  const s = store();
  const current = await getSessionVersion();
  const next = current + 1;
  await s.setJSON('session-version', next);
  return next;
}

function maskIp(ip) {
  if (!ip || ip === 'unknown') return 'unknown';
  const parts = ip.split('.');
  if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.xxx`;
  return ip.slice(0, 8) + '…'; // IPv6 — show only prefix
}
