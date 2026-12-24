import { endpoint, json, secretIsStrong } from './_lib/session.mjs';
import { getEventLog } from './_lib/security-store.mjs';
import { twoFactorEnabled, backupCodesLeft } from './_lib/two-factor.mjs';
import { emailConfigured, lastEmail } from './_lib/email.mjs';

export default endpoint({ methods: ['GET'] }, async ({ session }) => {
  const [log, codes, email] = await Promise.all([getEventLog(), backupCodesLeft(), lastEmail()]);
  return json(200, {
    log,
    expiresAt: session.exp,
    checks: {
      twoFactor: twoFactorEnabled(),
      backupCodesLeft: codes,
      strongSecret: secretIsStrong(),
      emailConfigured: emailConfigured(),
      lastEmail: email,
    },
  });
});
