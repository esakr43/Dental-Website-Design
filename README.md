# Gemstones Dentistry

Bilingual (Arabic/English) website for Gemstones Dentistry, Dr. Wael Ibrahim's clinic in Sheikh Zayed.
The full plan (scope, design, dashboard, phases) lives in the shared planning document.

## Status

**Phase 1 – foundation and dashboard.** The site and its dashboard (Payload CMS) run as one Next.js
app on PostgreSQL. Every text, photo, service, FAQ, opening hour and WhatsApp number on the homepage
and service pages comes from the dashboard; saving there updates the affected pages on their next
visit. Pages planned for later phases (about, booking, gallery…) still return the 404 page.

## Stack

- Next.js 16 (App Router, Cache Components) + TypeScript
- Payload CMS 3 inside the same app: dashboard at `/admin`, Arabic interface (English available), all
  content in both languages, drafts and version history
- PostgreSQL (Neon in production), media on Cloudflare R2 in production and on local disk in development
- Tailwind CSS v4 with logical (RTL-safe) utilities
- Built-in Next.js i18n: `/ar` and `/en` under the `[locale]` root segment, read via `next/root-params`
- Self-hosted fonts: IBM Plex Sans Arabic + Inter (`src/fonts`, SIL OFL), also used by the dashboard
- Design: light luxury (ivory, champagne gold, espresso), Amiri and Cormorant Garamond display serifs
  (SIL OFL), a once-per-session gold logo intro and a faint film grain
- 3D hero: an orthodontic story in Three.js, both jaws generated in code (signed distance functions +
  marching cubes, no model files): crooked teeth, brackets and wire, alignment, braces off, bite closes.
  Driven by scroll through GSAP ScrollTrigger, with Lenis smooth scrolling (`src/lib/hero-scene`,
  `src/lib/motion`). All free: Three.js and Lenis are MIT, GSAP uses its no-charge standard license
- Gold cursor, magnetic buttons and word-by-word heading reveals (GSAP SplitText), desktop only and
  off with reduced motion
- Official GSAP agent skills live in `.claude/skills` (MIT, from greensock/gsap-skills)
- Planned: Resend (booking emails) and Cloudflare Turnstile in Phase 3

## Getting started

Needs Node.js 22+, pnpm and a PostgreSQL database.

```bash
pnpm install
cp .env.example .env   # set DATABASE_URL and a random PAYLOAD_SECRET
pnpm db:migrate        # create the tables
pnpm seed              # load the starting content (only into an empty database)
pnpm dev
```

Open http://localhost:3000 for the site (it redirects to `/ar` or `/en`) and http://localhost:3000/admin
for the dashboard. The first visit to `/admin` asks for the doctor's account.

| Script                     | What it does                                               |
| -------------------------- | ---------------------------------------------------------- |
| `pnpm dev`                 | Development server                                         |
| `pnpm build`               | Production build (needs a migrated database)               |
| `pnpm ci:build`            | Migrations, starting content, then the build (deploys, CI) |
| `pnpm db:migrate`          | Apply pending migrations                                   |
| `pnpm db:migration <name>` | Create a migration after changing collections or globals   |
| `pnpm seed`                | Load the starting content into an empty database           |
| `pnpm generate:types`      | Regenerate `src/payload-types.ts`                          |
| `pnpm lint`                | ESLint                                                     |
| `pnpm typecheck`           | Generates route types, then tsc                            |
| `pnpm format`              | Prettier (with Tailwind sorting)                           |

Schema changes always go through migrations (automatic schema push is off, in development too):
change a collection, run `pnpm generate:types` and `pnpm db:migration <name>`, then `pnpm db:migrate`.

## Dashboard

| Section (Arabic name)          | Controls                                                                  |
| ------------------------------ | ------------------------------------------------------------------------- |
| طلبات الحجز (Booking requests) | Requests from the site and manual WhatsApp/phone entries, status, notes   |
| الخدمات (Services)             | Name, category, summary, photo, page text, steps, quick facts, SEO, order |
| فئات الخدمات (Categories)      | The six groups, icon, main specialty, order                               |
| قبل وبعد (Before & after)      | Photo pairs per service; patient consent is required to save              |
| آراء المرضى (Reviews)          | Written or video reviews; consent required                                |
| الأسئلة الشائعة (FAQs)         | Per service or on the homepage                                            |
| مكتبة الصور والفيديو (Media)   | Photos up to 10 MB, videos up to 100 MB, alt text in both languages       |
| الصفحة الرئيسية (Homepage)     | Every homepage text, the scroll-story stages, highlights                  |
| عن الدكتور (About the doctor)  | Name, title, photo, bio, credentials                                      |
| إعدادات العيادة (Settings)     | Phones, WhatsApp, emails, address, map, hours, holidays, social, Google   |
| سياسة الخصوصية (Privacy)       | Policy text and how long booking requests are kept                        |

Content shows on the site only when published and not hidden. Until real before/after cases and
reviews are published, the homepage shows clearly marked placeholders. The account locks for 15
minutes after 5 failed sign-ins, passwords need at least 10 characters, and the REST API exposes only
published content to visitors (GraphQL is off).

## Deploying

Production follows the plan: Vercel for the app, Neon for PostgreSQL, Cloudflare R2 for media, all
accounts in the clinic's name.

- Build command: `pnpm ci:build` (runs migrations and the one-time seed before `next build`).
- Environment variables: see `.env.example`. `DATABASE_URL` is Neon's pooled connection string;
  `PAYLOAD_SECRET` is a long random value; the `R2_*` values switch media storage to R2.
- R2: create a bucket with a public URL (`R2_PUBLIC_URL`) and allow `PUT` from the site's domain in
  its CORS rules, because the dashboard uploads files straight from the browser to R2.

## Project layout

```
src/
  app/(frontend)/[locale]/   Public pages (root layout sets lang/dir per locale)
  app/(payload)/             Dashboard and REST API routes (generated by Payload), dashboard theme
  payload.config.ts          Payload: database, languages, storage, collections and globals
  payload/                   Collections, globals, access rules, cache revalidation, seed content
  migrations/                Database migrations
  components/                UI primitives, layout, home and service sections
  i18n/                      Locales, interface dictionaries, Accept-Language negotiation
  lib/data/                  Reads published content from Payload, cached per tag
  lib/                       Contact links, opening-hours formatting, routes, motion
  proxy.ts                   Redirects locale-less URLs to /ar or /en
```

## Content rules

- Draft copy needs the doctor's medical review before launch.
- Before/after photos and reviews stay as clearly marked placeholders until real ones, with patient
  consent, are added from the dashboard. Nothing fabricated ships as real content.
- Prices are never shown; each service links to a pre-filled WhatsApp price question.
