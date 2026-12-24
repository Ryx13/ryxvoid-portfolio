import { endpoint, json } from './_lib/session.mjs';

const MAX_BYTES = 4 * 1024 * 1024; // Netlify limits a request to 6 MB once encoded

// Looks at the file itself, since a file name or type label can lie.
function imageType(b) {
  const ascii = (from, to) => String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0x89 && ascii(1, 4) === 'PNG') return 'png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (ascii(0, 4) === 'GIF8') return 'gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  return null;
}

export default endpoint({ methods: ['POST'] }, async ({ request }) => {
  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) return json(503, { error: 'Image upload is not configured' });

  const file = (await request.formData().catch(() => null))?.get('image');
  if (!file || typeof file === 'string') return json(400, { error: 'No image was sent' });
  if (file.size > MAX_BYTES) return json(413, { error: 'That image is over 4 MB' });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = imageType(bytes);
  if (!type) return json(415, { error: 'Use a PNG, JPG, GIF or WebP image' });

  const outgoing = new FormData();
  outgoing.append('image', new Blob([bytes]), `upload.${type}`);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: 'POST', body: outgoing, signal: AbortSignal.timeout(9000),
  }).catch(() => null);
  const url = res?.ok ? (await res.json())?.data?.url : null;
  return url ? json(200, { url }) : json(502, { error: 'ImgBB did not accept the image' });
});
