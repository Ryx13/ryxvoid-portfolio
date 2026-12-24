// ============================================================
// Session helpers: signed session tokens (HMAC-SHA256) carried in an
// HttpOnly cookie. No secrets ever reach the browser.
// ============================================================
import crypto from 'node:crypto';
import { getSessionVersion, sessionEnded } from './security-store.mjs';

// The __Host- prefix makes browsers refuse the cookie unless it is Secure,
// for the whole site, and set by this exact host (not a subdomain).
const SESSION_COOKIE = '__Host-admin_session';
const DEVICE_COOKIE = '__Host-admin_device';
const SESSION_SECONDS = 2 * 60 * 60;
const DEVICE_SECONDS = 180 * 24 * 60 * 60;

export function secretIsStrong() {
  return (process.env.SESSION_SECRET || '').length >= 32;
}

export const canSign = () => (process.env.SESSION_SECRET || '').length >= 16;

function sign(purpose, payload) {
  const secret = process.env.SESSION_SECRET;
  if (!canSign()) throw new Error('SESSION_SECRET is not configured');
  return crypto.createHmac('sha256', secret).update(`${purpose}.${payload}`).digest('base64url');
}

function createToken(purpose, data, seconds) {
  const exp = Math.floor(Date.now() / 1000) + seconds;
  const payload = Buffer.from(JSON.stringify({ ...data, exp })).toString('base64url');
  return { token: `${payload}.${sign(purpose, payload)}`, exp };
}

function readToken(purpose, token) {
  if (typeof token !== 'string') return null;
  const [payload, signature = '', extra] = token.split('.');
  if (!payload || extra !== undefined) return null;
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(purpose, payload));
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.exp > Date.now() / 1000 ? data : null;
  } catch {
    return null;
  }
}

const cookie = (name, value, seconds) =>
  `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`;

export async function startSession(username) {
  const v = await getSessionVersion();
  const session = createToken('session', { u: username, v, id: crypto.randomUUID() }, SESSION_SECONDS);
  const device = createToken('device', { v }, DEVICE_SECONDS);
  return {
    expiresAt: session.exp,
    cookies: [cookie(SESSION_COOKIE, session.token, SESSION_SECONDS), cookie(DEVICE_COOKIE, device.token, DEVICE_SECONDS)],
  };
}

export const clearSessionCookie = () => cookie(SESSION_COOKIE, '', 0);

function getCookie(request, name) {
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) return value.join('=');
  }
  return null;
}

// Returns the session, or null if missing, expired, logged out or revoked.
export async function requireAuth(request) {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const session = readToken('session', token);
  if (!session) return null;
  if (session.v !== (await getSessionVersion()) || (await sessionEnded(session.id))) return null;
  return session;
}

export async function isKnownDevice(request) {
  const token = getCookie(request, DEVICE_COOKIE);
  const device = token && readToken('device', token);
  return Boolean(device && device.v === (await getSessionVersion()));
}

// Rejects changes sent from any other website. Backs up the SameSite cookie.
export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return request.headers.get('sec-fetch-site') === 'same-origin';
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export function clientIp(request, context) {
  return context?.ip || request.headers.get('x-nf-client-connection-ip') || 'unknown';
}

export function json(status, body, { cookies = [], ...extra } = {}) {
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extra,
  });
  cookies.forEach((c) => headers.append('Set-Cookie', c));
  return new Response(JSON.stringify(body), { status, headers });
}

// Wraps an endpoint with the checks every one of them needs.
export function endpoint({ methods, auth = true }, handler) {
  return async (request, context) => {
    if (!methods.includes(request.method)) return json(405, { error: 'Method not allowed' });
    if (request.method !== 'GET' && !isSameOrigin(request)) return json(403, { error: 'Forbidden' });
    try {
      const session = auth ? await requireAuth(request) : null;
      if (auth && !session) return json(401, { error: 'Please log in again' });
      return await handler({ request, session, ip: clientIp(request, context) });
    } catch (err) {
      if (err.status) return json(err.status, { error: err.message });
      console.error(err);
      return json(500, { error: 'Something went wrong on the server' });
    }
  };
}

export async function readBody(request, maxBytes = 64 * 1024) {
  const raw = await request.text();
  const fail = (status, message) => Object.assign(new Error(message), { status });
  if (Buffer.byteLength(raw) > maxBytes) throw fail(413, 'That is too large');
  try {
    const body = JSON.parse(raw);
    if (body && typeof body === 'object') return body;
  } catch { /* handled below */ }
  throw fail(400, 'Invalid request');
}
