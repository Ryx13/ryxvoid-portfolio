# ryxvoid.xyz — Portfolio & Security Blog

Source for [ryxvoid.xyz](https://ryxvoid.xyz), my personal portfolio and security
writeup blog. It's a React/TypeScript SPA with a hidden admin CMS behind it: every
project, certificate, and blog post on the live site is content I can add or edit
through a login-gated panel, backed by serverless functions rather than a database
I have to run myself.

The interesting part of this repo isn't really the frontend — it's the auth and
secret-handling layer behind it, since a personal site with an admin panel is still an
authenticated write path sitting on the public internet, and I wanted to treat it like
one.

## Stack

- **React 19 + TypeScript**, built with **Vite**
- **Tailwind CSS**, **GSAP** (scroll-triggered animations) and **OGL** (WebGL
  background effects)
- **Netlify Functions** (serverless, Node) for every operation that touches a secret
- **Netlify Blobs** for rate-limit / session-revocation state
- **JSONBin.io** as the content store (projects, certificates, blog posts, guestbook
  messages)
- **ImgBB** for image hosting (project screenshots, blog images)
- **EmailJS** for the contact form
- Deployed on **Netlify**

## Why serverless functions instead of calling third-party APIs from the browser

The earlier version of this site called JSONBin and ImgBB directly from client-side
JS, which meant their write keys had to be shipped in the bundle. Anyone could open dev
tools and pull the JSONBin access key straight out of the JS, and use it to write
directly to my content store. The current version moves every one of those calls
behind a Netlify Function:

```
Browser  →  /api/*  (same-origin)  →  Netlify Function  →  JSONBin / ImgBB / EmailJS
```

The browser never sees the JSONBin key, the ImgBB key, or the admin password hash —
those exist only as server-side environment variables the functions read at runtime.
`config.ts` documents this explicitly and is the one place client-side env vars are
allowed to live, specifically so it's obvious at a glance what's safe to expose and
what isn't:

```ts
// IMPORTANT: Nothing in this file is secret. Any variable read via
// import.meta.env.VITE_* is bundled directly into the JS shipped to
// every visitor's browser — so real secrets (the JSONBin write key,
// the ImgBB key, the admin password) are NEVER kept here.
```

## Admin authentication

The admin login (`/netlify/functions/auth-login.mjs`) doesn't use a third-party auth
provider — it's a small, self-contained implementation, deliberately kept simple
because there's exactly one admin account:

- **Password hashing** — Node's built-in `scrypt`, salted, stored as `salt:hash`.
  `scripts/hash-password.mjs` generates the value that goes into the
  `ADMIN_PASSWORD_HASH` environment variable; the plaintext password never touches a
  file or the repo.
- **Sessions** — stateless, signed tokens (HMAC-SHA256 over a JSON payload) carried in
  an `HttpOnly`, `SameSite=Strict` cookie. No session database — the signature is the
  only thing that needs verifying, using `crypto.timingSafeEqual` to avoid timing
  attacks on the comparison.
- **"Log out everywhere"** — every token embeds a `sessionVersion` number. Bumping that
  counter (stored in Netlify Blobs) instantly invalidates every previously issued
  token without needing to track individual sessions.
- **Rate limiting** — 5 failed attempts per IP per 15-minute window, tracked in Netlify
  Blobs, with `Retry-After` returned on a 429.
- **CSRF** — every state-changing function checks `isSameOrigin(request)` before doing
  anything, since the `/api/*` redirect (see below) is what makes the session cookie
  same-origin in the first place.

## Why `/api/*` and not `/.netlify/functions/*`

`netlify.toml` redirects `/api/auth/login` → `/.netlify/functions/auth-login`, etc.,
rather than calling the Netlify function paths directly:

```toml
[[redirects]]
  from = "/api/auth/login"
  to = "/.netlify/functions/auth-login"
  status = 200
```

Keeping the path under `/api/*` keeps every request same-origin from the browser's
point of view, which is what allows the `SameSite=Strict` session cookie to work at
all — a cross-origin call to the raw Netlify Functions domain wouldn't carry it.

## Security headers

`netlify.toml` sets a full header set on every route: a Content Security Policy scoped
to only the origins actually used (`self` plus EmailJS, since that's the one service
still called directly from the browser with a public, rate-limited key), HSTS,
`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and a locked-down
`Permissions-Policy` disabling camera/mic/geolocation/payment access the site never
needs.

## Structure

```
ryxvoid-portfolio/
├── App.tsx                    # Root component — routing between sections, admin gating
├── config.ts                   # Client-safe config only (see note above)
├── types.ts                     # Shared TypeScript types (Project, ContentBlock, etc.)
├── components/
│   ├── Layout.tsx                # Navbar / page chrome
│   ├── Pages.tsx                  # Home, About, Skills/Education, Contact/Guestbook sections
│   ├── Showcase.tsx                # Projects / certificates / blog — shared card + detail-view renderer
│   ├── Admin.tsx                    # Admin login form + CMS panel
│   ├── DataContext.tsx               # Fetches/caches site content from /api/data
│   ├── Terminal.tsx                   # Hidden interactive terminal easter egg (leads to admin login)
│   ├── ProfileCard.tsx, SpotlightCard.tsx, StarBorder.tsx   # Reusable UI primitives
│   └── Backgrounds.tsx, Threads.tsx, LightPillar.tsx, Magnet.tsx  # OGL/WebGL/GSAP visual effects
├── netlify/
│   └── functions/
│       ├── _lib/
│       │   ├── password.mjs          # scrypt hash/verify
│       │   ├── session.mjs             # HMAC session tokens, same-origin check
│       │   └── security-store.mjs       # Netlify Blobs — rate limiting, login log, session version
│       ├── auth-login.mjs, auth-logout.mjs, auth-status.mjs
│       ├── data-get.mjs, data-save.mjs      # Read/write site content (JSONBin), auth-gated on save
│       ├── messages-get.mjs, contact-submit.mjs   # Guestbook / contact form
│       ├── upload-image.mjs                        # Proxies image uploads to ImgBB
│       └── security-log.mjs, security-revoke.mjs     # Admin security dashboard
├── scripts/
│   └── hash-password.mjs        # CLI: generate an ADMIN_PASSWORD_HASH value
└── netlify.toml                  # Redirects, security headers, build config
```

### Content model

Projects, certificates, and blog posts all share one shape (`Project` in `types.ts`)
with a `category` field distinguishing them, and a `contentBlocks` array (paragraph,
heading, image, code, etc.) that `Showcase.tsx` renders generically for both project
case-studies and blog articles. Adding a new HTB writeup or a new project doesn't
require touching component code — it's a content entry made through the admin panel,
saved via `POST /api/data/save`, and re-rendered by the same detail view either type
uses.

## Local development

```bash
git clone https://github.com/Ryx13/ryxvoid-portfolio.git
cd ryxvoid-portfolio
npm install
```

Client-side env (`.env` — only the EmailJS public key, per the note above):

```bash
VITE_EMAILJS_PUBLIC_KEY=...
VITE_EMAILJS_TEMPLATE_ID=...
VITE_EMAILJS_SERVICE_ID=...
```

The Netlify Functions need their own environment variables, which only make sense in a
Netlify context (they read `process.env` at runtime, and several depend on Netlify
Blobs). To run the full stack — including admin login and the CMS — locally:

```bash
npm install -g netlify-cli
netlify dev
```

Set these in the Netlify site dashboard (Site settings → Environment variables) or in
a local `.env` picked up by `netlify dev`:

```bash
ADMIN_USERNAME=...
ADMIN_PASSWORD_HASH=...     # generate with: npm run hash-password "YourPassword"
SESSION_SECRET=...           # any long random string, e.g. `openssl rand -hex 32`
JSONBIN_BIN_ID=...
JSONBIN_ACCESS_KEY=...
IMGBB_API_KEY=...
```

Without `netlify dev`, `npm run dev` (plain Vite) still serves the public site fine —
you just won't have working `/api/*` calls, so the admin panel and content loading will
fail against a local backend (they'll work against the deployed API if you point
`config.ts` at it, but that's not the intended local setup).

## Deployment

The site deploys to Netlify directly from this repo (`netlify.toml` defines the build:
`npm run build`, publish `dist`, functions directory `netlify/functions`). Push to the
connected branch and Netlify handles the build, function bundling (`esbuild`), and
header/redirect application automatically. The only manual step post-deploy is setting
the environment variables above in the Netlify dashboard — none of them are ever
committed to the repo.

## Author

Ryan Dube — [ryxvoid.xyz](https://ryxvoid.xyz) · [linkedin.com/in/ryxvoid](https://linkedin.com/in/ryxvoid)
