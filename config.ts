// ============================================================
// CLIENT-SIDE CONFIG
//
// IMPORTANT: Nothing in this file is secret. Any variable read via
// import.meta.env.VITE_* is bundled directly into the JS shipped to
// every visitor's browser — so real secrets (the JSONBin write key,
// the ImgBB key, the admin password) are NEVER kept here. Those live
// only as server-side environment variables used by the Netlify
// Functions in /netlify/functions, which the client calls via /api/*.
//
// The only thing that legitimately belongs here is EmailJS's public
// key, which EmailJS is designed to have exposed client-side (it's
// scoped/rate-limited on their end, not a bearer secret).
//
// Configure server-side secrets in Netlify:
//   Site Settings -> Environment Variables
//     ADMIN_USERNAME
//     ADMIN_PASSWORD_HASH   (generate with: npm run hash-password "YourPassword")
//     SESSION_SECRET        (any long random string, e.g. `openssl rand -hex 32`)
//     JSONBIN_BIN_ID
//     JSONBIN_ACCESS_KEY
//     IMGBB_API_KEY
// ============================================================

export const CONFIG = {
  EMAILJS: {
    PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
    TEMPLATE_ID: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
    SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
  },
};
