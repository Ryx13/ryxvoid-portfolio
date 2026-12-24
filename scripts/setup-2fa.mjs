#!/usr/bin/env node
// Usage: npm run setup-2fa
// Creates the secret for your authenticator app and one-time backup codes.
// Run it on your own computer. Nothing is saved or sent anywhere.
import crypto from 'node:crypto';
import { base32Encode, hashBackupCode } from '../netlify/functions/_lib/totp.mjs';

const secret = base32Encode(crypto.randomBytes(20));
const codes = Array.from({ length: 8 }, () => base32Encode(crypto.randomBytes(10)).match(/.{4}/g).join('-'));
const link = `otpauth://totp/ryxvoid.xyz:admin?secret=${secret}&issuer=ryxvoid.xyz`;

console.log(`
1. Add this to your authenticator app (choose "Enter a setup key", time based):
   Name: ryxvoid.xyz admin
   Key:  ${secret.match(/.{1,4}/g).join(' ')}

   Or show it as a QR code in this terminal:
   sudo apt install qrencode && qrencode -t ansiutf8 '${link}'

2. Save these backup codes in a password manager. Each works once, if you lose your phone:
${codes.map((c) => `   ${c}`).join('\n')}

3. In Netlify, open your project's environment variables and add these two:

   ADMIN_TOTP_SECRET
   ${secret}

   ADMIN_BACKUP_CODE_HASHES
   ${codes.map(hashBackupCode).join(',')}

4. Redeploy the site, then clear this terminal. Do not commit any of this to git.
`);
