// ============================================================
// Session helpers — signed, stateless session tokens (HMAC-SHA256)
// carried in an HttpOnly cookie. No secrets ever reach the browser.
// ============================================================
import crypto from 'node:crypto';

const COOKIE_NAME = 'admin_session';
const SESSION_TTL_SECONDS = 2 * 60 * 60; // 2 hours

function b64url(input) {
  return Buffer.from(input).toString('base64url');
}

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('SESSION_SECRET is not configured');
  }
  return secret;
}

function sign(payloadB64) {
  return crypto.createHmac('sha256', getSecret()).update(payloadB64).digest('base64url');
}

// sessionVersion lets the "log out everywhere" action invalidate every
// previously issued token instantly, without needing a session DB.
export function createSessionToken(username, sessionVersion) {
  const payload = {
    u: username,
    v: sessionVersion,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = b64url(JSON.stringify(payload));
  const sig = sign(payloadB64);
  return { token: `${payloadB64}.${sig}`, expiresAt: payload.exp };
}

export function verifySessionToken(token, currentSessionVersion) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payloadB64, sig] = token.split('.');
  const expectedSig = sign(payloadB64);

  const sigBuf = Buffer.from(sig || '', 'base64url');
  const expectedBuf = Buffer.from(expectedSig, 'base64url');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
  if (typeof currentSessionVersion === 'number' && payload.v !== currentSessionVersion) return null; // revoked

  return payload;
}

export function buildSessionCookie(token, maxAgeSeconds = SESSION_TTL_SECONDS) {
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeconds}`;
}

export function buildClearCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export function getCookie(request, name = COOKIE_NAME) {
  const header = request.headers.get('cookie') || '';
  const parts = header.split(';').map((p) => p.trim());
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq) === name) return decodeURIComponent(part.slice(eq + 1));
  }
  return null;
}

// Same-origin check for state-changing requests. Belt-and-braces alongside
// SameSite=Strict cookies (which already stop the cookie being sent
// cross-site) — rejects requests whose Origin header doesn't match.
export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true; // same-origin fetches often omit Origin; SameSite cookie is the primary guard
  try {
    const originHost = new URL(origin).host;
    const siteHost = new URL(request.url).host;
    return originHost === siteHost;
  } catch {
    return false;
  }
}

export function clientIp(request, context) {
  return (
    context?.ip ||
    request.headers.get('x-nf-client-connection-ip') ||
    (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    'unknown'
  );
}

export function json(status, body, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });
}

// Import kept local (not at top) to avoid a circular import with security-store.
export async function requireAuth(request) {
  const { getSessionVersion } = await import('./security-store.mjs');
  const token = getCookie(request);
  const sessionVersion = await getSessionVersion();
  const payload = verifySessionToken(token, sessionVersion);
  return payload; // null if unauthenticated/expired/revoked
}
