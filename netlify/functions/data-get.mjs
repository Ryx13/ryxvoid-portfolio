import { json } from './_lib/session.mjs';

export default async (request) => {
  if (request.method !== 'GET') return json(405, { error: 'Method not allowed' });

  const binId = process.env.JSONBIN_BIN_ID;
  const accessKey = process.env.JSONBIN_ACCESS_KEY;

  // Not configured yet — the app falls back to its bundled defaults.
  if (!binId || !accessKey) return json(200, { record: null });

  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, {
      headers: { 'X-Access-Key': accessKey },
    });
    if (!res.ok) return json(200, { record: null });

    const data = await res.json();
    const record = data.record || {};

    // Contact-form messages contain visitor PII and must never be
    // sent to the public site — only the authenticated admin panel
    // (see messages-get.mjs) can read them.
    const { messages, ...publicRecord } = record;

    return json(200, { record: publicRecord }, { 'Cache-Control': 'no-store' });
  } catch {
    return json(200, { record: null });
  }
};
