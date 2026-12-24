import { endpoint, json } from './_lib/session.mjs';
import { countUp } from './_lib/security-store.mjs';
import { sendEmail } from './_lib/email.mjs';

export default endpoint({ methods: ['POST'] }, async () => {
  const limit = await countUp('test-email', 5, 60 * 60 * 1000);
  if (limit.limited) return json(429, { error: 'Only 5 test emails an hour. Try again later.' });
  return json(200, await sendEmail({
    name: 'Test from your admin panel',
    email: 'no-reply@ryxvoid.xyz',
    message: 'Email from your website works. Contact messages and security alerts will arrive like this.',
  }));
});
