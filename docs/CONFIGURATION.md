# DCX System — Configuration guide

This document lists every setting needed to run the site, CMS, and contact form. Use it when onboarding, deploying, or debugging.

**Quick links**

| Topic | Where to configure |
|--------|-------------------|
| **Production deploy** | [DEPLOY.md](DEPLOY.md) — Cloudflare Pages step-by-step |
| Site & CMS (build) | `.env` → see [Environment variables](#environment-variables-root-env) |
| Contact form (runtime) | Cloudflare Pages env + [Sanity Studio](#sanity-studio-contact-form) |
| Local contact API | `.dev.vars` + [Local development](#local-development-contact-form) |

---

## Architecture overview

```text
Browser (homepage #contact)
    │  POST /api/contact  (JSON)
    ▼
Cloudflare Pages Function  →  functions/api/contact.ts
    ├── Read form rules     →  Sanity (siteContent home → contact.formSettings)
    ├── Anti-spam           →  honeypot, min submit time, Turnstile (optional)
    ├── Save inquiry        →  Sanity document type `contactSubmission`
    └── Send notification   →  Resend API (optional)
```

- **Astro** builds static HTML to `dist/`.
- **Pages Functions** in `functions/` only run on Cloudflare Pages (or Wrangler locally).
- **`npm run dev` (port 4321)** does not run Functions by itself; it proxies `/api/contact` to port 8788 when Wrangler is running.

---

## Environment variables (root `.env`)

Copy from `.env.example`. Variables used at **build time** (Astro) are read when you run `npm run build` or `npm run dev`.

### Site

| Variable | Required | Description |
|----------|----------|-------------|
| `PUBLIC_SITE_URL` | Recommended | Canonical URL, e.g. `https://dcxsystem.com` |

### CMS provider

| Variable | Required | Description |
|----------|----------|-------------|
| `PUBLIC_CMS_PROVIDER` | Yes | `sanity` or `local` (markdown). Production uses `sanity`. |

### Sanity (content & build)

| Variable | Required | Description |
|----------|----------|-------------|
| `PUBLIC_SANITY_PROJECT_ID` | If sanity | Project ID from [sanity.io/manage](https://sanity.io/manage) |
| `PUBLIC_SANITY_DATASET` | If sanity | Usually `production` |
| `SANITY_API_READ_TOKEN` | If sanity | **Viewer** token — fetch published content at build time |
| `SANITY_API_WRITE_TOKEN` | For seeds | **Editor** token — `npm run seed:content`, `seed:posts`, `cms:cleanup` |
| `SANITY_API_PREVIEW_TOKEN` | For preview | **Editor** token — draft preview routes; can substitute write token locally for form CMS saves |
| `SANITY_PREVIEW_SECRET` | For preview | Shared secret for `/api/preview?secret=…` |

### Sanity Studio (`sanity/.env`)

| Variable | Description |
|----------|-------------|
| `SANITY_STUDIO_PROJECT_ID` | Same as `PUBLIC_SANITY_PROJECT_ID` |
| `SANITY_STUDIO_DATASET` | Same as `PUBLIC_SANITY_DATASET` |
| `SANITY_STUDIO_PREVIEW_URL` | Local site URL for preview links, default `http://localhost:4321` |

Run Studio: `npm run studio` → typically `http://localhost:3333`.

### Empty CMS fields (no en.json fallback)

When `PUBLIC_CMS_PROVIDER=sanity`, the live site uses **only what is published in Sanity**. Cleared or empty fields stay empty — the site does **not** show text from `src/i18n/locales/en.json`.

- `en.json` is for **`npm run seed:content`** and **`PUBLIC_CMS_PROVIDER=local`** only.
- After seeding, edit copy in Studio; leave a field empty to hide that text on the site.
- Logo image still falls back to `/logo.png` if no CMS image is uploaded.

### Logo (header & footer)

**Path:** Site content → English → **Global** → **Brand** → **Logo image**

Upload a square image (PNG/WebP, min. ~80×80px). It appears in the navbar and footer. **Logo alt text** is used for accessibility.

**Favicon** — browser tab icon (32×32 or larger PNG/WebP). If empty, uses `/favicon.svg`, then the header logo.

If logo is empty, the site uses `/public/logo.png` (also set as `brand.logoSrc` in `src/i18n/locales/en.json` for local/seed mode).

After changing the logo, restart `npm run dev` or run `npm run build` so Astro picks up the new CDN URL.

---

## Contact form

### What happens on submit

1. Client validates required fields and sends JSON to `POST /api/contact`.
2. Server loads **Form delivery & spam protection** from Sanity (`siteContent` → page **home** → `contact.formSettings`).
3. Spam checks: honeypot field `website`, minimum time on page, Cloudflare Turnstile (if enabled and keys present).
4. If **Save submissions in CMS** is on → creates a read-only `contactSubmission` document in Sanity.
5. If **Send email notification** is on and Resend is configured → sends email to all **Recipient emails** (one or more).

Success if at least one delivery path works (CMS and/or email). If email fails but CMS succeeds, the user still sees success with a note that email was not sent.

### Sanity Studio (contact form)

**Path:** Site content → English → **Homepage** → **Contact**

| Field group | Purpose |
|-------------|---------|
| **Form delivery & spam protection** | `recipientEmails` (array), `subjectPrefix`, toggles for CMS / email / honeypot / Turnstile, `minSubmitSeconds` |
| **Form feedback messages** | Success, error, sending, spam, and dev hints shown in the UI |
| **Form labels / industries** | Copy on the form |

**Form submissions (inquiries):** Studio sidebar → **Form submissions** — read-only list of received inquiries (newest first). Delete entries here if needed (e.g. GDPR).

After changing schema or default copy, run:

```bash
npm run seed:content
```

(requires `SANITY_API_WRITE_TOKEN`) to push `formSettings` from `src/i18n/locales/en.json` into the home document.

### Runtime environment (Cloudflare Pages)

Set in **Cloudflare dashboard → Workers & Pages → your project → Settings → Environment variables** (Production and Preview).

| Variable | Required for | Description |
|----------|----------------|-------------|
| `PUBLIC_SANITY_PROJECT_ID` | CMS read + save | Same as build |
| `PUBLIC_SANITY_DATASET` | CMS read + save | Usually `production` |
| `SANITY_API_READ_TOKEN` | Form settings | Loads `formSettings` from Sanity on each submit |
| `SANITY_API_WRITE_TOKEN` | CMS save | **Editor** token to create `contactSubmission` documents |
| `SANITY_API_PREVIEW_TOKEN` | CMS save (alt) | Local dev fallback if write token not set |
| `CONTACT_FALLBACK_RECIPIENT` | Fallback | Used if Sanity settings document is missing |
| `RESEND_API_KEY` | Email | API key from [resend.com](https://resend.com) |
| `CONTACT_FROM_EMAIL` | Email | Verified sender, e.g. `DCX System <noreply@dcxsystem.com>` |
| `PUBLIC_TURNSTILE_SITE_KEY` | Turnstile UI | Site key (public) |
| `TURNSTILE_SECRET_KEY` | Turnstile verify | Secret key (server only) |

**Minimum to save inquiries in CMS only (no email):**

- `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`
- `SANITY_API_READ_TOKEN`, `SANITY_API_WRITE_TOKEN` (or preview token)
- In Studio: **Save submissions in CMS** = on, **Send email notification** = off

**Minimum for email notifications:**

- All of the above, plus `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and at least one **Recipient email** in Sanity

### Cloudflare Turnstile (optional)

1. Create a widget: [Cloudflare Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile).
2. Add `PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` to Cloudflare (and `.dev.vars` locally).
3. In Sanity → Contact → enable **Cloudflare Turnstile**.

Turnstile is only enforced when **both** keys exist **and** the CMS toggle is on. Without keys, the widget is hidden and verification is skipped.

### Resend (email)

1. Create account and verify your sending domain.
2. Create API key → `RESEND_API_KEY`.
3. Set `CONTACT_FROM_EMAIL` to an address on that verified domain.
4. Add one or more **Recipient emails** in Sanity (each address on its own row).

---

## Local development (contact form)

The contact API is **not** part of Astro’s dev server. Use two terminals:

### Terminal 1 — API (Wrangler)

```bash
cp .dev.vars.example .dev.vars
# Fill from your .env (see .dev.vars.example)

npm run pages:dev
```

This runs `npm run build` then `wrangler pages dev dist` on **http://localhost:8788** with Functions + `.dev.vars`.

### Terminal 2 — Frontend (Astro)

```bash
npm run dev
```

Open **http://localhost:4321**. Vite proxies `POST /api/contact` → `http://127.0.0.1:8788`.

| URL | Use |
|-----|-----|
| `http://localhost:4321` | Normal UI development (recommended) |
| `http://localhost:8788` | Full stack without proxy (static build + API) |

If you only run `npm run dev` and see *“Contact service is not running…”*, start `npm run pages:dev` in another terminal.

### `.dev.vars` (local only, gitignored)

Copy `.dev.vars.example` → `.dev.vars`. Wrangler loads this automatically. Do not commit it.

---

## Deploy (Cloudflare Pages)

See **[DEPLOY.md](DEPLOY.md)** for the full production guide:

- Connect Git and build settings (`npm run build` → `dist`)
- Build-time vs runtime environment variables
- Custom domain and SSL
- Sanity Studio deploy
- Post-deploy checklist and rebuilds after new CMS posts

Quick summary: add all [runtime variables](#runtime-environment-cloudflare-pages) in the Cloudflare dashboard, then deploy. Form endpoint: `https://<your-domain>/api/contact`. Project name and output dir: `wrangler.toml`.

---

## Commands reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Astro dev server (:4321); proxies contact API if Wrangler is up |
| `npm run pages:dev` | Build + Wrangler Pages dev (:8788) with Functions |
| `npm run build` | Production static build → `dist/` |
| `npm run studio` | Sanity Studio |
| `npm run seed:content` | Push locale copy into Sanity siteContent docs |
| `npm run seed:posts` | Seed blog posts (EN) |

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|----------------|-----|
| Generic “could not send” on :4321 | Wrangler not running | Run `npm run pages:dev` |
| “Contact service is not running” | Proxy target down | Start Wrangler on 8788 |
| `cms_not_configured` | No write/preview token in env | Add `SANITY_API_WRITE_TOKEN` or preview token to Cloudflare / `.dev.vars` |
| `not_configured` | No Sanity settings + no fallback | Set recipient in Studio or `CONTACT_FALLBACK_RECIPIENT` |
| Spam / Turnstile message | Bot checks failed | Wait a few seconds; complete Turnstile; don’t fill honeypot |
| Success but no email | Resend not set or domain | Add Resend keys; check Resend dashboard logs |
| Success but no CMS row | Write token or schema | Add write token; deploy Studio schema; check **Form submissions** |
| Wrangler error about `wrangler.json` | Stale `.wrangler/deploy` | Delete `.wrangler/` folder and retry `pages:dev` |
| New blog posts 404 locally | Static `getStaticPaths` | Restart `npm run dev` or rebuild after new posts |

---

## Security notes

- Never prefix secrets with `PUBLIC_` (except Turnstile **site** key).
- `SANITY_API_WRITE_TOKEN` and `RESEND_API_KEY` only on the server (Cloudflare / `.dev.vars`).
- Honeypot field name: `website` (hidden in UI).
- Recipient email is always taken from Sanity (or server fallback), never from the form body.

---

## Related files

| File | Role |
|------|------|
| `functions/api/contact.ts` | Contact API handler |
| `functions/lib/contact*.ts` | Validation, Sanity, email, spam |
| `sanity/schemas/documents/contactSubmission.ts` | CMS submission document |
| `sanity/schemas/objects/contactFormSettings.ts` | Form settings object |
| `src/components/sections/Contact.astro` | Form UI + client submit |
| `.env.example` | Build-time env template |
| `.dev.vars.example` | Local Wrangler env template |
