# Messy Launch 🚀

The platform behind Messy Launch. Our customer is already great at the work and guessing at the business. We build the other three parts with them — awareness, meetings, money — backwards from the work they already do.

## What's in here

| Area | Route | What it does |
| --- | --- | --- |
| **Public site** | `/` | The front door: tap what's loudest, answer two questions, get a first move, ask for a call |
| Call request | `/start` | Straight to the call form (use this link in a bio) |
| Call requests (admin) | `/admin/leads` | Everyone who asked for a call or a text, with what they tapped and the move the site gave them |
| **Mission Control** (admin) | `/admin` | Dashboard: everything needing review, your tasks, waiting-on-client list |
| Courses | `/admin/courses` | Premade, resellable: Course → Modules → Lessons (Overview, Tutorial, Scenario, Assignment, Check Knowledge, Book a Call, …) |
| Projects | `/admin/projects` | Collaborative: same content structure **plus** a message thread and two-way tasks with due dates and an approve/request-changes flow |
| Clients | `/admin/clients` | Clients → their businesses → their projects & enrollments |
| AI Builder | `/admin/ai` | Describe the customer, pick Course or Project, get an outline modeled on your past work — then save it as a draft |
| **Client Portal** | `/portal` | What your clients see: their to-dos, what you owe them, the thread, and their course content |

## Running it

```bash
npm install
# set DATABASE_URL in .env to a Postgres connection string (see .env.example)
npx prisma db push        # sync the schema
npm run seed              # loads the sample data
npm run dev               # http://localhost:3000
```

Copy `.env.example` to `.env` to enable:

- **AI Builder & catch-up briefs** — set `ANTHROPIC_API_KEY` (without it you get sample output so the flows still demo)
- **Bunny.net video** — set `BUNNY_STREAM_LIBRARY_ID` + `BUNNY_STREAM_API_KEY`; lessons with a Bunny video ID render the Stream player, and `POST /api/bunny/videos` registers uploads
- **Push notifications** — run `npx web-push generate-vapid-keys` once and set `NEXT_PUBLIC_VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY`. In-app notifications (the bell) work without this; push adds device notifications via the PWA service worker.

## PWA & notifications

The app is installable (manifest + service worker + icons). Every project event — new message, task created, submitted, approved, changes requested — writes an in-app notification for the other party (bell in Mission Control and the portal) and mirrors to web push when VAPID keys are set. `public/sw.js` deliberately doesn't cache pages: this is live collaboration, so it only handles push, notification clicks, and an offline fallback page.

## Working on this repo with Claude Code

- `AGENTS.md` — project memory: verified stack, domain invariants, design tokens, verification bar
- `.claude/agents/` — `repo-mapper` (read-only code tracing), `ux-auditor` (Playwright-driven UX audit), `data-reviewer` (schema/integrity review)
- `.claude/skills/` — `/health-check` (deps → schema → seed → lint → types → build → smoke) and `/ui-review` (both-theme + mobile screenshot review)
- `scripts/smoke.mjs` — boots the prod build and asserts every route (and the 404) responds correctly

## How courses vs. projects work

- **Course** = premade, one goal, start whenever, paced to a 1/2/4/8-week time frame. One big folder → module folders → lessons inside.
- **Project** = built together for one business. Same section/item structure, but with a live thread and tasks that flow **both directions** — "send me 5 photos" (client owes) and "QR code business card" (you owe) — each with a due date and a submit → approve / request-changes loop.
- **Watch once, counts everywhere.** In Mission Control you can pull just the course videos a project needs ("+ Pull in course videos") and pick "watch first" videos for any task. A client's watched videos live in one place (`LessonProgress`), so a video watched in the course, a project, or a task shows checked off in all of them. Each video also has its own portal page at `/portal/[clientId]/lessons/[lessonId]`.

## Public site

- **Pages:** `/` (owners who already have customers), `/start` (straight to the call form), `/first` (good at something, not paid for it yet), `/kit` (the plan without the calls), `/kit/thanks` (where your payment link sends people), `/privacy`, `/terms`.
- **Every word is in `lib/site.ts`** — the notes people tap, the questions, the first moves, the forms, and the sections below the stage. The privacy page and terms are in `lib/legal.ts`.
- **Things only you can fill in** are in Mission Control → **Settings** (nothing to edit in code):
  - your first name and photo (shown next to every form), a number people can text;
  - your calendar link and video-room link;
  - the plan's price, payment link, refund days, and the **Open for sale** switch;
  - the price line on the “with a coach” card.
- **Selling the plan:** make a payment link in Stripe/Square/PayPal for your price, set its after-payment redirect to `https://messylaunch.com/kit/thanks`, paste the link into Settings and tick Open for sale. Buyers land in **Call requests** marked “Says they paid”; check the payment, press **Make them a client**, and text them the login link from their client page.
- **Instant calls:** the switch at the top of Mission Control puts “Talk now” on the site for 30 minutes, an hour or two. Keep Mission Control open: it rings there, shows what they typed, and one tap dials them from your phone. Missed ones wait in a “to get back to” list.
- **Links for posts and ads:** `https://messylaunch.com/?note=m1&from=ig-how-much` opens on one note and tags everyone who comes through it. Counts by tag are at the bottom of Call requests.
- **One front door:** a switch on the home page (“I have customers” / “Not paid for it yet”) picks the notes; `/first` is the same page with the switch already flipped. After the first move, a visitor plays **level one**: five taps put the first quarter of their business on one page (`lib/course.ts`, `components/page/BusinessPage.tsx`). What they wrote arrives with their request in `/admin/leads` and carries into their plan when you make them a client.
- **The board and the weekly plan** are `lib/board.ts` and `lib/plan.ts`: sixteen pieces, one a week for six weeks (the work, money, meetings, awareness, then a two-week launch), written for each kind of work. The example plans on the site are made by the same code that builds a client's plan.
- The 3D paper storm is `components/mess/field.ts` (three.js, loaded after the page is usable). The flow on top of it is `components/mess/Experience.tsx` and works without it.
- Old links (`/niches…`, `/work`, `/inside`, `/go/…`) redirect to `/`.
- No invented proof: no testimonials, numbers or client stories go on the public site until they're real. Example plans are labelled as examples.

## Sample data

Seeded via `prisma/seed.ts`: 5 niches, 5 client businesses (including **Better Man Coatings** with a live website-build project — open thread, submitted bio awaiting review, and tasks on both sides), and 2 full courses (**The Messy Launch Framework**, 8 weeks · **Website in a Week**, 1 week).

## Stack

Next.js (App Router) · Prisma + PostgreSQL · Tailwind CSS · Anthropic API · Bunny.net Stream

**Deploying to Vercel:** import the repo, add `DATABASE_URL` (a hosted Postgres, e.g. Vercel Postgres or Neon) plus any optional keys from `.env.example`, then deploy. Every **production** deploy brings the live database's tables up to date on its own (`scripts/prepare-db.mjs` runs `prisma db push` before the build; it only ever adds, and a change that would lose data stops the deploy instead). Set `ADMIN_EMAIL` (and optionally `ADMIN_NAME`) to have it create the owner's Mission Control login. Preview deploys and local builds never touch the database schema. `npm run seed` is sample data for local use only: it wipes what's there, so don't run it against the live database.

## Auth

Passwordless magic-link login (`/login`). Sessions are httpOnly cookies backed by hashed tokens; links are single-use and expire in 15 minutes. Clients only see their own portal; Mission Control is admin-only; every server action and API authorizes against the session.

**Dev mode:** while `RESEND_API_KEY` is unset, `/login` shows a one-click user picker (and prints magic links on screen) so you can demo without email. **Set `RESEND_API_KEY` + `AUTH_EMAIL_FROM` + `APP_URL` before real clients use the app** — that switches login to real emails automatically.

<!-- deploy: 20260722T054134 -->
