import { getCookie, verifySessionToken, json } from './_lib/session.mjs';
import { getSessionVersion } from './_lib/security-store.mjs';

export default async (request) => {
  const token = getCookie(request);
  const sessionVersion = await getSessionVersion();
  const payload = verifySessionToken(token, sessionVersion);

  if (!payload) return json(200, { authenticated: false });
  return json(200, { authenticated: true, expiresAt: payload.exp, username: payload.u });
};
