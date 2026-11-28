# Alayah Production: build prompts

Paste these one at a time, in order. Each prompt assumes `PLAN.md` is in the project root. Finish and check a phase before sending the next prompt.

---

## Prompt 0: references (you do this; no Claude prompt)
Put these files in the project:
- `/brand/Alayah Brand kit.pdf` and the logo SVGs in `/brand/logo/` (logomark, logotype, full lockup; gold, white and black versions)
- `/reference/layout/`: the Boardmix board exported as PNG or PDF
- `/reference/stinson/`: full-page screenshots of stinsonedits.com (desktop + mobile)
- `/reference/alayah/`: screenshots or copy from the current site, plus a `content.md` with services, prices, portfolio YouTube links, testimonials, stats, WhatsApp, email and socials

Then answer the open questions in §9 of `PLAN.md`.

---

## Prompt 1: scaffold + design system
> Read PLAN.md, the brand kit in /brand and every image in /reference. Compare /reference/layout with §4 of PLAN.md and update §4 so the section order follows the Boardmix board. Then scaffold a Next.js 15 App Router + TypeScript + Tailwind v4 project in this folder (pnpm). Implement the design tokens from PLAN §2 as CSS variables and Tailwind theme values, set up fonts per §2.3 (Cinzel / Oswald / Inter via next/font unless I've confirmed Adobe Fonts), add shadcn/ui (button, input, textarea, accordion, dialog, sheet), and build a `/styleguide` page showing the colours, type scale, buttons, cards, the gradient and the twin-diamond motif in dark and light. Use ui-ux-pro-max (design-system + brand), frontend-design and theme-factory. Verify with webapp-testing at 375/768/1440 and show me the screenshots.

## Prompt 2: static homepage
> Using feature-dev (explore → architect → build), build the full homepage from the section plan in PLAN §4. Use real copy from /reference/alayah/content.md, placeholder media where it's missing, and data from typed seed files in /lib/seed (projects, testimonials, packages, faqs, stats) so we can switch to the database later. Use Stinson Edits only as a quality and density bar, not as something to copy. Respect the brand constraints in PLAN §1 (muted video, no instruments, no imagery of women). Also build the Header (sticky, blur, mobile sheet menu) and the Footer. Mobile-first. Use ui-ux-pro-max + frontend-design, then run unslop on the result. Verify at 375/768/1440 with webapp-testing.

## Prompt 3: motion & typography
> Implement every effect in PLAN §5 using the gsap-skills (gsap-core, gsap-react with useGSAP, gsap-scrolltrigger, gsap-timeline, gsap-plugins for SplitText/ScrambleText/DrawSVG, gsap-performance) plus Lenis synced to the GSAP ticker. That covers the preloader logomark draw, the hero typewriter/word rotator with a ♦ caret, SplitText line reveals on H2s, the velocity-aware marquee, the pinned horizontal work gallery, counters, the parallax logomark watermark, magnetic CTAs, a custom "Play" cursor (desktop only) and gradient-wipe page transitions. Wrap everything in gsap.matchMedia, honour prefers-reduced-motion and animate only transforms and opacity. Record a Playwright check that reduced-motion mode shows all content, and report CLS from Lighthouse.

## Prompt 4: inner pages
> Build /work (filterable grid by category, with hover previews and lite-youtube facades), /work/[slug] case studies, /services (packages with a PKR/USD toggle, add-ons, the advance-payment note and a comparison table), /about (story, Sharia commitment, team) and /contact (react-hook-form + zod form UI, Cal.com embed, WhatsApp click-to-chat), all reading from /lib/seed. Reuse the existing sections and motion. Verify every page at 375/768/1440.

## Prompt 5: backend: Neon + Cloudflare + Resend (code done 27 Nov 2026; needs accounts and keys)
> Following PLAN §3 (and my answer on Neon vs Supabase-only), add Drizzle with the schema from PLAN §3 and migrations, plus a seed script that loads /lib/seed. Switch every page to read from the DB with caching and revalidation. Wire the contact form as a server action: zod validation → Cloudflare Turnstile → insert a lead → Resend notification to LEAD_NOTIFY_EMAIL + auto-reply to the client. Set up the Cloudflare R2 bucket for media. Create `.env.example` (no real values) and make sure `.env*` is in .gitignore. Tell me exactly which accounts and keys I need to create. Run the claude-security scan on the form and server code afterwards.

## Prompt 6: admin (done 28 Nov 2026)
> Build /admin, protected by Cloudflare Access (email one-time code, allow-list of admin emails) plus a server-side check of the Cf-Access-Jwt-Assertion header. It needs CRUD for breakdowns, clients, results, services, FAQs and resources, with image, video and audio upload to Cloudflare R2, plus a leads inbox (table, status pipeline, notes, CSV export). Saving calls updateTag("content"). Use feature-dev and ui-ux-pro-max:ui-styling. Test the full login → edit → see-it-live flow with webapp-testing.

## Prompt 7: SEO, performance, accessibility, graphics (done 28 Nov 2026; re-run Lighthouse on the live preview)
> Run Lighthouse (mobile) on every page and record the baseline. Add metadata per page, sitemap.ts, robots.ts, dynamic OG images (brand gradient + logomark, made with canvas-design for the static fallback) and JSON-LD (Organization, Service, VideoObject, FAQPage). Optimise images (next/image, AVIF), lazy-load video, preload the display font and split GSAP plugins per route. Fix every a11y issue (contrast against PLAN §2.1, focus states, landmarks, alt text, reduced motion). Re-run Lighthouse and report the before/after scores. Target: Performance ≥ 90, all other categories ≥ 95.

## Prompt 8: review, cleanup, security
> Run /code-review and the pr-review-toolkit agents (code-reviewer, silent-failure-hunter, type-design-analyzer) on the whole project and fix the real issues. Run /simplify and Knip and remove dead code, files and dependencies. Then run /security-review, `gitleaks dir .`, `npm audit` and a full claude-security scan, and fix any high or critical findings. Give me a final report.

## Prompt 9: deploy (only when I say go)
> Initialise git, create the GitHub repo on the account mapped to this project, commit and push. Connect it to Cloudflare Workers Builds, set the env vars and secrets from PLAN §8 (I'll paste the values myself), deploy a workers.dev preview and run webapp-testing against it. Once I approve, add alayahproductions.com to Cloudflare, attach it as the Worker's custom domain and give me the nameservers to set at the registrar.
