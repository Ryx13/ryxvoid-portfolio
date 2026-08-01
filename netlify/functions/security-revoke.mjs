import { json, requireAuth, isSameOrigin, buildClearCookie } from './_lib/session.mjs';
import { bumpSessionVersion } from './_lib/security-store.mjs';

export default async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!isSameOrigin(request)) return json(403, { error: 'Forbidden' });

  const session = await requireAuth(request);
  if (!session) return json(401, { error: 'Unauthorized' });

  await bumpSessionVersion();
  // Also clear the caller's own cookie — they'll need to log back in,
  // same as every other device/session that held a token.
  return json(200, { ok: true }, { 'Set-Cookie': buildClearCookie() });
};
