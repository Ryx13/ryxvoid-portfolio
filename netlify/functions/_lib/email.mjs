// Sends email through EmailJS from the server. In EmailJS, Account > Security >
// API Settings must be Server-side (or Hybrid), with EMAILJS_PRIVATE_KEY set here.
// Never throws: callers must not depend on email being delivered.
import { store, readJSON, updateJSON } from './blob-json.mjs';

const env = (name) => process.env[`EMAILJS_${name}`] || process.env[`VITE_EMAILJS_${name}`] || '';

export const emailConfigured = () => Boolean(env('PUBLIC_KEY') && env('TEMPLATE_ID') && env('SERVICE_ID'));
export const lastEmail = () => readJSON('security', 'last-email');

export async function sendEmail({ name, email, message }) {
  let result;
  if (!emailConfigured()) {
    result = { ok: false, error: 'EmailJS settings are missing in Netlify' };
  } else {
    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          service_id: env('SERVICE_ID'),
          template_id: env('TEMPLATE_ID'),
          user_id: env('PUBLIC_KEY'),
          ...(env('PRIVATE_KEY') ? { accessToken: env('PRIVATE_KEY') } : {}),
          template_params: { name, email, message, reply_to: email, date: new Date().toUTCString() },
        }),
      });
      result = res.ok
        ? { ok: true }
        : { ok: false, error: `EmailJS replied ${res.status}: ${(await res.text()).slice(0, 160)}` };
    } catch {
      result = { ok: false, error: 'EmailJS could not be reached' };
    }
  }
  await store('security').setJSON('last-email', { ...result, at: Date.now() }).catch(() => {});
  return result;
}

const ALERT_GAP_MS = 15 * 60 * 1000;

// One email per kind of alert every 15 minutes, so an attack can't flood the inbox.
export async function sendAlert(kind, message) {
  try {
    let due = false;
    await updateJSON('security', `alert:${kind}`, (last) => {
      due = !last || Date.now() - last > ALERT_GAP_MS;
      return due ? Date.now() : undefined;
    });
    if (due) await sendEmail({ name: 'Security alert (ryxvoid.xyz)', email: 'no-reply@ryxvoid.xyz', message });
  } catch {
    // An alert must never break the login itself.
  }
}
