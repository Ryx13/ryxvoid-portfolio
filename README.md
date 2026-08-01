# ryxvoid.xyz — Personal Portfolio

> **Ryan Dube** | Offensive Security · Penetration Testing · BSc Computer Science @ Wits

[![Netlify Status](https://api.netlify.com/api/v1/badges/your-badge-id/deploy-status)](https://ryxvoid.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

---

## Overview

This is the source code for [ryxvoid.xyz](https://ryxvoid.xyz) — a production portfolio website built with React, TypeScript, and Vite. It features a dark hacker aesthetic, GSAP-powered animations, a hidden terminal interface, and a password-protected admin panel for live content management.

The site showcases certifications (eJPT, ICCA, ISC2 CC), projects, blog writeups, and professional experience — built to represent an offensive security professional's personal brand.

---

## Features

- **Animated landing page** with a GSAP-powered letter-by-letter title reveal and interactive thread background
- **Capabilities section** with tabbed interface: Skills, Experience, Education, and Services
- **Showcase section** displaying projects, certificates, and blog posts with a full detail view
- **Contact form** integrated with EmailJS for direct message delivery
- **Hidden terminal** accessible via a keyboard shortcut in the navbar — type `admin` to trigger authentication
- **Admin panel** (`AdminOS`) — a password-protected CMS dashboard to edit all content live, including blog posts with rich content blocks (text, headers, code, images, lists)
- **JSONBin cloud sync** — optional, admin changes persist across sessions
- **Security-first build** — no secrets in source code, Netlify security headers, CSP enforced

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build Tool | Vite 6 |
| Animations | GSAP 3 + Framer Motion |
| Styling | Tailwind CSS (via CDN in index.html) |
| Icons | Lucide React |
| 3D / Canvas | OGL (Threads background) |
| Email | EmailJS |
| Image Upload | ImgBB API |
| Data Persistence | JSONBin.io |
| Deployment | Netlify |

---

## Project Structure

```
ryxvoid-portfolio/
├── components/
│   ├── Admin.tsx          # Admin panel CMS + login
│   ├── Backgrounds.tsx    # CircuitBoard, CyberGrid SVG backgrounds
│   ├── BlurText.tsx       # Blur animation text component
│   ├── DataContext.tsx    # Global state + JSONBin sync
│   ├── Layout.tsx         # Navbar + CipherTitle component
│   ├── LightPillar.tsx    # Decorative light beam component
│   ├── Magnet.tsx         # Magnetic hover interaction
│   ├── Pages.tsx          # All page sections (Home, About, Capabilities, Contact)
│   ├── ProfileCard.tsx    # Tilt-effect profile card
│   ├── Showcase.tsx       # Project/cert/blog grid + detail view
│   ├── SpotlightCard.tsx  # Mouse-tracking spotlight card effect
│   ├── StarBorder.tsx     # Animated star border component
│   ├── Terminal.tsx       # Hidden terminal modal
│   ├── Threads.tsx        # OGL-powered animated thread background
│   └── Workflow.tsx       # Methodology workflow section
├── config.ts              # Environment variable config (NO hardcoded secrets)
├── types.ts               # TypeScript type definitions
├── App.tsx                # Root component + routing logic
├── index.tsx              # Entry point
├── index.html             # HTML shell + Tailwind CDN
├── vite.config.ts         # Vite config with chunk splitting
├── netlify.toml           # Netlify build config + security headers
└── .gitignore             # Excludes .env files and node_modules
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
git clone https://github.com/Ryx13/ryxvoid-portfolio.git
cd ryxvoid-portfolio
npm install
```

### Environment Variables

**Never commit secrets.** Create a `.env.local` file in the project root (it is gitignored):

```env
# JSONBin — for admin panel cloud persistence (optional, site works without it)
VITE_JSONBIN_API_KEY=your_jsonbin_master_key
VITE_JSONBIN_ACCESS_KEY=your_jsonbin_access_key
VITE_JSONBIN_BIN_ID=your_bin_id

# ImgBB — for image uploads in admin panel
VITE_IMGBB_API_KEY=your_imgbb_api_key

# EmailJS — for contact form
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_SERVICE_ID=your_service_id

# Admin panel password (SHA-256 hash of your chosen password)
# Generate at: https://emn178.github.io/online-tools/sha256.html
VITE_ADMIN_PASSWORD_HASH=your_sha256_hash_here
```

For **Netlify deployment**, add these same variables under:
`Site Settings → Environment Variables`

### Development

```bash
npm run dev
# Runs on http://localhost:3000
```

### Production Build

```bash
npm run build
# Output in /dist
npm run preview
# Preview production build locally
```

---

## Deployment (Netlify)

1. Push to GitHub
2. Connect repo to Netlify
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add all environment variables under Site Settings → Environment Variables
6. Deploy — the `netlify.toml` handles routing and security headers automatically

---

## Admin Panel

The admin panel allows live editing of all site content without touching the code.

### Access

1. On the live site, press any key while focused on the navbar — a terminal modal will appear
2. Type `admin` and press Enter
3. Enter your admin credentials:
   - **Identifier:** `void`
   - **Access Token:** your chosen password (the SHA-256 hash is stored in `VITE_ADMIN_PASSWORD_HASH`)

### Capabilities

| Section | What you can edit |
|---|---|
| Home | Badge, titles, rotating roles, social links, resume URL |
| About | Bio, stats, avatar, quote, current focus |
| Skills | Add/remove/edit tech skills with Lucide icons |
| Services | Offering titles, descriptions, icons |
| Experience | Job roles, companies, descriptions, tech tags, logos |
| Education | Degrees, institutions, years, status |
| Projects | Full rich-content project pages with images, code blocks, tags |
| Certificates | Cert details, thumbnails, descriptions |
| Blog / Articles | Full article writing with text, headers, code, images, lists |
| Messages | Inbox for contact form submissions |

### Setting a New Admin Password

1. Go to [SHA-256 generator](https://emn178.github.io/online-tools/sha256.html)
2. Type your chosen password and copy the hash
3. Set `VITE_ADMIN_PASSWORD_HASH=<your_hash>` in Netlify environment variables
4. Redeploy

---

## Security

This project follows security best practices:

- **No secrets in source code** — all API keys and credentials use environment variables (`VITE_*` prefix)
- **Password hashed** — admin password stored as SHA-256 hash, never in plaintext
- **Netlify security headers** — X-Frame-Options, CSP, HSTS, X-Content-Type-Options, Referrer-Policy
- **Content Security Policy** — restricts script sources, prevents XSS
- **`.env` files gitignored** — cannot be accidentally committed
- **No guestbook** — removed to prevent spam, injection, and reputational risk

---

## Customisation

All site content lives in `components/DataContext.tsx` under the `INITIAL_*` constants. Edit these directly for code-level changes, or use the admin panel for live updates.

To update your HTB profile URL, GitHub, LinkedIn, or email — edit `INITIAL_HOME` in `DataContext.tsx` or use the admin panel → Home Section.

---

## Licence

MIT — feel free to fork and build your own portfolio. If you do, please remove my personal content and replace it with your own.

---

*Built by Ryan Dube | ryxvoid.xyz*
