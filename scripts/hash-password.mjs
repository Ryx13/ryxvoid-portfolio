#!/usr/bin/env node
// Usage: node scripts/hash-password.mjs "YourStrongPassword"
// Copy the printed value into the Netlify env var ADMIN_PASSWORD_HASH.
// Never commit your plaintext password or this hash to git.

import { hashPassword } from '../netlify/functions/_lib/password.mjs';

const password = process.argv[2];

if (!password) {
  console.error('Usage: node scripts/hash-password.mjs "YourStrongPassword"');
  process.exit(1);
}

if (password.length < 12) {
  console.warn('Warning: choose a password of 12+ characters for a login that faces the public internet.');
}

console.log('\nAdd this to your Netlify environment variables as ADMIN_PASSWORD_HASH:\n');
console.log(hashPassword(password));
console.log('');
