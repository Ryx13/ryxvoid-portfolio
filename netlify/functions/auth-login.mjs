import { verifyPassword } from './_lib/password.mjs';
import { createSessionToken, buildSessionCookie, json, clientIp, isSameOrigin } from './_lib/session.mjs';
import { checkRateLimit, recordAttempt, getSessionVersion } from './_lib/security-store.mjs';

export default async (request, context) => {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!isSameOrigin(request)) return json(403, { error: 'Forbidden' });

  const ip = clientIp(request, context);

  const { limited, retryAfterMs } = await checkRateLimit(ip);
  if (limited) {
    return json(
      429,
      { error: 'Too many failed attempts. Try again later.' },
      { 'Retry-After': String(Math.ceil((retryAfterMs || 0) / 1000)) }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'Invalid request body' });
  }

  const { username, password } = body || {};
  const expectedUsername = process.env.ADMIN_USERNAME || '';
  const expectedHash = process.env.ADMIN_PASSWORD_HASH || '';

  const usernameOk = typeof username === 'string' && username === expectedUsername && expectedUsername.length > 0;
  const passwordOk = typeof password === 'string' && expectedHash.length > 0 && verifyPassword(password, expectedHash);

  if (!usernameOk || !passwordOk) {
    await recordAttempt(ip, false);
    return json(401, { error: 'Invalid credentials' });
  }

  await recordAttempt(ip, true);

  const sessionVersion = await getSessionVersion();
  const { token, expiresAt } = createSessionToken(expectedUsername, sessionVersion);

  return json(
    200,
    { ok: true, expiresAt },
    { 'Set-Cookie': buildSessionCookie(token) }
  );
};
