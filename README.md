# Alayah Production website

Next.js 16 (App Router, Cache Components) + Tailwind CSS 4 + GSAP + Lenis. Hosted on Cloudflare Workers (OpenNext); data in Neon (Drizzle); email via Resend; spam check via Turnstile; media in Cloudinary.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run preview  # build and run the real Cloudflare Worker locally (http://localhost:8787)
npm run deploy   # build and deploy to Cloudflare
```

## Backend setup (once)
1. Copy `.env.example` to `.env.local` and fill it in (see the comments there).
2. `npm run db:migrate` creates the tables in Neon; `npm run db:seed` loads `src/lib/content.ts`.
3. Cloudflare: `npx wrangler r2 bucket create alayah-opennext-cache`, `npx wrangler d1 create alayah-tag-cache` (paste its id into `wrangler.jsonc`), then `npx wrangler secret put` for `DATABASE_URL`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `REVALIDATE_SECRET`, `CLOUDINARY_API_SECRET`, plus `LEAD_NOTIFY_EMAIL`.
4. `DATABASE_URL` and the `NEXT_PUBLIC_*` values must also be set where the build runs: pages are prerendered from the database at build time, and a production build without a database fails on purpose rather than publishing sample content (`ALLOW_SEED_CONTENT=1` overrides this for local builds only).
5. After editing content in the database: `curl -X POST <site>/api/revalidate -H "Authorization: Bearer <REVALIDATE_SECRET>"`.
6. Leads whose team email failed are flagged in the admin (Enquiries) and on its overview.

## Admin (/admin)
Edit reels, clients, results, services, process steps, FAQs and Halal Beats packs (with uploads to Cloudinary), and manage enquiries (status, notes, CSV export). Saving updates the live pages immediately.

Two sign-in options (see `src/lib/admin/auth.ts`):

- **Password (any host, used on Vercel):** set `ADMIN_PASSWORD` (12+ chars) and `ADMIN_SESSION_SECRET` (32+ chars). `/admin` shows a password form; sessions last 12 hours in a signed httpOnly cookie.
- **Cloudflare Access (when hosted on Cloudflare):** takes over when the three values below are set.

1. Cloudflare dashboard > Zero Trust > Access > Applications > Add a self-hosted app for `alayahproductions.com/admin` (and `/admin/*`), with an Allow policy for your email(s) and the one-time PIN login.
2. Set `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD` (the app's audience tag) and `ADMIN_EMAILS`. The server checks Cloudflare's signed token and the email on every admin page and save.
3. Uploads need `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` (Cloudinary console > Dashboard / API Keys). Files land in the `alayah/` folder of the media library.
4. Local development: set `ADMIN_DEV_EMAIL` in `.env.local` to skip Access (`next dev` only).

## SEO
Per-page titles, descriptions, canonical URLs, share images (`public/og/`, regenerate with `python scripts/og-images.py`), `sitemap.xml`, `robots.txt` (blocks `/admin` and `/api/`) and schema.org data (ProfessionalService, Service, FAQPage).

## Where things live
| What | File |
|---|---|
| Contact details, socials, VSL video ID | `src/lib/site.ts` |
| Reel breakdowns, clients, results, services, FAQ, resources | `src/lib/content.ts` |
| Brand colours and type | `src/app/globals.css` (`@theme`) |
| Logomark / logotype (from the brand-kit PDF) | `public/brand/*.svg`, `src/components/brand/` |
| Form handling (validation, Turnstile, Neon, Resend) | `src/app/actions.ts` |
| Database schema / migrations | `src/db/schema.ts`, `drizzle/` |
| Cached page data (DB, or seed in dev) | `src/lib/data.ts` |
| Admin pages / actions / field config | `src/app/admin/`, `src/lib/admin/` |
| Share images and page SEO helper | `public/og/`, `scripts/og-images.py`, `src/lib/og.ts` |

Values marked `TODO` are placeholders and must be replaced before launch.

## Adding a reel preview video
Put a short **muted, instrument-free** MP4 in `public/reels/` and set `video: "/reels/name.mp4"` on the breakdown in `content.ts`.

See `PLAN.md` for the full roadmap and `PROMPTS.md` for the next build phases.
