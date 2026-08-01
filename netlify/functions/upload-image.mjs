import { json, requireAuth, isSameOrigin } from './_lib/session.mjs';

const MAX_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

export default async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!isSameOrigin(request)) return json(403, { error: 'Forbidden' });

  const session = await requireAuth(request);
  if (!session) return json(401, { error: 'Unauthorized' });

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) return json(503, { error: 'Upload not configured' });

  let incoming;
  try {
    incoming = await request.formData();
  } catch {
    return json(400, { error: 'Invalid form data' });
  }

  const file = incoming.get('image');
  if (!file || typeof file === 'string') return json(400, { error: 'No image provided' });
  if (file.size > MAX_BYTES) return json(413, { error: 'Image too large (max 8MB)' });
  if (file.type && !ALLOWED_TYPES.includes(file.type)) return json(415, { error: 'Unsupported image type' });

  const outgoing = new FormData();
  outgoing.append('image', file);

  try {
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: 'POST',
      body: outgoing,
    });
    if (!res.ok) return json(502, { error: 'Upload failed' });
    const data = await res.json();
    return json(200, { url: data?.data?.url || null });
  } catch {
    return json(500, { error: 'Upload failed' });
  }
};
