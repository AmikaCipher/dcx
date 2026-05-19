# Deploy to Cloudflare Pages

Step-by-step guide to deploy the DCX System marketing site to production on **Cloudflare Pages**.

**Related docs**

| Doc | Use for |
|-----|---------|
| [CONFIGURATION.md](CONFIGURATION.md) | Every environment variable, contact form, Resend, Turnstile, local dev |
| [.env.example](../.env.example) | Build-time variables (Astro) |
| [.dev.vars.example](../.dev.vars.example) | Local Wrangler only (not used in production dashboard) |
| [wrangler.toml](../wrangler.toml) | Project name (`dcx-system`) and output directory (`dist`) |

---

## What gets deployed

```text
Git push (or manual deploy)
    │
    ▼
Cloudflare Pages build: npm run build  →  dist/  (static HTML, assets, _headers, _redirects)
    │
    ▼
Cloudflare Pages Functions: functions/  (e.g. POST /api/contact, /api/preview)
    │
    ▼
https://dcxsystem.com  (custom domain)
```

- **Site:** Astro static output in `dist/`
- **API:** `functions/` runs on the same Pages project (no separate Worker)
- **CMS content:** Fetched from Sanity at **build time** (not on every request)
- **Sanity Studio:** Deployed separately — see [Sanity Studio](#sanity-studio)

---

## Prerequisites

Before your first production deploy:

1. **Git repository** with this project pushed to GitHub or GitLab
2. **Sanity project** with published `siteContent` and blog posts
3. **Sanity API tokens** — at minimum a **Viewer** token for builds; **Editor** token if the contact form saves to CMS
4. **Cloudflare account** with access to Workers & Pages
5. **Domain** (e.g. `dcxsystem.com`) — ideally on Cloudflare DNS
6. **Optional:** [Resend](https://resend.com) account with verified sending domain (contact email notifications)
7. **Optional:** [Cloudflare Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile) keys (anti-spam on the form)

---

## 1. Create the Pages project

1. Open [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create**
2. Choose **Pages** → **Connect to Git**
3. Authorize and select this repository
4. Configure the build:

| Setting | Value |
|---------|--------|
| **Production branch** | `master` (or your main branch) |
| **Framework preset** | None (or Astro if offered) |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |
| **Root directory** | `/` (leave empty if the repo root is the app) |

5. Under **Environment variables** (you can add more before the first deploy completes), set at least:

   | Variable | Value |
   |----------|--------|
   | `NODE_VERSION` | `22` |

   The app requires Node **≥ 22.12.0** (see `package.json` → `engines`).

6. Click **Save and Deploy**

The project name in [wrangler.toml](../wrangler.toml) is `dcx-system`. Cloudflare may use a similar name for `*.pages.dev` URLs.

---

## 2. Environment variables

Go to **Workers & Pages** → your project → **Settings** → **Environment variables**.

Configure **Production** (and **Preview** if you use branch previews). Mark secrets as **encrypted**.

### Build-time (required for Sanity content)

Used when Cloudflare runs `npm run build`:

| Variable | Example | Notes |
|----------|---------|--------|
| `PUBLIC_SITE_URL` | `https://dcxsystem.com` | Canonical URL for SEO |
| `PUBLIC_CMS_PROVIDER` | `sanity` | Must be `sanity` in production (not `local`) |
| `PUBLIC_SANITY_PROJECT_ID` | *(from sanity.io/manage)* | |
| `PUBLIC_SANITY_DATASET` | `production` | |
| `SANITY_API_READ_TOKEN` | *(Viewer token)* | Fetches published content at build |

If these are missing or wrong, the build may succeed but pages can be empty or insights may be missing.

### Runtime (Cloudflare Pages Functions)

Used by `functions/api/contact.ts` and preview routes on each request:

| Variable | Required when | Notes |
|----------|----------------|-------|
| `PUBLIC_SANITY_PROJECT_ID` | Contact + CMS | Same as build |
| `PUBLIC_SANITY_DATASET` | Contact + CMS | Same as build |
| `SANITY_API_READ_TOKEN` | Contact form | Loads form settings from Sanity |
| `SANITY_API_WRITE_TOKEN` | Saving inquiries to CMS | **Editor** token |
| `SANITY_API_PREVIEW_TOKEN` | Alternative to write token | Local dev fallback only |
| `CONTACT_FALLBACK_RECIPIENT` | Fallback | If Studio has no recipient yet |
| `RESEND_API_KEY` | Email notifications | From Resend dashboard |
| `CONTACT_FROM_EMAIL` | Email notifications | Must use a **verified** Resend domain |
| `PUBLIC_TURNSTILE_SITE_KEY` | Turnstile enabled in Studio | Public site key |
| `TURNSTILE_SECRET_KEY` | Turnstile enabled in Studio | Server secret |
| `SANITY_PREVIEW_SECRET` | Draft preview URLs | For `/api/preview` |

**Minimum — contact form saves to Sanity only (no email):**

- All Sanity variables above including `SANITY_API_WRITE_TOKEN`
- In Studio: **Save submissions in CMS** = on, **Send email notification** = off

**Minimum — email notifications:**

- Everything above, plus `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and at least one **Recipient email** in Sanity (Homepage → Contact)

Full descriptions: [CONFIGURATION.md → Runtime environment](CONFIGURATION.md#runtime-environment-cloudflare-pages).

After changing variables, trigger a new deployment (**Deployments** → **Retry deployment** on the latest build, or push a commit).

---

## 3. Custom domain

1. **Workers & Pages** → your project → **Custom domains** → **Set up a custom domain**
2. Add `dcxsystem.com` and `www.dcxsystem.com` if needed
3. If the zone is on Cloudflare, DNS records are added automatically
4. Wait until SSL status is **Active**
5. Confirm `PUBLIC_SITE_URL` matches the primary domain (no trailing slash)

Legacy Thai URLs are redirected via [public/_redirects](../public/_redirects) (`/th` → `/`).

---

## 4. Sanity Studio

The marketing site and Studio are separate deployments.

```bash
# From repo root — ensure sanity/.env has SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET
npm run studio:deploy
```

Or from `sanity/`:

```bash
cd sanity
npm run deploy
```

After schema or default copy changes:

```bash
npm run seed:content   # requires SANITY_API_WRITE_TOKEN in local .env
```

Studio URL is configured in the Sanity project (e.g. `dcx-system.sanity.studio`).

---

## 5. Post-deploy checks

Run through this list on the **production URL** (not only localhost):

| Check | How |
|-------|-----|
| Homepage loads | Open `/` — sections and copy from Sanity |
| Insights | Open `/insights` and one article URL |
| Contact form | Submit test inquiry at `/#contact` |
| API response | DevTools → Network → `POST /api/contact` → `200` and `{ "ok": true }` |
| CMS submission | Sanity Studio → **Form submissions** |
| Email (if enabled) | Inbox + [Resend logs](https://resend.com) — domain must be verified |
| Security headers | Response headers from `public/_headers` (e.g. `X-Frame-Options`) |

**Contact endpoint:** `https://<your-domain>/api/contact`

Common failures: [CONFIGURATION.md → Troubleshooting](CONFIGURATION.md#troubleshooting).

---

## 6. Rebuild when CMS content changes

The site is **static**. New or updated Sanity posts do not appear until Cloudflare runs `npm run build` again.

**Options:**

1. **Manual:** Cloudflare → **Deployments** → **Retry deployment**
2. **Git:** Push any commit to the production branch
3. **Automated:** Sanity webhook or Cloudflare **Deploy hooks** → trigger a new build when documents are published

Until you set up (3), editors must ask for a redeploy after publishing new insights posts.

---

## Deploy without Git (optional)

For one-off uploads from your machine:

```bash
npm install
npm run build
npx wrangler login
npx wrangler pages deploy dist --project-name=dcx-system
```

Environment variables must still be set in the Cloudflare dashboard; CLI deploy does not replace dashboard config for ongoing production use.

Local full-stack testing (static + Functions):

```bash
cp .dev.vars.example .dev.vars   # fill secrets locally
npm run pages:dev                # http://localhost:8788
```

---

## Production checklist

Copy before go-live:

- [ ] Git connected; build command `npm run build`, output `dist`
- [ ] `NODE_VERSION=22` set in Cloudflare
- [ ] `PUBLIC_CMS_PROVIDER=sanity`
- [ ] Build vars: `PUBLIC_SITE_URL`, Sanity project/dataset, `SANITY_API_READ_TOKEN`
- [ ] Runtime vars: `SANITY_API_WRITE_TOKEN` (and Resend if email is on)
- [ ] Contact settings in Sanity Studio (recipients, CMS/email toggles)
- [ ] Resend domain verified and `CONTACT_FROM_EMAIL` uses that domain
- [ ] Custom domain attached and SSL active
- [ ] Test contact form on production domain
- [ ] Plan for rebuilds after new blog posts (manual or webhook)

---

## Quick reference

| Item | Value |
|------|--------|
| Build command | `npm run build` |
| Output directory | `dist` |
| Pages project name | `dcx-system` (see `wrangler.toml`) |
| Functions directory | `functions/` |
| Production URL | `https://dcxsystem.com` (configure in dashboard) |
