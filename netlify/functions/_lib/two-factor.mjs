// Second login step. Configured with two environment variables, created by
// `npm run setup-2fa`:
//   ADMIN_TOTP_SECRET          the authenticator app secret
//   ADMIN_BACKUP_CODE_HASHES   comma-separated hashes of one-time backup codes
import { readJSON, updateJSON } from './blob-json.mjs';
import { base32Decode, matchCode, hashBackupCode } from './totp.mjs';

export const twoFactorEnabled = () => Boolean(process.env.ADMIN_TOTP_SECRET);

export function twoFactorSecretValid() {
  try {
    return base32Decode(process.env.ADMIN_TOTP_SECRET).length >= 10;
  } catch {
    return false;
  }
}

const backupHashes = () =>
  (process.env.ADMIN_BACKUP_CODE_HASHES || '').split(',').map((h) => h.trim()).filter(Boolean);

export async function backupCodesLeft() {
  const used = (await readJSON('security', 'used-backup-codes')) || [];
  return backupHashes().filter((h) => !used.includes(h)).length;
}

// Returns 'app', 'backup' or null. Each code works once only.
export async function verifySecondFactor(input) {
  const code = String(input).replace(/\s/g, '');

  if (/^\d{6}$/.test(code)) {
    const counter = matchCode(process.env.ADMIN_TOTP_SECRET, code);
    if (counter === null) return null;
    let fresh = false;
    await updateJSON('security', 'last-totp-counter', (last) => {
      fresh = !(typeof last === 'number' && last >= counter);
      return fresh ? counter : undefined;
    });
    return fresh ? 'app' : null;
  }

  const hash = hashBackupCode(code);
  if (!backupHashes().includes(hash)) return null;
  let fresh = false;
  await updateJSON('security', 'used-backup-codes', (used) => {
    fresh = !(used || []).includes(hash);
    return fresh ? [...(used || []), hash] : undefined;
  });
  return fresh ? 'backup' : null;
}
