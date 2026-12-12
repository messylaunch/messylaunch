<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Messy Launch — agent guide

Client platform for Messy Launch (helps business owners through the messy early stage).
Public marketing site + Mission Control (admin) + Client Portal.

## Stack (verified — do not assume otherwise)

- **Next.js 16** App Router, TypeScript, React 19. `params`/`searchParams` are **Promises** — always `await` them.
- **Prisma 6 + PostgreSQL** (`DATABASE_URL` env — required; local dev runs its own Postgres). Schema: `prisma/schema.prisma`. No migration files yet — schema changes go through `npx prisma db push`, then update `prisma/seed.ts`.
- **Tailwind 4** (CSS-first config in `app/globals.css`, no tailwind.config file).
- **Auth**: session cookies (opaque tokens, hashed in `Session`) + magic-link login (`lib/auth.ts`, `lib/auth-actions.ts`). Guards: `requireAdmin()` / `requireClientAccess(clientId)` in layouts AND in every server action/API — identity always comes from the session, never from form/query data. While `RESEND_API_KEY` is unset, `/login` shows a dev quick-login picker (`authDevMode()`); setting the key turns it off.
- Optional integrations, all env-gated with graceful fallbacks: Anthropic API (`lib/ai.ts`), Bunny.net Stream (`lib/bunny.ts`), Web Push (`lib/notify.ts`).

## Commands

```bash
npx prisma db push   # sync schema to the DATABASE_URL database
npm run seed         # reset + load sample data (destructive to local data)
npm run dev          # dev server on :3000
npm run build        # production build — MUST pass before any commit
npm run lint         # eslint — must be clean
node scripts/smoke.mjs   # starts prod server, checks public routes are 200 and auth walls redirect
```

## Domain model (the part that's easy to get wrong)

- **Course** = premade + resellable. `Course → Module → Lesson`. Self-paced with `durationWeeks` (1/2/4/8). Lessons are shared across clients — never put per-client state on a Lesson.
- **Project** = tailored collaboration with ONE business. `Project → ProjectSection → ProjectItem` (same item `type` vocabulary as lessons — see `ITEM_TYPES` in `lib/meta.ts`), plus `Task` (two-way: `assignedTo` ADMIN|CLIENT, lifecycle OPEN → SUBMITTED → APPROVED / CHANGES_REQUESTED) and `Message` (the thread). Per-client state (e.g. `completedAt`) is fine on ProjectItem because a project has exactly one client.
- **Business** belongs to a Client and doubles as the public portfolio entry (`isPublished`, plus `founderName`/`founderPhotoUrl`/`founderBio` — the shoutout for the person/team behind it). Manage in `/admin/businesses` (list + per-business edit + publish/unpublish toggle — new content always starts as an unpublished draft). Surfaces publicly on the home page (niche browser + trusted-by strip), `/work`, and `/niches/[slug]`.
- **Home page** (`app/page.tsx` + `components/FilmHero.tsx`) is a scroll-film: one continuous SVG line scrubbed by scroll (Lenis + manual rAF playhead, no ScrollTrigger). It implements the dev contract — `/?jump=<scrollY>` lands pre-settled and `window.__ready` gates screenshots. The page is locked to the brand cream-paper light theme via a `data-theme="light"` wrapper (logo cream/orange/blue, splat + marker linework in `components/Logo.tsx`). Public intake: `/start` → `POST /api/leads` (honeypot-protected) → Lead row + admin notification → `/admin/leads`.
- Mutations live in `lib/actions.ts` (server actions). Any action that changes project state should send notifications via `lib/notify.ts` → `notify()` (in-app row + best-effort web push).

## Design system

All colors flow through CSS tokens defined in `app/globals.css` (`--paper/--card/--ink/--sub/--faint/--line/--accent` + status colors `--ok/--warn/--err/--info/--pop`), themed by `<html data-theme="dark|light">`.
**Never hardcode Tailwind palette colors** (`slate-800`, `orange-500`, …) — use token utilities (`bg-card`, `text-ink`, `border-line`, `text-accent`, `bg-ok/10`, …) so both themes work.
Composed primitives: `.card`, `.card-hover`, `.btn`, `.btn-primary`, `.btn-ghost`, `.chip`, `.input`, `.eyebrow`, `.grid-bg`. Display font: `font-display` (Bricolage Grotesque). Animations must respect `prefers-reduced-motion` (see globals.css).

## Verification bar

A change is done when: `npm run lint` clean, `npm run build` green, `node scripts/smoke.mjs` all green, and — for UI work — you've looked at a screenshot in BOTH themes (Playwright is preinstalled; see `.claude/skills/ui-review`). For anything touching auth or portal queries, also prove the boundary: log in as a client in a browser and confirm they cannot reach `/admin` or another client's portal.

## Known debt (don't "discover" these again)

1. No tests beyond the smoke script (it does assert auth walls + anonymous API rejections).
2. ~~Course lessons have no per-client completion~~ Done: `LessonProgress` (client × lesson) is the one source of truth; `ProjectItem.lessonId` and `TaskLesson` link course videos into projects/tasks. Read it through `lib/progress.ts` (`loadProject`, `viewItem`, `getLessonProgress`), which also falls back safely if the hosted DB hasn't been pushed yet.
5. Public-site content lives in `lib/content.ts`, not the DB. Case studies there are illustrative and must stay labeled that way until they're real.
3. Bunny upload is API-only; no upload UI in admin yet.
4. Login emails need `RESEND_API_KEY` configured before production — until then dev quick-login is active.
