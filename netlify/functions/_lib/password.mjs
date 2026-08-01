// ============================================================
// Password hashing — Node's built-in scrypt (no extra dependency).
// Stored format: "<saltHex>:<hashHex>"
// ============================================================
import crypto from 'node:crypto';

const KEY_LEN = 64;

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, KEY_LEN);
  return `${salt}:${derived.toString('hex')}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hashHex] = stored.split(':');
  const derived = crypto.scryptSync(password, salt, KEY_LEN);
  const storedBuf = Buffer.from(hashHex, 'hex');
  if (storedBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}
