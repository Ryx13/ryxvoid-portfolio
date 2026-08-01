import { json, clientIp, isSameOrigin } from './_lib/session.mjs';
import { getStore } from '@netlify/blobs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_MAX = 5;

async function rateLimited(ip) {
  const s = getStore('security');
  const key = `contact:${ip}`;
  const raw = (await s.get(key, { type: 'json' })) || { count: 0, first: Date.now() };
  const now = Date.now();
  if (now - raw.first > RATE_WINDOW_MS) {
    await s.setJSON(key, { count: 1, first: now });
    return false;
  }
  if (raw.count >= RATE_MAX) return true;
  await s.setJSON(key, { count: raw.count + 1, first: raw.first });
  return false;
}

export default async (request, context) => {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!isSameOrigin(request)) return json(403, { error: 'Forbidden' });

  const ip = clientIp(request, context);
  if (await rateLimited(ip)) return json(429, { error: 'Too many messages sent. Please try again later.' });

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'Invalid request body' });
  }

  const { name, email, message, service, website } = body || {};

  // Honeypot: a real visitor never fills this hidden field in.
  if (website) return json(200, { ok: true });

  if (typeof name !== 'string' || !name.trim() || name.length > 100) {
    return json(400, { error: 'Invalid name' });
  }
  if (typeof email !== 'string' || !EMAIL_RE.test(email) || email.length > 200) {
    return json(400, { error: 'Invalid email' });
  }
  if (typeof message !== 'string' || !message.trim() || message.length > 5000) {
    return json(400, { error: 'Invalid message' });
  }

  const binId = process.env.JSONBIN_BIN_ID;
  const accessKey = process.env.JSONBIN_ACCESS_KEY;
  if (!binId || !accessKey) return json(503, { error: 'Storage not configured' });

  const entry = {
    id: Date.now().toString(),
    name: name.trim().slice(0, 100),
    email: email.trim().slice(0, 200),
    service: typeof service === 'string' ? service.slice(0, 100) : 'Direct Message',
    message: message.trim().slice(0, 5000),
    date: new Date().toLocaleDateString(),
  };

  try {
    const existingRes = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, {
      headers: { 'X-Access-Key': accessKey },
    });
    const existing = existingRes.ok ? (await existingRes.json()).record || {} : {};
    const messages = [entry, ...(existing.messages || [])].slice(0, 500);

    const res = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Access-Key': accessKey },
      body: JSON.stringify({ ...existing, messages }),
    });
    if (!res.ok) return json(502, { error: 'Failed to store message' });
    return json(200, { ok: true });
  } catch {
    return json(500, { error: 'Failed to store message' });
  }
};
