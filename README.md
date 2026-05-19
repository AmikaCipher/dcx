# DCX System

Marketing site for DCX System — **Astro 6** (static) + **Tailwind CSS** + **Sanity CMS**, deployed to **Cloudflare Pages**.

## Quick start

```bash
npm install
cp .env.example .env
# Fill Sanity project ID and tokens (see docs/CONFIGURATION.md)

npm run dev          # Site at http://localhost:4321
npm run studio       # Sanity Studio (separate terminal)
```

## Documentation

| Guide | Contents |
|-------|----------|
| **[docs/DEPLOY.md](docs/DEPLOY.md)** | Deploy to Cloudflare Pages (Git, env vars, domain, checklist) |
| **[docs/CONFIGURATION.md](docs/CONFIGURATION.md)** | All env vars, contact form, Resend, Turnstile, Cloudflare, local dev (two terminals), troubleshooting |
| [.env.example](.env.example) | Build-time / Astro environment template |
| [.dev.vars.example](.dev.vars.example) | Local Wrangler template for `/api/contact` |

**Contact form locally:** needs `npm run pages:dev` (API on :8788) **and** `npm run dev` (UI on :4321). Details in [CONFIGURATION.md → Local development](docs/CONFIGURATION.md#local-development-contact-form).

## Commands

| Command | Action |
|---------|--------|
| `npm run dev` | Astro dev server at `http://localhost:4321` |
| `npm run pages:dev` | Build + Wrangler Pages dev at `http://localhost:8788` (contact API) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview static build |
| `npm run studio` | Sanity Studio |
| `npm run seed:content` | Import site copy from `src/i18n/locales/*.json` into Sanity |
| `npm run seed:posts` | Seed sample blog posts (EN) |

## Project structure

```text
/
├── src/                 # Astro pages, components, i18n
├── sanity/              # Sanity Studio schemas
├── functions/           # Cloudflare Pages Functions (/api/contact, preview)
├── docs/                # Configuration & ops guides
├── scripts/             # Seed and maintenance scripts
├── dist/                # Build output (deploy this + functions/)
└── wrangler.toml        # Cloudflare Pages settings
```

## Deploy

Production hosting is **Cloudflare Pages** (build `npm run build`, output `dist`, Functions in `functions/`).

See **[docs/DEPLOY.md](docs/DEPLOY.md)** for the full step-by-step guide (Git connect, environment variables, custom domain, post-deploy checks).

Environment variable reference: [docs/CONFIGURATION.md](docs/CONFIGURATION.md#runtime-environment-cloudflare-pages).
