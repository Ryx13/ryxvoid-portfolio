// Time-based one-time codes (RFC 6238), as used by authenticator apps.
// Built on Node's crypto, so there is no extra dependency to trust.
import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const STEP_SECONDS = 30;

export function base32Encode(buffer) {
  let bits = '';
  for (const byte of buffer) bits += byte.toString(2).padStart(8, '0');
  return (bits.match(/.{1,5}/g) || []).map((b) => ALPHABET[parseInt(b.padEnd(5, '0'), 2)]).join('');
}

export function base32Decode(text) {
  const clean = text.toUpperCase().replace(/[\s=-]/g, '');
  if (!clean || /[^A-Z2-7]/.test(clean)) throw new Error('Invalid base32 secret');
  const bits = [...clean].map((c) => ALPHABET.indexOf(c).toString(2).padStart(5, '0')).join('');
  return Buffer.from((bits.match(/.{8}/g) || []).map((b) => parseInt(b, 2)));
}

export function codeAt(secret, counter) {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const hash = crypto.createHmac('sha1', base32Decode(secret)).update(message).digest();
  const offset = hash[hash.length - 1] & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

export const currentCounter = (now = Date.now()) => Math.floor(now / 1000 / STEP_SECONDS);

// Returns the matching time step (accepting one step of clock drift), or null.
export function matchCode(secret, code, now = Date.now()) {
  const given = Buffer.from(code);
  const counter = currentCounter(now);
  let match = null;
  for (const c of [counter - 1, counter, counter + 1]) {
    const expected = Buffer.from(codeAt(secret, c));
    if (given.length === expected.length && crypto.timingSafeEqual(given, expected)) match = c;
  }
  return match;
}

export const normaliseBackupCode = (code) => code.toUpperCase().replace(/[^A-Z2-7]/g, '');
export const hashBackupCode = (code) =>
  crypto.createHash('sha256').update(normaliseBackupCode(code)).digest('hex');
