import { json, requireAuth } from './_lib/session.mjs';

export default async (request) => {
  if (request.method !== 'GET') return json(405, { error: 'Method not allowed' });

  const session = await requireAuth(request);
  if (!session) return json(401, { error: 'Unauthorized' });

  const binId = process.env.JSONBIN_BIN_ID;
  const accessKey = process.env.JSONBIN_ACCESS_KEY;
  if (!binId || !accessKey) return json(200, { messages: [] });

  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, {
      headers: { 'X-Access-Key': accessKey },
    });
    if (!res.ok) return json(200, { messages: [] });
    const data = await res.json();
    return json(200, { messages: data.record?.messages || [] }, { 'Cache-Control': 'no-store' });
  } catch {
    return json(200, { messages: [] });
  }
};
