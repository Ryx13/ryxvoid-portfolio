import crypto from 'node:crypto';
import { hashPassword, verifyPassword } from './_lib/password.mjs';
import { endpoint, json, readBody, startSession, isKnownDevice, canSign } from './_lib/session.mjs';
import { countLoginAttempt, clearLoginAttempts, logEvent, maskIp } from './_lib/security-store.mjs';
import { twoFactorEnabled, twoFactorSecretValid, verifySecondFactor } from './_lib/two-factor.mjs';
import { sendAlert } from './_lib/email.mjs';

const digest = (s) => crypto.createHash('sha256').update(s).digest();
// Checked when no password is configured, so a wrong user name takes just as long.
const DUMMY_HASH = hashPassword(crypto.randomUUID());

function settingsProblem() {
  if (!canSign()) return 'SESSION_SECRET is missing or too short.';
  if (twoFactorEnabled() && !twoFactorSecretValid()) return 'ADMIN_TOTP_SECRET is not a valid secret.';
  return null;
}

export default endpoint({ methods: ['POST'], auth: false }, async ({ request, ip }) => {
  const known = await isKnownDevice(request);
  const limit = await countLoginAttempt(ip, known);
  if (limit.limited) {
    await sendAlert('lockout', `Login was paused after too many failed attempts. Last attempt from ${maskIp(ip)}. If this wasn't you, no action is needed: nobody got in.`);
    return json(429, { error: 'Too many failed attempts. Try again later.' }, {
      'Retry-After': String(Math.ceil(limit.retryAfterMs / 1000)),
    });
  }

  const { username, password, code } = await readBody(request, 4096);
  const expectedUser = process.env.ADMIN_USERNAME || '';
  const expectedHash = process.env.ADMIN_PASSWORD_HASH || '';

  const passwordOk = typeof password === 'string' && password.length <= 200 && verifyPassword(password, expectedHash || DUMMY_HASH);
  const userOk = typeof username === 'string' && crypto.timingSafeEqual(digest(username), digest(expectedUser));
  if (!passwordOk || !userOk || !expectedUser || !expectedHash) {
    await logEvent('login-failed', ip);
    return json(401, { error: 'Wrong user name or password' });
  }

  // Only someone with the right password gets this far, so it is safe to say
  // which setting is wrong.
  const problem = settingsProblem();
  if (problem) return json(503, { error: `Your password is right, but ${problem} Fix it in Netlify, then redeploy.` });

  let method = 'password only';
  if (twoFactorEnabled()) {
    if (typeof code !== 'string' || !code.trim()) return json(401, { needCode: true, error: 'Enter your 6-digit code' });
    const used = await verifySecondFactor(code.slice(0, 40));
    if (!used) {
      await logEvent('code-failed', ip);
      await sendAlert('code-failed', `Someone entered your correct admin password but a wrong security code, from ${maskIp(ip)}. If this wasn't you, change your password now.`);
      return json(401, { needCode: true, error: 'That code is wrong or was already used. Wait for the next one.' });
    }
    method = used === 'backup' ? 'backup code' : 'authenticator app';
  }

  await clearLoginAttempts(ip).catch(() => {});
  await logEvent('login', ip, method);
  if (!known) {
    await sendAlert('new-device', `Your admin panel was opened on a new device, from ${maskIp(ip)}. If this wasn't you, log in, choose "Log out everywhere" and change your password.`);
  }
  const { cookies, expiresAt } = await startSession(expectedUser);
  return json(200, { ok: true, expiresAt }, { cookies });
});
