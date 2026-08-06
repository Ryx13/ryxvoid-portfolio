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
- **JSONBin.io** as the content store (projects, certificates, blog posts, guestbook
  messages)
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

The browser never sees the JSONBin key or the ImgBB key — those exist only as
server-side environment variables the functions read at runtime. `config.ts` documents
this explicitly and is the one place client-side env vars are allowed to live,
specifically so it's obvious at a glance what's safe to expose and what isn't:

```ts
// IMPORTANT: Nothing in this file is secret. Any variable read via
// import.meta.env.VITE_* is bundled directly into the JS shipped to
// every visitor's browser — so real secrets are NEVER kept here.
```

`netlify.toml` redirects `/api/data` → `/.netlify/functions/data-get`, `/api/contact`
→ `/.netlify/functions/contact-submit`, and so on, rather than the browser calling the
Netlify function paths directly — keeping every request under `/api/*` keeps it
same-origin, which matters for cookie-based logic used elsewhere on the site.

## Security headers

`netlify.toml` sets a full header set on every route: a Content Security Policy scoped
to only the origins actually used (`self` plus EmailJS, since that's the one service
still called directly from the browser with a public, rate-limited key), HSTS,
`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and a locked-down
`Permissions-Policy` disabling camera/mic/geolocation/payment access the site never
needs.

```
Content-Security-Policy = "default-src 'self'; script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; ...
  connect-src 'self' https://api.emailjs.com; object-src 'none'; frame-ancestors 'none';"
```

## Structure

```
ryxvoid-portfolio/
├── App.tsx                    # Root component — routing between sections
├── config.ts                   # Client-safe config only (see note above)
├── types.ts                     # Shared TypeScript types (Project, ContentBlock, etc.)
├── components/
│   ├── Layout.tsx                # Navbar / page chrome
│   ├── Pages.tsx                  # Home, About, Skills/Education, Contact/Guestbook sections
│   ├── Showcase.tsx                # Projects / certificates / blog — shared card + detail-view renderer
│   ├── DataContext.tsx              # Fetches/caches site content from /api/data
│   ├── Terminal.tsx                  # Hidden interactive terminal easter egg
│   ├── ProfileCard.tsx, SpotlightCard.tsx, StarBorder.tsx   # Reusable UI primitives
│   └── Backgrounds.tsx, Threads.tsx, LightPillar.tsx, Magnet.tsx  # OGL/WebGL/GSAP visual effects
├── netlify/
│   └── functions/
│       ├── data-get.mjs, data-save.mjs           # Read/write site content (JSONBin)
│       ├── messages-get.mjs, contact-submit.mjs    # Guestbook / contact form
│       └── upload-image.mjs                          # Proxies image uploads to ImgBB
└── netlify.toml                  # Redirects, security headers, build config
```

### Content model

Projects, certificates, and blog posts all share one shape (`Project` in `types.ts`)
with a `category` field distinguishing them, and a `contentBlocks` array (paragraph,
heading, image, code, etc.) that `Showcase.tsx` renders generically for both project
case-studies and blog articles. The same detail-view component handles an HTB writeup
and a project case study identically — the only difference is which content blocks are
in the array.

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
Netlify context (they read `process.env` at runtime). To run the full stack locally,
including working `/api/*` calls:

```bash
npm install -g netlify-cli
netlify dev
```

Set these in the Netlify site dashboard (Site settings → Environment variables) or in
a local `.env` picked up by `netlify dev`:

```bash
JSONBIN_BIN_ID=...
JSONBIN_ACCESS_KEY=...
IMGBB_API_KEY=...
```

Without `netlify dev`, `npm run dev` (plain Vite) still serves the public site fine —
you just won't have working `/api/*` calls locally.

## Deployment

The site deploys to Netlify directly from this repo (`netlify.toml` defines the build:
`npm run build`, publish `dist`, functions directory `netlify/functions`). Push to the
connected branch and Netlify handles the build, function bundling (`esbuild`), and
header/redirect application automatically. The only manual step post-deploy is setting
the environment variables above in the Netlify dashboard — none of them are ever
committed to the repo.

## Author

Ryan Dube — [ryxvoid.xyz](https://ryxvoid.xyz) · [linkedin.com/in/ryxvoid](https://linkedin.com/in/ryxvoid)
