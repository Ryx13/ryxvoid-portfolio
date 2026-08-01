import { buildClearCookie, json, isSameOrigin } from './_lib/session.mjs';

export default async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!isSameOrigin(request)) return json(403, { error: 'Forbidden' });

  return json(200, { ok: true }, { 'Set-Cookie': buildClearCookie() });
};
