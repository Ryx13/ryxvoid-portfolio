# ryxvoid.xyz — Portfolio & Security Blog

Source for [ryxvoid.xyz](https://ryxvoid.xyz), my personal portfolio and security
writeup blog. It's a React/TypeScript SPA where every project, certificate, and blog
post on the live site is content stored externally and rendered generically, rather
than hardcoded into the components — so adding a new HTB writeup or project case study
is a content change, not a code change.

## Stack

- **React 19 + TypeScript**, built with **Vite**
- **Tailwind CSS**, **GSAP** (scroll-triggered animations) and **OGL** (WebGL
  background effects)
- **Netlify Functions** (serverless, Node) for every operation that touches a secret
- **JSONBin.io** as the content store (projects, certificates, blog posts)
- **Netlify Blobs** for backups, contact messages, visitor counts and security state
- **ImgBB** for image hosting (project screenshots, blog images)
- **EmailJS** for the contact form
- Deployed on **Netlify**

## Why serverless functions instead of calling third-party APIs from the browser

The earlier version of this site called JSONBin and ImgBB directly from client-side
JS, which meant their write keys had to be shipped in the bundle — anyone could open
dev tools and pull the JSONBin access key straight out of the JS. The current version
moves every one of those calls behind a Netlify Function instead:

```
Browser  →  /api/*  (same-origin)  →  Netlify Function  →  JSONBin / ImgBB / EmailJS
```

The browser never sees any key. They exist only as server-side environment variables
the functions read at runtime.

`netlify.toml` redirects `/api/data` → `/.netlify/functions/data-get`, `/api/contact`
→ `/.netlify/functions/contact-submit`, and so on, rather than the browser calling the
Netlify function paths directly — keeping every request under `/api/*` keeps it
same-origin, which matters for cookie-based logic used elsewhere on the site.

## Security

- **Login**: scrypt-hashed password, then a one-time code (TOTP, RFC 6238) or a backup
  code. Each code works once. Attempts are limited per network and overall, and
  previously used devices skip the overall limit so an attacker can't lock the owner out.
- **Sessions**: signed, 2 hours, in `__Host-` cookies that are HttpOnly, Secure and
  SameSite=Strict. Logging out ends the session on the server as well.
- **Alerts**: an email on a new device, a lockout, or a right password with a wrong code.
- **Content**: links are checked on save, drafts and messages never reach visitors, and
  messages are stored apart from content.
- **Headers**: a CSP with no inline script, HSTS, framing blocked. They are set in
  `netlify.toml` for files and `netlify/functions/_lib/headers.mjs` for share pages.

## Content safety

Storage holds all content in one record, so every write must start from a successful
read. A failed read stops the save. Before each save the previous content is kept as a
backup (the last 60), which the admin panel can restore. A save from an out-of-date tab
is refused.

## Structure

```
App.tsx                     Page shell, intro, item addresses
components/                 Public site
components/admin/           Admin panel, loaded only after login
shared/item-path.mjs        Address of each project, certificate and post
netlify/functions/          API endpoints
netlify/functions/_lib/     Login, storage, validation, email, headers
scripts/                    hash-password, setup-2fa
tests/                      Security tests, and a local copy on fake data
```

## Local development

```bash
npm install
npm test                          # security and data-loss tests
npm run build && npm run local    # whole site on sample data, http://localhost:4321
```

The local copy never touches the real content. Its login is `demo` / `demo-password`.

## Deployment

Netlify builds from `main` (`netlify.toml`). Set these in the Netlify dashboard, never
in git:

| Variable | Purpose |
| --- | --- |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` | Login. Create the hash with `npm run hash-password "..."` |
| `ADMIN_TOTP_SECRET`, `ADMIN_BACKUP_CODE_HASHES` | Second login step. Create both with `npm run setup-2fa` |
| `SESSION_SECRET` | `openssl rand -hex 32` |
| `JSONBIN_BIN_ID`, `JSONBIN_ACCESS_KEY` | Content storage |
| `IMGBB_API_KEY` | Image uploads |
| `EMAILJS_PUBLIC_KEY`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_SERVICE_ID` | Contact messages and alerts. The older `VITE_EMAILJS_*` names also work |
| `EMAILJS_PRIVATE_KEY` | From EmailJS, Account > API keys. Required by the Server-side setting |

In EmailJS, under Account > Security > API Settings, choose **Server-side**. The default,
**Client-side**, blocks requests from the server.

## Author

Ryan Dube — [ryxvoid.xyz](https://ryxvoid.xyz) · [linkedin.com/in/ryxvoid](https://linkedin.com/in/ryxvoid)
