# One door, six weeks, your business on one page

Plan for the next build. Written 2026-12-30 from the owner's spoken notes after he walked the live site.
**Nothing in this file is built yet.** It is written so a fresh session can build it phase by phase.

How to use it: build one phase at a time, in order. Every phase ships by itself and leaves the site working.
The rules in `AGENTS.md` still apply (lint, build, smoke, both themes, tokens only, reduced motion, guards
in every action). Schema changes are additive only.

---

## 1. What the owner said, and what it means

| His words | What it means for the build |
|---|---|
| "I just kind of want one point of direction." | One front door. `/` serves both kinds of visitor; the note they tap decides the path. `/first` stays as a link he can still send. |
| "It gave some little short tips and tricks, but it's nothing really tangible about building their business. There was no questions being asked." | The demo must ask about *their* business and show something being built from the answers, not just hand over a tip. |
| "Like how video game apps let you test and play… I also want them to feel like they're enrolled." | The public demo is level one of the real product. What they answer on the site is already in their account when they pay. |
| "On the first week… fulfillment… house ground rules. On the second week, that money part." "Even 8 weeks is crazy… a 6-week course." | Six weeks. Four parts in a fixed order (the work, money, meetings, awareness), then a two-week launch. |
| The course he took: "4 modules… 4 videos… questions very simple to answer… then here's a list of 20 you can pick from… these are your messy things." | Each part = four short clips with one easy question each, then a pick list. What they pick becomes **their messy list**. We borrow the shape only, never that course's content. |
| "I don't want them to do so much reading or guessing… a question in a couple lines and then answer." | One thing per screen. Watch, answer, next. |
| "Having a video and someone walking me through it is a lot easier." "A faceless video… an animation… I would love that." | Every lesson and every move has a short animated clip, made in code (no credits). A slot lets him drop his own talking-head video over any of them later. |
| "$29.99 a year access… stupid cheap." "Include the low ticket offer inside of everything." | The platform-only offer is **$29.99 a year**, shown at every natural stopping point. Price stays an owner setting. |
| "I need to probably upload an Anthropic key." "Connect it to Claude as a connector." | Two layers: a helper inside Messy Launch (his key), and a connector so a member's own Claude can read and update their plan. |
| "Messy Launch… is going to remind you as well." "A month later we ask for an update." | A weekly nudge on the day they chose, and a monthly three-number check-in that becomes their progress. |
| "I wanted a profile on a customer… to see what this would look like to a person." | Mission Control gets "See it as a client": any kind of work, at day one, week three, week six, month four. |
| "On the mobile, I'm not sure I really saw [the spaceship]." "Jump inside the video game." "Upgrade the visuals… especially on the dashboard." | Rocket visible on phones without scrolling, a "jump in" moment, and the client dashboard drawn in the same paper world as the front page. |
| "Ask [other clients] for help… an AI chatbot for whatever community you're in." | "The room": members who opt in, plus a helper that answers from what worked for people in the same kind of work. Later, once there are members. |

One name he used that needs checking with him: "Claude Duet", the thing that tells you what to do the next day.
This plan takes it to mean whatever daily-reminder feature a member's own Claude has. The connector in
phase 5 works with any of them, and Messy Launch sends its own reminders either way.

---

## 2. Seven whys: what a $29.99 buyer is actually paying for

1. Why did they tap a note? Something is loud: nobody knows me, they ask then vanish, busy but the money's thin.
2. Why is it loud? The business side was never built on purpose. It grew around the work.
3. Why hasn't it been built? Nobody showed them what the pieces are, and there is always a customer to serve first.
4. Why not look it up, or ask an AI? Advice is endless. None of it knows their business.
5. Why does that stop them? Every choice might be the wrong one: the price, the person, the post.
6. Why does a coach fix it? A coach has their business written down, picks the next thing with them, checks it, and says "go with it".
7. So what is the product? **Their business on one page, a short list they chose, one move a week, and something that says "done, next."** At $29.99 the platform says it. With coaching, a person does.

That gives five things the whole build is organised around. Use these words on screen.

| Thing | What it is | Exists today as |
|---|---|---|
| **Your page** | Their business on one sheet: four parts, four lines each. | New. Answers live in `Project.plan` JSON. |
| **Your messy list** | The plays they picked. | The 16 pieces in `lib/board.ts`, plus new ones. |
| **This week's move** | One play, small steps, something to turn in. | `Task` + `ProjectSection` with `pieceKey` (keep). |
| **Wins** | What's in place, and the numbers that moved. | Board status today; check-ins are new. |
| **The team** | Four AI helpers, one per part, plus the coach (a person). | `QuickHelp` + `coachDirection` in `lib/ai.ts` (extend). |

The answer to "why not just use Claude?", to put on the page in his voice: *Claude will help with anything
you ask. This tells you what to ask next and checks that you did it. And there's a person.*

---

## 3. Calls made in this plan

Made here so the build isn't blocked. The first four are the owner's to overturn.

1. **One door by mixing the notes.** Owner notes and starter notes float in the same storm. The note they tap sets the path. A small switch under the headline ("I have customers" / "Not paid for it yet") lets anyone choose. No extra question screen.
2. **The line between free and paid sits after level one.** Free: tap a note, get a first move, fill the first quarter of their page. Saving it is free (name and phone, which is a lead). The other three parts are inside.
3. **Six weeks = four parts + a two-week launch.** Everyone goes in the same order. Their loudest problem still gets a first move on day one, from the demo.
4. **The AI helpers are drawn characters, labelled AI.** Not photo-real people presented as staff. See section 9.
5. Lessons and plays stay in code (`lib/course.ts`, `lib/board.ts`), because the wording changes per kind of work. The old `Course / Module / Lesson` tables are left alone for premade video courses later.
6. Clips are data played by one small engine, not sixteen hand-built animations.
7. Everything AI fails soft: with no key, or over the cap, the page answers from the board as it does today.

---

## 4. The journey, screen by screen

### 4.1 Front door (`/`)

- Headline stays **"What's the mess?"**. The storm carries both sets of notes (`SITE` notes and `FirstNote`s in `lib/site.ts`), about two owner notes for every starter note.
- Under the headline, a two-way switch: **I have customers** / **Not paid for it yet**. Nothing picked shows both. Picking one re-weights the storm.
- Tapping a starter note sets `door = "starting"` for the rest of the visit; an owner note sets `"running"`. The voice after that follows the door (`AGENTS.md`: never talk to an owner as if they're starting out).
- `/first` renders the same thing with the switch already on "Not paid for it yet". `/start` is unchanged. `?note=` and `?from=` links keep working.
- A round "play" bubble with the owner's photo sits on the hero once he sets a welcome video (section 8). No video set, no bubble.

### 4.2 Level one: the demo

Same first three taps as today (`Experience.tsx`: `pile → ask → trade → move`). Then two new steps.

| Step | Screen | Taps |
|---|---|---|
| `pile` | Tap the note that sounds like you. | 1 |
| `ask` | One question (skipped when the note already says it). | 0–1 |
| `trade` | What's the work? | 1 |
| `move` | The problem named, and one first move, shown as a short clip (the text thread, the price tag) with the words under it. Button: **Put my business on one page**. | 1 |
| `page` (new) | **Jump in.** The paper sheet unfolds: four parts, the first one open. Four quick questions, one at a time, each answer written onto the sheet as they tap. | 4 |
| `offer` (new) | Their page with part one filled and three parts dimmed: "That's level one. Money, meetings and awareness are inside." Then the three choices below. | 1 |
| `call` / `sent` | As today. | |

The `offer` screen, top to bottom:

1. **Keep going on your own · $29.99 a year** (only when the plan is open for sale; otherwise "Text me when it opens").
2. **Do it with a coach** → the call form, or "Talk to [name] now" when calls are on.
3. Small link: **Save my page and text me the link** (free, name and phone).

The four level-one questions are Week 1's questions (section 5), so nothing is asked twice.

What the visitor's browser keeps: answers in `localStorage` under one key. What it sends: on any form submit,
an `answers` object. `/api/leads` checks every key against `lib/course.ts`; choice answers must be valid
keys, free-text answers are capped at 120 characters and stored as typed. The honeypot and limits stay.

### 4.3 Under the stage

Today: walk-around board, weekly loop, example plans, two ways. He had to reread the middle. New order:

1. **How it goes**: one 40-second clip and three lines (pick, do, turn in, hear back).
2. **Two ways**: on your own for $29.99 a year, or with a coach. Same `Ways` component, price from settings.
3. A single link, "See an example plan", opens the example plans (still generated by the engine, still labelled "Example plan. Not a client story.").

The walk-around board leaves the home page. It is kept for inside, where it is "tap what's already true".

### 4.4 After paying (or being added by the coach)

1. They land on **your page**, part one already filled from the demo.
2. Ground rules (30 seconds, then two taps): which day is your Messy Launch day, and how should we nudge you.
3. Week 1 continues where the demo stopped: "Here's what I heard" (two sentences, edit if wrong), then the pick list.
4. From then on, the home screen is always the same three things: **your page**, **this week's move**, **the team**.

### 4.5 Every week

Watch (4 short clips) → answer (1 tap each) → pick from the list → do one → turn it in → hear back.
Coached: the coach reviews (what worked, one fix, the call). On your own: they check it against the same
list, and the AI review gives the same three lines (phase 4).

---

## 5. The six weeks

Order is fixed: build backwards from the work. Each part is one week; the launch is two.

| Week | Part | What they understand | What they have at the end |
|---|---|---|---|
| 1 | **The work** | Who it's for, what they're really buying, the one thing. Plus the ground rules. | One line in their bio. Part one of the page. |
| 2 | **Money** | What a job really costs, how little extra doubles profit, saying the price, getting paid. | A price they can say out loud. |
| 3 | **Meetings** | One way to book, the "how much?" answer, the follow-up, coming back. | Interest has somewhere to go. |
| 4 | **Awareness** | People you own vs people you have to earn, who sends you work, showing up weekly. | A list, a partner, three posts. |
| 5–6 | **Launch** | One offer, one reason now, two weeks, everything pointed at it. | A push run and counted. |
| After | **The year** | One move a week from their list. A three-number check-in each month. | Wins that add up. |

For the "not paid yet" door the first three weeks are the existing promise (one thing, one price, one
person asked) and weeks 4–6 open once someone has said yes. Same lessons, starter wording (`Door`).

### 5.1 One lesson, always the same shape

- A clip of 20–45 seconds, captions on, no sound needed.
- One question, at most two lines, answered by tapping. Where a short line is better, one line of typing.
- The answer is written onto their page while they watch.

Four lessons, then **"Here's what I heard"** (two sentences they can fix), then the **pick list**: every
play in that part, each with one line on what it is and how long it takes. They pick as many as they
like (that's their messy list) and choose one to do this week. The engine marks one "start here"
(`rankAll`, filtered to the part).

### 5.2 The lessons and their questions

Each question fills one line of the page (`profile.<key>`). Choices are written per kind of work, the way
`lib/board.ts` already does, using the `Trade` fields (`who`, `ask`, `room`, `feeder`, `costs`, `slow`, `back`).

**Ground rules** (start of week 1)

| Clip says | Question | Fills |
|---|---|---|
| One move a week. Done means it left your phone. Rough beats perfect. We decide together, and it's okay. | Which day is your Messy Launch day? · How should we nudge you? | `day`, `nudge` |

**Week 1 · The work**

| # | Lesson | Question | Fills | Lights up |
|---|---|---|---|---|
| 1 | Your person. You don't need everyone, you need the ones you'd take ten more of. | Who's the customer you'd happily have ten more of? (choices for their trade, or one line) | `person` | |
| 2 | What they're really worried about. It's rarely the thing you sell. | When they call you, what are they actually worried about? | `worry` | |
| 3 | The one thing. People can't buy "whatever you need". | Of what you do, which one would you sell ten more of? | `thing` | |
| 4 | One line. A friend should be able to repeat it. | Drafted for them from 1–3: "I help [person] get [thing] without [worry]." Fix it, then keep it. | `line` | `thing` |

Lesson 2 is the owner's own coaching move: find who they're comfortable talking to and what that person
is really dealing with. His example: the agent isn't selling houses people like, she's getting someone
approved who thought they couldn't be.

**Week 2 · Money**

| # | Lesson | Question | Fills | Lights up |
|---|---|---|---|---|
| 1 | What a job really costs you. Your time is a cost. | What does one job cost you, all in? (a number; prompt uses their trade's `costs`) | `cost` | `number` |
| 2 | The small raise. Costs $80, you charge $100, you keep $20. To keep $40 you don't charge $200. You charge $120. | What do you charge for it now? Then a slider shows their own version. | `price` | |
| 3 | Say it out loud. | Saying your price out loud feels… 1 to 10. | `fear` (exists) | `price` at 4 or under |
| 4 | Getting paid. | When does the money actually land? Before · On the day · An invoice after · When they remember | `paid` | |

**Week 3 · Meetings**

| # | Lesson | Question | Fills | Lights up |
|---|---|---|---|---|
| 1 | One way to say yes. | How does someone book you today? (`BOOK`, exists) | `book` | `way` |
| 2 | "How much?" Answer with a question first. | What do you say when someone asks the price? (choices, or one line) | `ask` | `answer` |
| 3 | The follow-up. Most yeses come after the second message. | Someone's interested, then what? (`then`, exists) | `then` | `follow` |
| 4 | Coming back. The quickest work is someone who already paid. | When did your past customers last hear from you? (`REACH`, exists) | `back` | `back` |

**Week 4 · Awareness**

| # | Lesson | Question | Fills | Lights up |
|---|---|---|---|---|
| 1 | People you own and people you borrow. A list you can text any day beats a feed you have to win. | How many past customers could you text today? None · A few · Dozens · Hundreds | `own` | `list` |
| 2 | Someone who sends you work. | Who sees your customer right before you do? (their trade's `feeder`, or one line) | `feeder` | `feeder` |
| 3 | Your weekly three: answer, show, ask. | What question do customers ask you every single week? (one line) | `question` | |
| 4 | A push. One offer, one reason, two weeks. | If you pushed one thing for two weeks, what would it be? | `push` | |

That is 16 lessons and 18 answers. The eight intake questions that exist today are all in there, so a
plan started on the current version carries straight over.

### 5.3 The pick lists

The 16 pieces on the board today are the core of each list. Add four more plays per part, written in the
same `Piece` shape (name, why, move per trade, steps, proof, check, the "it's okay" line), marked as
extras so the board still shows 4 × 4. The aim over time is about twenty a part, added from the owner's
knowledge base.

| Part | Core (exist) | New in this build |
|---|---|---|
| The work | One thing, one line · Work people can see · Your list · A paid yes | The review on the day · Before and after, every job · The hand-off (one small extra at the end) · The thing you stop offering |
| Money | Your real number · A price you can say · A top option · The raise | Money down to book · One add-on on every job · Three visits paid up front · The slow-week offer |
| Meetings | One way to say yes · The "how much?" answer · The follow-up · The come-back message | Rebook before they leave · The two-day nudge after a quote · The day-before reminder · A date on the calendar for every past customer |
| Awareness | Other people saying it · Someone who sends you work · Your weekly three · A two-week push | Ask your three happiest for one name · One guest spot in front of someone else's people · Be findable where they search · A post swapped with your partner |

These cover the levers he named (how often people buy, referrals, what each sale is worth, profit, owned
and earned attention) without copying any course. Each new play must lean on the `Trade`, like the first sixteen.

### 5.4 What changes in the engine

- `OFFER.weeks`: 8 → 6. Copy that says "eight weeks" changes with it (`lib/site.ts`, `lib/board.ts`, the coaching book).
- New `courseFor(intake)` in `lib/board.ts` returns the fixed frame. `planFor` stays for the example plans but is built on it.
- Inside a part, `rankAll` (filtered) orders the pick list and names the "start here". `skip` still removes plays that don't fit (commission work has no "top option").
- `PlanData` goes to `v: 2`: adds `profile` (answers by key), `picks` (their list), `day`, `nudge`, `checkins`, `wins`. `readPlan` reads v1 and fills the gaps.

---

## 6. Your page

One sheet, four quarters, four lines each. It is the thing the visitor watches fill in, the home of the
portal, the context the helpers read, and what the coach looks at before a call.

| The work | Money |
|---|---|
| Who it's for · What they're worried about · The one thing · **Your line** | What a job costs · What you charge · How it feels to say it · When you get paid |

| Meetings | Awareness |
|---|---|
| How they book · Your "how much?" answer · What happens after silence · When past customers last heard from you | Who you can text · Who sends you work · The question you get every week · What you'd push |

- Every line can be tapped and changed at any time.
- A line that is still empty shows which lesson fills it.
- Printable as one page (the coach brings it to calls; it is also the thing worth $29.99 by itself).

---

## 7. The low-ticket offer, everywhere

Settings already hold the price, payment link, refund days and the open switch. Add:

- `kit.period`: once or a year, so the page can say "$29.99 a year".
- `kit.note`: one optional line the owner types ("Price holds through January"). Never generated. No invented scarcity.

Where the offer shows: the `offer` step of the demo, the Two ways card, `/kit`, the footer, the follow-up
after a missed instant call, and "Save my page" confirmations. Inside an on-your-own account, the reverse
offer shows wherever they're stuck: "Want a person to check this? Talk to [name] now."

At this price nobody can be let in by hand. Phase 3 makes paying open the door automatically.

---

## 8. Video and clips

- **Clips are data.** `lib/clips.ts` holds, per lesson and per play, three to five beats: a scene, a caption of twelve words or fewer, and a duration. One engine (`components/clips/Clip.tsx`) plays them.
- Scenes to build once: a text thread, a price tag that changes, a line being written on the page, a list filling with names, a day circled on a calendar, dots moving between "yours" and "borrowed", the rocket lighting from the bottom, an IN PLACE stamp.
- Reduced motion: the beats show as still frames in a row.
- **The owner's video goes over the top.** Mission Control → Settings → Videos: for the welcome and for any lesson, paste a video link (Bunny is already wired in `lib/bunny.ts`). Where a video is set it plays instead of the clip. Never autoplays with sound.
- A first shot list for him, five clips: a 45-second welcome, and 30 seconds introducing each of the four parts.

---

## 9. The team (AI)

- Four helpers, one per part, drawn in the paper style, each labelled **AI**. The coach is shown with his real photo and name from Settings and is the only one presented as a person.
- "Ask the team" replaces Quick help. The helper that owns the question answers in the shape the owner described: up to three short takes, then **the call** (what to do next, and that it's okay to go with it). It still gives direction, not finished work (keep the rule in `DIRECTION_SYSTEM`).
- What the helper reads: their page, this week's move, their list. Nothing from any other client.
- Other jobs for the same code: draft their one line from their answers; write "Here's what I heard"; give the three-line review on a turn-in for on-your-own members, marked "AI review"; write the coach a one-paragraph recap of each client's week.
- **Cost.** At the current model setting a question costs about a cent; on the smallest model, a small fraction of that. These are estimates. Cap questions per member per month (default 60, an owner setting) so one heavy user can't cost more than they paid. Which model to run is the owner's choice; the code keeps reading it from the environment as it does now.
- With no key, or over the cap, the page answers from the board (`helpFor`), as today.

On AI people with real-looking faces: this plan shows helpers as AI. Members are paying for advice about
their livelihood, and finding out later that "the team" was never people costs more trust than the faces
earn. Drawn characters also fit the brand. A photo-real presenter for the walkthrough video is possible
later, shown as an AI presenter; making one spends credits and needs the owner's go-ahead.

### 9.1 A member's own Claude (the connector)

- A connector at `/api/mcp` that a member adds to their own Claude. The member approves it once from their portal. Every call is tied to that member, with the same checks as `requireClientAccess`.
- What it offers: read my page · read this week's move · read my list · turn in this week's move · log what I did today · log a number.
- What that makes possible in their Claude: "what's my move today?", "help me write the three posts", "I'm done for the day, log it".
- The builder reads the current connector documentation before writing this. Members need their own Claude account; which plans can add a connector is checked then. This is why the helper inside Messy Launch comes first: it works for everyone.

### 9.2 Reminders and check-ins

- Weekly, on the day they chose: "This week's move: … (about 20 minutes)". Three quiet days after the due date: one gentle nudge. By email and web push first; text messages need a provider and come later.
- Monthly: three numbers (people who asked, people who booked, what they charged). The answers draw a small line on their page and add to Wins ("Booked 6 this month. It was 3.").
- An optional 30-second end of day: what did you do, what's next.
- The coach gets one digest: who turned in, who is stuck, who asked for a call.

---

## 10. How it looks

1. **Phones get the rocket.** Today it assembles under the panel, below the fold. On phones the panel becomes a sheet rising from the bottom and the rocket builds in the top third.
2. **Jump in.** Going from the move to the page, the camera pushes through the note and the sheet unfolds. Reduced motion: a cross-fade.
3. **The page is drawn, not a form.** Paper, marker handwriting for their answers, quarters that colour in.
4. **The dashboard is a desk.** Their page pinned in the middle, this week's move as a sticky note with its day, the rocket as the progress gauge, wins as stamps along the bottom, the team as four paper faces beside the coach's photo.
5. **Motion inside is earned.** A stamp when a move is approved, lift-off at the end of week six. No ambient motion in the portal; it is where people work.
6. Both themes, tokens only, as always.

---

## 11. Mission Control

- **See it as a client.** Pick a kind of work, a door, and a moment (day one, week three, week six, month four). It renders the real portal on generated sample answers under a banner: "Sample. Not a real client." Nothing is saved. This is how the owner sees the questions, the summary, the list, the wins and a month-four check-in before any real client has done them.
- First-run card when there are no clients: "Add your first client" and "See what a client sees".
- The side menu shows only what has something behind it. Courses, Portfolio and AI Builder move under "More" until they're used. (He opened Courses, found it empty, and reasonably thought nothing was built.)
- "Who needs you": coached turn-ins first; then on-your-own members who asked for a call or have been stuck two weeks.
- Later: a small form to add a play to a pick list from his knowledge base.

---

## 12. Build phases

Each phase ends with lint, build and smoke green, screenshots in both themes at phone and desktop width,
and, where accounts are touched, the access walls proven in a browser.

### Phase 1 · One door and level one (public site)

- `lib/course.ts` (new): the ground rules and Week 1 lessons, questions, choices per trade, and `validAnswers()`.
- `lib/site.ts`: one mixed note list helper; the switch labels; the `offer` copy.
- `components/mess/Experience.tsx`: the switch, door set by the note, new steps `page` and `offer`, answers kept in `localStorage`.
- `components/page/BusinessPage.tsx` (new): the sheet. Used here and in the portal.
- `components/mess/field.ts`: the "jump in" mode; rocket position on phones.
- `app/page.tsx`: the section order in 4.3. `app/first/page.tsx`: same experience, switch preset.
- `prisma/schema.prisma`: `Lead.answers Json?`. `app/api/leads/route.ts`: accept and validate `answers`.
- `lib/actions.ts`: "Make them a client" seeds `plan.profile` from the lead's answers.
- `lib/track.ts`: steps `page` and `offer`.
- Done when: a phone visitor goes from note to a filled first quarter in under two minutes without scrolling to find anything; an owner note and a starter note each lead to the right voice; with WebGL off and with reduced motion the whole flow still works; a saved lead shows its answers in `/admin/leads`.

### Phase 2 · The six weeks inside

- `lib/course.ts`: weeks 2–4 and the launch. `lib/board.ts`: `courseFor`, the sixteen new plays, `OFFER.weeks = 6`.
- `lib/plan.ts`: `PlanData` v2 and the v1 reader.
- `components/plan/*`: Lesson screen, "Here's what I heard", Pick list, the desk home; `PlanView` reworked around them. `Intake.tsx` retires (its questions now live in the lessons).
- `lib/clips.ts`, `components/clips/Clip.tsx`: the engine, the eight scenes, clips for 16 lessons and the 16 core plays.
- Settings → Videos, and the welcome bubble on the hero.
- Mission Control: "See it as a client", the first-run card, the slimmer menu.
- `prisma/seed.ts`, the smoke script, `AGENTS.md`, `README.md` and the coaching book updated to six weeks.
- Done when: the fifteen sample businesses in the earlier test set all get a sensible six weeks; a coached week and an on-your-own week both run end to end in a browser; a client still cannot reach `/admin` or another client's portal.

### Phase 3 · Paying opens the door

- Settings: `kit.period`, `kit.note`. The offer shown in the places listed in section 7.
- A payment webhook: a paid checkout creates the client and an on-your-own plan, seeds it from their saved answers, and sends the login link. Renewal and cancellation set `Client.paidThrough`. `/kit/thanks` stays as the fallback.
- A daily scheduled job: weekly nudges, the quiet-days nudge, the monthly check-in, the coach's digest.
- Check-ins and Wins on the page.
- Needs from the owner: a payment account, its keys in Vercel, and a verified sending domain. Without those, this phase stays switched off and today's manual path keeps working.

### Phase 4 · The team

- `lib/ai.ts`: Ask the team, the one-line draft, "Here's what I heard", the AI review, the coach's recap. Reuse `aiProvider()` and `aiProviderModel()`; add no model names.
- `AiUsage` (client × month × count) and the cap setting.
- The four drawn helpers.
- Needs from the owner: an API key added in Vercel's settings (never pasted in a chat).

### Phase 5 · The connector

- `/api/mcp`, the approval screen in the portal, and the end-of-day log. Read the current documentation first.

### Phase 6 · The room, and calls in the app

- Members opt in to be seen (first name, kind of work, this week's move). Ask the room. A helper that answers from what worked for consenting members in the same kind of work. The owner moderates. No invented members; this waits until there are about ten real ones.
- Calls inside the app (no personal number shown) need a calling provider. Until then the instant call works as built: it rings Mission Control and he dials out.

Phases 3 and 4 don't depend on each other and can swap.

---

## 13. Walked through as different people

| Who | Where they'd have quit today | What this plan changes |
|---|---|---|
| A plumber, twelve years in, on his phone from a Facebook post | After the first move: four sections of controls under the stage. | One clip, two offers. |
| A softball coach who isn't paid yet, arriving on `/` | Sees only owner notes and decides it isn't for her. | Mixed notes and the switch. |
| A new agent who posts and gets no clients | Week one was a bio line and nobody had asked about her business. Money never came up in her eight weeks. | Four questions about her person first; money is always week two. |
| An impulse buyer at 11pm | Pays, then waits for a link to be texted by hand the next day. | Paying opens the door (phase 3). |
| The owner with 150 on-your-own members | Can't review them, and can't tell who's worth a call. | AI review, the cap, and "who needs you" showing only call requests and the stuck. |
| "Why not just ask Claude?" | No answer on the page. | The line in section 2. |
| Someone careful about trust | AI faces passed off as staff; members' details shown to each other. | Helpers labelled AI; the room is opt-in; no invented results. |
| Someone watching the costs | An unlimited helper on a $29.99 plan. | A monthly cap; clips made in code; hosted video only for the owner's own. |

---

## 14. Not in this plan

- Photo-real AI staff presented as people.
- Copying the course he mentioned. Only its shape is used.
- A phone or video provider (phase 6 at the earliest).
- The two spin-off brands, the campaign machine and GoHighLevel. Still wanted, still later.
- Any testimonial, number or name that isn't real.

---

## 15. Needed from the owner

1. A yes or a change on calls 1–4 in section 3.
2. What "Claude Duet" refers to, so the connector is aimed at the right thing.
3. A payment account, when he wants paying to open the door by itself.
4. An AI key added in Vercel, when he wants the team switched on.
5. A verified sending domain, so anyone but him gets email.
6. Five short videos of him, whenever he likes. The clips cover everything until then.
7. Tina added as a client. What she answers on today's version carries into this one.
