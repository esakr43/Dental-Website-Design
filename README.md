# Gemstones Dentistry

Bilingual (Arabic/English) website for Gemstones Dentistry, Dr. Wael Ibrahim's clinic in Sheikh Zayed.
The full plan (scope, design, dashboard, phases) lives in the shared planning document.

## Status

**One page per language** (`/ar`, `/en`) holding the whole site, managed from a dashboard (Payload CMS)
in the same Next.js app on PostgreSQL. Every text, photo, service, FAQ, opening hour and phone number
comes from the dashboard; saving there updates the page on its next visit.

- Sections: 3D orthodontic hero, highlights, services (each opens a "learn more" panel in the page),
  the doctor, why us, before/after and reviews (hidden until the first real one is published), FAQs,
  booking form (when switched on), visit us with the map, call to action.
- Booking channels are switches in Settings > Booking: WhatsApp buttons, call buttons and phone
  numbers, and the booking form. Form requests land in Booking requests and are emailed to the doctor.
- Visitor statistics in the dashboard (/admin/analytics): visitors and visits today, last 7 days, this
  month, this year and all time, WhatsApp and call clicks, sources, devices and languages. Anonymous:
  a random id in the browser, no cookies, no outside services; bots and the signed-in doctor are not
  counted.

## Stack

- Next.js 16 (App Router, Cache Components) + TypeScript
- Payload CMS 3 inside the same app: dashboard at `/admin`, Arabic interface (English available), all
  content in both languages, drafts and version history
- PostgreSQL; photos and videos on the machine's disk (S3-compatible storage optional)
- Self-hosted with Docker Compose: Caddy for automatic HTTPS, daily backups (`compose.yaml`)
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
- Booking emails through Gmail (an app password) or any SMTP server (`SMTP_*` in `.env.example`)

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

| Section (Arabic name)          | Controls                                                                   |
| ------------------------------ | -------------------------------------------------------------------------- |
| طلبات الحجز (Booking requests) | Form requests and manual entries, status, notes, WhatsApp confirm/remind   |
| الخدمات (Services)             | Name, category, summary, photo, "learn more" text, steps, facts, order     |
| فئات الخدمات (Categories)      | The six groups, icon, main specialty, order                                |
| قبل وبعد (Before & after)      | Photo pairs; consent required; section appears with the first one          |
| آراء المرضى (Reviews)          | Written or video reviews; consent required; section appears with the first |
| الأسئلة الشائعة (FAQs)         | General ones in the FAQ section, service ones in its "learn more" panel    |
| مكتبة الصور والفيديو (Media)   | Photos up to 10 MB, videos up to 100 MB, alt text in both languages        |
| الصفحة الرئيسية (Homepage)     | Every section's text, the scroll-story stages, highlights                  |
| عن الدكتور (About the doctor)  | Name, title, photo, bio, credentials                                       |
| إعدادات العيادة (Settings)     | Booking switches, phones, WhatsApp, address, map pin, hours, Google        |
| إحصائيات الزوار (Statistics)   | Visitors, visits and contact clicks per period, sources, devices           |
| سياسة الخصوصية (Privacy)       | Policy text and how long booking requests are kept                         |

Content shows on the site only when published and not hidden. The account locks for 15
minutes after 5 failed sign-ins, passwords need at least 10 characters, and the REST API exposes only
published content to visitors (GraphQL is off).

## Self-hosting

The site runs on the clinic's own machine with Docker, at no running cost; only the domain is paid.
`compose.yaml` starts four containers:

| Container | Role                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------- |
| `db`      | PostgreSQL; data in the `db-data` volume                                                                            |
| `app`     | The site and dashboard; on start it migrates, loads the starting content, builds when the code changed, then serves |
| `web`     | Caddy on ports 80/443 with automatic Let's Encrypt HTTPS for `SITE_DOMAIN`, `www` redirect, security headers        |
| `backup`  | Hourly check; when the newest copy is over a day old, dumps the database and copies new uploads into `./backups`    |

```bash
cp .env.example .env    # set SITE_DOMAIN, POSTGRES_PASSWORD, PAYLOAD_SECRET
docker compose up -d --build
```

Every container restarts on its own after a reboot or power cut. To update: `git pull`, then
`docker compose up -d --build`. The step-by-step guide in Arabic, including the router, the domain and
restoring a backup, is in `docs/self-hosting.ar.md`.

Photos and videos are stored on the machine (`media` volume). S3-compatible storage stays
available through the optional `R2_*` variables.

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
docker/                      Container start script, Caddy (HTTPS) config, backup script
docs/                        Self-hosting guide (Arabic)
compose.yaml, Dockerfile     The self-hosted stack
```

## Content rules

- Draft copy needs the doctor's medical review before launch.
- Before/after photos and reviews appear only once real ones, with patient consent, are published from
  the dashboard. Nothing fabricated ships as real content.
- Prices are never shown; each service panel links to a pre-filled WhatsApp price question.
