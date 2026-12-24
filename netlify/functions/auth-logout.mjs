import { endpoint, json, requireAuth, clearSessionCookie } from './_lib/session.mjs';
import { endSession, logEvent } from './_lib/security-store.mjs';

export default endpoint({ methods: ['POST'], auth: false }, async ({ request, ip }) => {
  const session = await requireAuth(request).catch(() => null);
  if (session) {
    await endSession(session.id, session.exp); // the token is dead even if it was copied
    await logEvent('logout', ip);
  }
  return json(200, { ok: true }, { cookies: [clearSessionCookie()] });
});
