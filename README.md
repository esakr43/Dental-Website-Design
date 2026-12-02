# Gemstones Dentistry

Bilingual (Arabic/English) website for Gemstones Dentistry, Dr. Wael Ibrahim's clinic in Sheikh Zayed.
The full plan (scope, design, dashboard, phases) lives in the shared planning document.

## Status

**Phase 0 – design & setup.** The homepage and one service page (metal braces) are built in both
languages with draft content. Content is read from `src/lib/data/mock`; Phase 1 swaps that for Payload CMS.
Links to pages planned for later phases (about, booking, gallery…) return the 404 page for now.

## Stack

- Next.js 16 (App Router, Cache Components) + TypeScript
- Tailwind CSS v4 with logical (RTL-safe) utilities
- Built-in Next.js i18n: `/ar` and `/en` under the `[locale]` root segment, read via `next/root-params`
- Self-hosted fonts: IBM Plex Sans Arabic + Inter (`src/fonts`, SIL OFL)
- Design: light luxury (ivory, champagne gold, espresso), Amiri and Cormorant Garamond display serifs
  (SIL OFL), a once-per-session gold logo intro and a faint film grain
- 3D hero: an orthodontic story in Three.js, both jaws generated in code (signed distance functions +
  marching cubes, no model files): crooked teeth, brackets and wire, alignment, braces off, bite closes.
  Driven by scroll through GSAP ScrollTrigger, with Lenis smooth scrolling (`src/lib/hero-scene`,
  `src/lib/motion`). All free: Three.js and Lenis are MIT, GSAP uses its no-charge standard license
- Official GSAP agent skills live in `.claude/skills` (MIT, from greensock/gsap-skills)
- Motion: CSS keyframes in `globals.css` plus a tiny scroll-reveal/counter script (`public/motion.js`);
  everything degrades to the final state with reduced motion or no JavaScript
- Planned: Payload CMS 3, PostgreSQL (Neon), Cloudflare R2, Resend

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000; it redirects to `/ar` or `/en` based on the browser language.

| Script           | What it does                     |
| ---------------- | -------------------------------- |
| `pnpm dev`       | Development server               |
| `pnpm build`     | Production build                 |
| `pnpm lint`      | ESLint                           |
| `pnpm typecheck` | Generates route types, then tsc  |
| `pnpm format`    | Prettier (with Tailwind sorting) |

## Project layout

```
src/
  app/(frontend)/[locale]/   Public pages (root layout sets lang/dir per locale)
  components/                UI primitives, layout, home and service sections
  i18n/                      Locales, interface dictionaries, Accept-Language negotiation
  lib/data/                  Content access layer (mock now, Payload in Phase 1)
  lib/                       Contact links, opening-hours formatting, routes
  proxy.ts                   Redirects locale-less URLs to /ar or /en
```

The `(frontend)` route group leaves room for Payload's own `(payload)` group in Phase 1.

## Content rules

- Draft copy needs the doctor's medical review before launch.
- Before/after photos and reviews stay as clearly marked placeholders until real ones, with patient
  consent, are added from the dashboard. Nothing fabricated ships as real content.
- Prices are never shown; each service links to a pre-filled WhatsApp price question.
