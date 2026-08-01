import { json, requireAuth, isSameOrigin } from './_lib/session.mjs';

const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2MB safety cap

export default async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!isSameOrigin(request)) return json(403, { error: 'Forbidden' });

  const session = await requireAuth(request);
  if (!session) return json(401, { error: 'Unauthorized' });

  const binId = process.env.JSONBIN_BIN_ID;
  const accessKey = process.env.JSONBIN_ACCESS_KEY;
  if (!binId || !accessKey) return json(503, { error: 'Storage not configured' });

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json(413, { error: 'Payload too large' });

  let incoming;
  try {
    incoming = JSON.parse(raw);
  } catch {
    return json(400, { error: 'Invalid JSON' });
  }

  try {
    // Preserve the existing `messages` array — the admin client only sends
    // content fields it manages, never the private message inbox itself.
    const existingRes = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, {
      headers: { 'X-Access-Key': accessKey },
    });
    const existing = existingRes.ok ? (await existingRes.json()).record || {} : {};

    const fullState = { ...existing, ...incoming };
    if (incoming.messages === undefined) fullState.messages = existing.messages || [];

    const res = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Access-Key': accessKey },
      body: JSON.stringify(fullState),
    });

    if (!res.ok) return json(502, { error: 'Upstream save failed' });
    return json(200, { ok: true });
  } catch {
    return json(500, { error: 'Save failed' });
  }
};
