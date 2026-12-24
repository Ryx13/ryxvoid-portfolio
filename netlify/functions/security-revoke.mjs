import { endpoint, json, clearSessionCookie } from './_lib/session.mjs';
import { bumpSessionVersion, logEvent } from './_lib/security-store.mjs';

export default endpoint({ methods: ['POST'] }, async ({ ip }) => {
  await bumpSessionVersion();
  await logEvent('revoked', ip);
  return json(200, { ok: true }, { cookies: [clearSessionCookie()] });
});
