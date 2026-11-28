# Alayah Production — Website Build Plan

_Last updated: 27 Nov 2026_

## Status
**Done (phases 1–4, frontend):** Next.js 16 site with Home, Services, About, Resources, Contact and 404, built from the Boardmix layout. Logomark and Trajan logotype exported from the brand-kit PDF as SVG (`public/brand/`). CSS intro animation, typed headline, reel wall with breakdown pop-up, GSAP heading reveals, scroll drift, client marquee, counters, Lenis smooth scroll, reduced-motion support. Checked at 375/768/1024/1440.
**Before launch:** replace everything marked `TODO` in `src/lib/site.ts`, `src/lib/content.ts` and `src/app/about/page.tsx` (contact details, reel breakdowns, clients, results, team, VSL).
**Phase 5 (backend code) done:** Drizzle schema + migrations for Neon, seed script, cached data layer (`src/lib/data.ts`, `"use cache"` + tag `content`), contact and resources server actions (zod → honeypot + Turnstile → Neon → Resend), `/api/revalidate`, OpenNext for Cloudflare Workers. It switches on when the env vars in `.env.example` are set; until then the forms tell visitors to email or WhatsApp.
**Hosting decision (27 Nov 2026):** Cloudflare Workers (OpenNext) + Neon + Cloudflare R2 (media) + Cloudflare Access (admin login) + Resend. Supabase and Vercel are dropped: Vercel Hobby doesn't allow commercial sites, and R2/Access cover what Supabase was for.
**Phase 6 (admin) and 7 (SEO) done, 28 Nov 2026:** /admin behind Cloudflare Access with a server-side token + allow-list check; CRUD for every content table with R2 uploads; enquiries inbox with status, notes and CSV export; saving refreshes the live pages. Sitemap, robots, canonical URLs, static share images per page, JSON-LD. Tested end to end against a local Postgres stand-in for Neon. GitHub remote: github.com/webbackendap-dev/GG (public, so the brand-kit PDF and reference screenshots must stay out of it).
**Next:** create the accounts, fill in the env vars, run the migrations and seed, then deploy a workers.dev preview.

> The sitemap in §4 below was the provisional plan. The built site follows the Boardmix board instead: Home = reel wall + spec-sheet breakdown + CTA; Services = VSL, fit check, services, process, clients, results, FAQ; About = founder letter, Sharia commitments, team; Resources = Halal Beats email gate; Contact = contact cards + form.

## 0. Inputs and current gaps

| Input | Status | Action |
|---|---|---|
| Brand kit PDF (23 pages) | ✅ Read. Tokens extracted in §2 | Put the PDF in `/brand/` |
| Logo files (SVG/PNG: logomark, logotype, full lockup, white/black/gold) | ❌ Missing. The PDF contains only raster previews | Export SVGs from the designer's source file into `/brand/logo/` |
| alayahproductions.com (current site) | ❌ Unreachable from this machine (DNS failure or timeout) | Paste copy, services, prices and portfolio links, or send screenshots to `/reference/alayah/` |
| stinsonedits.com (design inspiration) | ❌ Connection refused or timed out | Full-page screenshots to `/reference/stinson/` |
| Boardmix board (layout inspiration) | ❌ Needs a login; the canvas renders blank | Export the board as PNG/PDF to `/reference/layout/` |
| Portfolio videos and thumbnails | ❌ | YouTube/Vimeo links + thumbnails, or raw MP4s for hover previews |
| Fonts: Trajan Pro, Helvine | ⚠️ Licensing | See §2.3 |

Phase 1 starts only once `/reference/` has the layout board. The section order in §4 is a provisional default for a video-editing agency; it gets replaced by the board.

---

## 1. What the site must do

**Business:** Alayah Production is a Sharia-compliant video editing studio based in Pakistan. It edits YouTube long-form videos and Shorts/Reels and designs thumbnails. The brand line is "Creating Sharia-compliant content that converts". The client provides the mood board and footage. Pricing is in PKR, e.g. the "Essential Editing Style" costs Rs 15,000 per 7–8 min video, plus Rs 1,000 per thumbnail, paid 100% in advance, with 3 days of setup and 5 working days per delivery.

**Primary goal:** turn visitors (Muslim creators, da'wah channels, halal brands, coaches, podcasters) into booked discovery calls and enquiries.

**Brand constraints these values put on the design itself:**
- Video previews autoplay **muted** and the site has no background music. Sample reels must not contain musical instruments (only nasheed vocals, voice or SFX).
- No stock imagery of women and no inappropriate visuals. The imagery is cameras, timelines, hands on a keyboard, abstract gold calligraphic forms and the logomark itself.
- The tone is premium, calm and trustworthy. It must not look like a loud "YouTube growth bro" site.

**Never publish on the site:** the bank details, CNIC or IBAN shown in the invoice sample in the brand kit.

---

## 2. Design system (from brand kit)

### 2.1 Colour tokens
```
--gold-1:   #DBAA33   (gradient start / highlight)
--gold-2:   #C58C3D   (gradient mid / accents, rules, borders)
--gold-3:   #964E1B   (gradient end / deep accent)
--ink-900:  #161616   (page background, dark mode)
--ink-800:  #252525   (secondary surface / cards)
--cream-50: #FFF8F3   (light background)
--sand-100: #F5E7CB   (logo panel cream, from slides 5–9 & business card)
--gradient-brand: linear-gradient(135deg, #DBAA33 0%, #C58C3D 50%, #964E1B 100%)  (equal 33/33/33 split)
```
Default theme is **dark** (ink-900 with gold), which matches the invoice and letter dark variants and suits video work. Sections alternate with **cream/sand light bands** (testimonials, process, pricing) for rhythm. Gold is an accent and gradient colour only. Never set body text in gold-2 on cream, because its contrast is about 2.6:1. Gold text on ink-900 passes AA for large text.

### 2.2 Type scale (brand slide 17 → web)
| Role | Font | Desktop | Mobile |
|---|---|---|---|
| Display | Trajan-style serif, Bold | 56pt → `clamp(3rem, 7vw, 6.5rem)` | 3rem |
| H1 | Trajan Regular | 48 → `clamp(2.5rem,5vw,4.5rem)` | 2.5rem |
| H2 | Trajan Regular | 32 → 2.25rem | 1.75rem |
| H3 | Trajan Regular | 24 → 1.5rem | 1.25rem |
| Body | Helvine (accent) / Inter (UI) | 16px–18px | 16px |
| Caption | Inter | 12–13px | 12px |

### 2.3 Font licensing decision
- **Trajan Pro** is an Adobe font. Self-hosting it on the web isn't allowed, but it can be served through **Adobe Fonts** if you have a Creative Cloud subscription (web project kit). **Fallback / default: `Cinzel` (Google Fonts, OFL)**, which is the closest free Trajan-style face. Wire it behind one CSS variable so swapping is a single-line change.
- **Helvine** is a condensed display face. Use it only if you own a web licence; otherwise use **`Oswald` or `Big Shoulders Text`**. Restrict it to tag-lines and labels ("CONTENT THAT CONVERTS"), because long body copy in it reads poorly.
- **Inter** (the "Inter V" mentioned in the kit) is used for all running body text, nav, forms and UI. It's free and variable.

### 2.4 Signature visual motifs
1. The **logomark flame/calligraphy strokes** as a large faint watermark (like the letterhead), animated with an SVG stroke draw on load.
2. **Gradient sweeps** on section dividers, as on the brand slides.
3. **Twin diamond ♦♦** (from the logomark base) used as bullet, separator and cursor glyph.
4. **Camera lens/gear photography** (from the invoice header) on dark backgrounds.
5. Arabic calligraphy pattern edges (from the business card) as card borders.

---

## 3. Tech stack & architecture

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | Deploys natively to Vercel; RSC keeps JS light for SEO |
| Styling | **Tailwind CSS v4** + CSS variables from §2 | Tokens in one place |
| Components | shadcn/ui (only form, dialog, accordion, sheet) | Accessible primitives |
| Motion | **GSAP 3** (+ ScrollTrigger, SplitText, ScrambleText, DrawSVG; all free now) via `@gsap/react` `useGSAP`; **Lenis** smooth scroll | Scroll storytelling and typographic effects |
| Database | **Neon Postgres** + **Drizzle ORM** | Leads, portfolio, testimonials, packages, FAQ |
| Auth + Storage | **Cloudflare Access** (admin login, free ≤ 50 users) + **Cloudflare R2** (thumbnails, preview MP4s, Halal Beats files; 10 GB free, no egress fees) | Replaces Supabase (decided 27 Nov 2026) |
| Video | YouTube/Vimeo embeds for full videos (lite-youtube facade); short muted MP4/WebM previews from R2 | Keeps page weight down |
| Email | **Resend** (lead notification + auto-reply) | Free tier is enough |
| Forms | react-hook-form + zod; server action → Neon → Resend; Cloudflare Turnstile spam check | |
| Booking | Cal.com embed (or Calendly) on Contact | |
| Analytics | Cloudflare Web Analytics (free, cookieless) | |
| Hosting | **Cloudflare Workers** via OpenNext (`npm run preview` / `npm run deploy`), **GitHub** repo; Workers Paid ($5/mo) only if the free 10 ms CPU limit is hit | Free plan allows commercial use |

> **Why use both Neon and Supabase?** Both are Postgres, so running both is redundant unless they do different jobs. In this plan Neon holds all relational data, and Supabase is used **only** for Auth and Storage. If you'd rather have one fewer vendor, Supabase alone (DB + Auth + Storage) covers everything. That's my recommendation if you don't have a specific reason to keep Neon.

### Folder layout
```
/app
  (site)/page.tsx            Home
  (site)/work/page.tsx       Portfolio grid + filters
  (site)/work/[slug]/page.tsx Case study
  (site)/services/page.tsx   Packages & pricing
  (site)/about/page.tsx      Story, values, Sharia commitment
  (site)/contact/page.tsx    Form + Cal.com
  (site)/faq/page.tsx        (or section on home)
  admin/(protected)/...      Leads, portfolio, testimonials CRUD
  api/revalidate/route.ts
  sitemap.ts, robots.ts, opengraph-image.tsx
/components/{ui,sections,motion}
/lib/{db,schema.ts,supabase,resend,validators}
/brand  /reference  /public
```

### Data model (Drizzle / Neon)
- `projects`: id, slug, title, client, category (long-form | shorts | podcast | ad | documentary | thumbnail), youtube_id, preview_url, thumbnail_url, views, retention_note, description, featured, order, published
- `testimonials`: id, name, channel, avatar_url (or initials), quote, rating, video_url, featured
- `packages`: id, name (Essential / Pro / Premium …), price_pkr, price_usd, unit, features[], delivery_days, is_popular, order
- `leads`: id, name, email, whatsapp, channel_url, budget, package_id, message, source, status (new | contacted | won | lost), created_at
- `faqs`: id, q, a, order
- `stats`: key, value, label (e.g. videos edited, views generated, clients)

---

## 4. Sitemap & homepage section plan (provisional until the Boardmix board is in)

**Home (one long scroll story):**
1. **Preloader**: the logomark draws in stroke by stroke (DrawSVG), the twin diamonds drop, and it fades into the hero. Under 1.5 s, shown once per session.
2. **Hero**: dark background with a gold gradient light sweep. Display headline in Trajan/Cinzel with a **typing / word-rotate effect**: "We edit **YouTube videos** / **Shorts** / **Podcasts** / **Documentaries** that convert — and stay Sharia-compliant." Sub-copy, two CTAs (Book a call, See our work), and a muted showreel in a framed player on the right or full-bleed behind.
3. **Logo/channel marquee**: an infinite scroll of client channel names and logos with subscriber counts.
4. **Stats band**: counters animate up on scroll (videos delivered, views generated, avg. retention lift, clients).
5. **Selected work**: a horizontal **pinned scroll gallery** (ScrollTrigger pin + scrub). Cards play a muted preview on hover/in-view, with category chips.
6. **Services**: three or four cards (Long-form editing, Shorts/Reels, Thumbnails, Podcast/Documentary). On scroll the gold gradient border sweeps around each card.
7. **Our Sharia commitment**: a distinctive values block on a cream background (no instruments, no inappropriate visuals, modest representation), with a big Trajan pull-quote revealed by SplitText line masks.
8. **Process**: Mood board → Structure (3 days) → Edit (5 working days) → Revisions → Deliver. A vertical timeline whose gold line draws on scroll.
9. **Pricing/packages**: data from Neon, with a PKR/USD toggle and an "advance payment" note.
10. **Testimonials**: a carousel, with video testimonials where available.
11. **FAQ**: an accordion.
12. **Final CTA**: a full gradient band (brand slide style) with a huge "Let's build your channel" heading and the logomark watermark.
13. **Footer**: logotype, nav, WhatsApp, email, socials, a small © line.

**Other pages:** Work (filterable grid + case study pages), Services (detailed packages + add-ons), About (founder, team, values), Contact (form + Cal.com + WhatsApp click-to-chat).

---

## 5. Motion & typographic effects plan

| Effect | Where | Tech |
|---|---|---|
| Logomark stroke draw | Preloader, final CTA | GSAP DrawSVGPlugin |
| Word rotator / typewriter | Hero headline | GSAP TextPlugin or ScrambleText, with a blinking ♦ caret |
| Line-mask reveal on headings | Every H2 | SplitText (lines, mask) + ScrollTrigger |
| Character scramble on hover | Nav links, buttons | ScrambleTextPlugin |
| Gradient text sweep | Display words ("convert") | Animated `background-position` |
| Infinite marquee | Clients, the line "SHARIA-COMPLIANT • CONTENT THAT CONVERTS" | GSAP `horizontalLoop` helper, slowed by scroll velocity |
| Pinned horizontal gallery | Selected work | ScrollTrigger pin + scrub |
| Counters | Stats | GSAP snap tween on enter |
| Parallax watermark | Logomark behind sections | ScrollTrigger scrub, y and rotate |
| Magnetic buttons + custom cursor | CTAs, desktop only | gsap.quickTo; cursor becomes "Play" over videos |
| Smooth scroll | Global | Lenis synced to the GSAP ticker |
| Page transitions | Route changes | Gradient wipe panel |

**Rules:** every effect is wrapped in `gsap.matchMedia()`. `prefers-reduced-motion` turns off scrub, pin and marquee and replaces them with simple fades. The custom cursor and magnetic buttons are disabled on touch devices. Animate only transforms and opacity. Keep CLS at 0.

---

## 6. Admin (phase 5)
`/admin` uses Supabase Auth (email magic link, an allow-list of 1–2 emails). It provides CRUD for projects, testimonials, packages, FAQs and stats, plus a leads inbox with a status pipeline. Uploads go to a Supabase Storage bucket. Saving revalidates the affected pages through `revalidatePath`.

---

## 7. Skills, plugins and agents per phase

| Phase | Skills / plugins / agents |
|---|---|
| 1 Design system | `ui-ux-pro-max:design-system`, `ui-ux-pro-max:brand`, `frontend-design`, `theme-factory` (to validate the palette) |
| 2 Layout and static sections | `feature-dev` (explore → architect → build), the `feature-dev:code-architect` agent, `ui-ux-pro-max:ui-styling` (shadcn) |
| 3 Motion | `gsap-skills`: gsap-core, gsap-react, gsap-scrolltrigger, gsap-timeline, gsap-plugins, gsap-performance |
| 3b Graphics | `canvas-design` (OG images, hero art), `algorithmic-art` (generative gold calligraphy flow-field background, optional), `ui-ux-pro-max:banner-design` (social banners) |
| 4 Backend (Neon, Supabase, Resend) | `feature-dev`, then the `claude-security` scan on form and auth code |
| 5 Admin | `feature-dev`, `ui-ux-pro-max:ui-styling` |
| 6 Polish | `unslop` (remove the AI-template look, tighten copy) |
| 7 QA | `webapp-testing` (Playwright at 375/768/1440), Lighthouse mobile before/after, `/code-review` + `pr-review-toolkit` agents (code-reviewer, silent-failure-hunter, type-design-analyzer) |
| 8 Ship | `/simplify` + Knip, `/security-review`, Gitleaks (`gitleaks dir`, `gitleaks git`), `npm audit`, then the Vercel deploy |

---

## 8. Build phases & acceptance criteria

| # | Phase | Done when |
|---|---|---|
| 0 | References in | `/reference/layout` and `/reference/stinson` contain screenshots; the logo SVGs are in `/brand/logo` |
| 1 | Scaffold + tokens | Next.js app runs; `/styleguide` page shows colours, type scale, buttons and cards in dark and light |
| 2 | Static homepage | All sections in §4 (or the board's order) built with real copy and placeholder media; responsive at 375/768/1440 |
| 3 | Motion pass | Every effect in §5 works; reduced-motion verified; no layout shift; 60 fps on mid-range Android (performance trace) |
| 4 | Inner pages | Work + case study, Services, About and Contact render from local seed data |
| 5 | Backend | Neon schema migrated + seeded; contact form stores a lead and sends 2 emails; Turnstile blocks bots |
| 6 | Admin | Login works; CRUD updates the live pages |
| 7 | SEO/perf/a11y | Lighthouse mobile at least 90 for Performance and at least 95 for A11y, Best Practices and SEO; sitemap, robots, OG images and JSON-LD (Organization, Service, VideoObject) in place |
| 8 | Security + deploy | Gitleaks clean, `npm audit` clean (high), security review done; Vercel prod live with env vars; domain connected |

### Environment variables (Cloudflare)
See `.env.example`. Secrets (`npx wrangler secret put`): `DATABASE_URL`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `REVALIDATE_SECRET`. Vars: `EMAIL_FROM`, `LEAD_NOTIFY_EMAIL`. Build-time: `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_MEDIA_URL`, later `NEXT_PUBLIC_CAL_LINK`.

---

## 9. Open questions (answer before or while building)
1. ~~Neon + Supabase?~~ Answered 27 Nov 2026: Neon for the database, Cloudflare R2 + Access instead of Supabase.
2. Do you have an **Adobe Fonts** subscription (for real Trajan Pro) and a web licence for **Helvine**? If not, use Cinzel + Oswald.
3. What are the package names and prices beyond "Essential" (Rs 15,000)? Should USD prices be shown for international clients?
4. Which client channels, view counts and testimonials can be shown publicly?
5. Should the WhatsApp number appear on the site? Is booking through Cal.com or Calendly?
6. Domain: keep `alayahproductions.com` (and point it to Vercel later)?
7. English only, or English + Urdu (and possibly Arabic, with RTL)?
