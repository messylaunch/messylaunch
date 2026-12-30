<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Messy Launch — agent guide

Client platform for Messy Launch (helps business owners through the messy early stage).
Public marketing site + Mission Control (admin) + Client Portal.

## Next build (planned, not built)

`docs/plans/2026-12-30-one-door-six-weeks.md` is the plan for the next build, written from the owner's notes (the first four calls in its section 3 are still his to confirm): one front door, a playable first level, six weeks in four parts, the business on one page, $29.99 a year, the AI team. Read it before changing the public flow, the plan engine or the portal, and build it one phase at a time. Until a phase ships, everything below describes what is live.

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
npm run build        # production build — MUST pass before any commit (on a Vercel production deploy it first syncs the live DB: scripts/prepare-db.mjs)
npm run lint         # eslint — must be clean (covers the app; vendored skills in .claude/ are ignored)
node scripts/smoke.mjs   # starts prod server, checks public routes are 200, auth walls redirect, and the lead/call APIs refuse what they should
```

## Domain model (the part that's easy to get wrong)

- **Course** = premade + resellable. `Course → Module → Lesson`. Self-paced with `durationWeeks` (1/2/4/8). Lessons are shared across clients — never put per-client state on a Lesson.
- **Project** = tailored collaboration with ONE business. `Project → ProjectSection → ProjectItem` (same item `type` vocabulary as lessons — see `ITEM_TYPES` in `lib/meta.ts`), plus `Task` (two-way: `assignedTo` ADMIN|CLIENT, lifecycle OPEN → SUBMITTED → APPROVED / CHANGES_REQUESTED) and `Message` (the thread). Per-client state (e.g. `completedAt`) is fine on ProjectItem because a project has exactly one client.
- **Business** belongs to a Client (`isPublished`, plus `founderName`/`founderPhotoUrl`/`founderBio` — the shoutout for the person/team behind it). Manage in `/admin/businesses`. The public site has **no portfolio section right now**; `isPublished` only marks an entry as ready.
- **Who the public site talks to**: an owner who is already good at their work and already has customers (`/`, `/start`). Never write to them as if they're starting out. The frame is four things — **Awareness, Meetings, Money, The work** — they have the last one; we build the other three backwards from it. A second, smaller door, `/first`, talks to someone who is good at something and isn't paid for it yet (the baker, the softball coach): one thing, one price, one person asked. The line we hold there: someone has asked them for help at least once.
- **Public site** = `/`, `/start`, `/first`, `/kit` (the plan without the calls), `/kit/thanks` (where the payment link lands), `/privacy`, `/terms`. The first four open on `components/mess/Experience.tsx` (client) over `components/mess/field.ts` (three.js paper storm, dynamically imported, purely decorative — the flow must keep working with no WebGL and with reduced motion). Flow: tap a note → one question (skipped when the note already says it: `Note.answer`) → kind of work → problem named + one concrete first move → form (first name + phone) → `POST /api/leads` (honeypot-protected) → Lead row + owner alert (in-app, push, email) → `/admin/leads`. Under the stage on `/`: the walk-around board (`components/board/WalkAround.tsx`: tick what you have, see where we'd start), the weekly loop, example plans, and the two ways to do it. The stage is always dark (`data-theme="dark"` on the section); sections under it follow the visitor's theme. `window.__ready` flips true once the stage has drawn (use it to gate screenshots). A post can link straight to a note and carry a tag: `/?note=m1&from=ig-how-much` (`findNote`/`findFirstNote`/`cleanTag` in `lib/site.ts`).
- **All public copy lives in `lib/site.ts`** (`SITE`, `CALL`, `OFFER`, `getMove`); the privacy page and terms live in `lib/legal.ts` (plain words, not lawyer-reviewed). The visitor sends keys, never words: `/api/leads` rebuilds what it stores from that file. The one exception is the blank scrap (“Tell us in your words”): with no note picked, the form takes one optional line (`said`, ≤200 chars) that lands in `Lead.description`. Every first move must lean on something from the `Trade` (its script, rooms, costs…), never just a swapped noun. `Lead` columns: `businessName` = kind of work, `messy` = WORK|AWARENESS|MEETINGS|MONEY, `goal` = the move shown, `stage` = ESTABLISHED|STARTING, `kind` = CALL (wants the call) | LIST (text me when the plan opens) | NOW (asked for an instant call) | PAID (says they paid; the owner checks the payment account), `trade` (key), `have` (board pieces they ticked), `tag` (the `?from=` of the link they came in on), `clientId` (set by “Make them a client” in `/admin/leads`, which pre-fills `/admin/clients/new` and seeds their plan).
- **The board** = `lib/board.ts`: four parts × four pieces (16), each piece with a move written per kind of work, small steps, what to turn in, what a coach checks, and an “it's okay” line. `rankAll`/`nextTwo`/`planFor` decide the order from an intake (work first, the loudest part early, nobody full gets pushed to awareness). `helpFor` is quick help: plays + YouTube searches, direction rather than answers. A client's plan is a `Project` with `plan` JSON (`lib/plan.ts`: mode COACHED|SOLO, the eight-question intake, week rows); each week is a `ProjectSection` + a `Task` with `pieceKey`. COACHED turns in to the coach (`reviewTask`); SOLO checks its own work against the same list (`selfCheck`). UI: `components/plan/*`.
- **Example plans, not case studies.** The plans on `/` and `/first` (`EXAMPLES`, `STARTER_EXAMPLES`) are generated by `planFor`, the same code that builds a real client's plan, and are labelled “Example plan. Not a client story.” No names, results, numbers or quotes until they're real — then they replace the label, they don't sit beside it.
- **Owner settings** = `lib/settings.ts` over the `SiteSetting` table, edited in `/admin/settings` (`lib/settings-actions.ts`): the owner's first name + photo (`/api/face`), a public number, calendar and video-room links, the plan's price / payment link / refund days / open switch, the coaching price line. **Never put a price, a refund promise, or the owner's name or number in code** — unset means the site simply doesn't say it. `/kit` sells only when it is open AND has a price AND an https payment link; otherwise it collects “text me when it opens”. There is no payment webhook: the processor's after-payment redirect is `/kit/thanks`, which records a `PAID` lead for the owner to match and convert.
- **Instant call** = `lib/call.ts`, `app/api/call/*`, `components/call/TalkNow.tsx` (visitor/client pill + panel) and `CallInbox.tsx` (top of Mission Control). The owner switches it on for 30/60/120 minutes (`callsOpenUntil`); a visitor leaves name + number, it “rings” Mission Control for `RING_SECONDS` while they answer one question; the owner taps Call (a `tel:` link on their own phone — there is no phone or video provider) or it lapses into a message + “text me back / better time / calendar”. The visitor's browser holds a random key (`x-call-key`, stored hashed); without it `/api/call/[id]` is a 404. Limits: 2 an hour per phone, 10 an hour overall, one ringing at a time (others are told the line is busy).
- **Where people came from** = `lib/track.ts` → `POST /api/track` → `FunnelCount` (day × tag × door × step, counts only, no cookies, nothing about the person). Shown at the bottom of `/admin/leads`.
- Retired: `/niches…`, `/work`, `/inside`, `/go/…` redirect to `/` (`next.config.ts`). The live address is `messylaunch.com`; `messylaunch.vercel.app` forwards there (same file).
- **Server/client gotcha that already bit once:** never import a plain value (a string, an object) from a `"use client"` file into a server component. It crosses as a reference that resolves late, and on a repeat visit the page hydrates before it has (React #418, whole page re-rendering). Shared values live in plain modules (`lib/theme-init.ts`, `lib/site.ts`); pages may only export Next's own fields.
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
5. Public-site content lives in `lib/site.ts`, not the DB. It carries no proof yet (no testimonials or results) — those wait on real ones from the owner. The caller's name/photo and every price are owner settings (see above), empty until set.
6. No payment webhook and no SMS/phone provider: a “paid” lead is self-reported, login links are texted by hand from the client page, and an instant call is the owner dialing from their own phone. Fine at this size; the first thing to automate when volume shows up.
7. Sign-in emails only reach the owner's own address until a sending domain is verified in Resend and `AUTH_EMAIL_FROM` is set; until then clients get in by the 7-day login link made on their client page.
3. Bunny upload is API-only; no upload UI in admin yet.
4. Login emails need `RESEND_API_KEY` set in Vercel, and the owner's account comes from `ADMIN_EMAIL` (created by `scripts/prepare-db.mjs` on a production deploy). Until both are set nobody can log in on the live site (the quick-login picker is local only), though call requests still save.
