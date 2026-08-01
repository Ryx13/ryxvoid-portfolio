import { json, requireAuth } from './_lib/session.mjs';
import { getLoginLog, getSessionVersion } from './_lib/security-store.mjs';

export default async (request) => {
  if (request.method !== 'GET') return json(405, { error: 'Method not allowed' });

  const session = await requireAuth(request);
  if (!session) return json(401, { error: 'Unauthorized' });

  const [log, sessionVersion] = await Promise.all([getLoginLog(), getSessionVersion()]);
  return json(200, { log, sessionVersion }, { 'Cache-Control': 'no-store' });
};
