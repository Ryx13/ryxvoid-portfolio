// Messages are stored on their own in Netlify Blobs, apart from site content,
// so nothing a visitor sends can ever touch the content record.
import crypto from 'node:crypto';
import { endpoint, json, readBody } from './_lib/session.mjs';
import { store } from './_lib/blob-json.mjs';
import { countUp, networkOf } from './_lib/security-store.mjs';
import { sendEmail } from './_lib/email.mjs';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HOUR = 60 * 60 * 1000;

export default endpoint({ methods: ['POST'], auth: false }, async ({ request, ip }) => {
  const { name, email, message, website } = await readBody(request);

  // Honeypot: people never see this field, so only bots fill it in.
  if (website) return json(200, { ok: true });

  const text = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
  if (!text(name, 100)) return json(400, { error: 'Please enter your name.' });
  if (!text(email, 200) || !EMAIL.test(email.trim())) return json(400, { error: 'Please enter a valid email address.' });
  if (!text(message, 5000)) return json(400, { error: 'Please enter a message of up to 5000 characters.' });

  const own = await countUp(`contact:${networkOf(ip)}`, 5, HOUR);
  const all = own.limited ? own : await countUp('contact-overall', 100, 24 * HOUR);
  if (all.limited) return json(429, { error: 'Too many messages were sent. Please try again later or email me directly.' });

  const oneLine = (s) => s.trim().replace(/[\r\n]+/g, ' ');
  const at = Date.now();
  const id = `${at}-${crypto.randomBytes(4).toString('hex')}`;
  const entry = { id, name: oneLine(name), email: email.trim(), message: message.trim(), date: new Date(at).toISOString() };
  await store('messages').setJSON(id, entry);
  await sendEmail(entry); // the message is already safe if this fails
  return json(200, { ok: true });
});
