// A client's plan: the board (lib/board.ts) run week by week inside a Project.
//
// How it sits on the existing models, with no new tables:
//   Project.plan            what the client told us (PlanData, below)
//   ProjectSection.pieceKey one section per week; "map" is the orientation
//   ProjectItem             the week's short lesson and its small steps
//   Task.pieceKey           the week's move: turned in, looked at, in place
//
// A piece is "in place" when it was already there at the start (PlanData.have)
// or its Task has been approved. Everything on the plan pages is derived from
// that, here, so the portal and Mission Control can never disagree.

import {
  ALL_KEYS,
  FULL,
  LAUNCH,
  LOUD,
  findPiece,
  keysFor,
  needsOf,
  nextTwo,
  placedFor,
  stageOf,
  staged,
  tradeOrOther,
  type Door,
  type Intake,
  type Part,
  type Piece,
  type Suggestion,
  COURSE,
} from "./board";
import { EMPTY_AWARE, readAware, type Aware } from "./aware";
import { RULES, findDrive, lessonsOf, readSaved, type Lesson, type Profile } from "./course";
import { EXTRAS } from "./plays";
import { OFFER, SITE, findTrade, type Trade } from "./site";

// COACHED: a person reviews each move. SOLO: the platform only (the kit);
// the client checks their own work against the piece's checklist.
export type PlanMode = "COACHED" | "SOLO";

export type PlanData = Intake & {
  v: 2;
  mode: PlanMode;
  skip: string[]; // pieces that don't fit this business (the count leaves them out)
  said: string; // what's loudest, in their words
  whyNow: string; // what would make the round worth it, in their words
  drive: string | null; // what they want this to give them (lib/course.ts → DRIVES)
  profile: Profile; // their page: one answer per lesson
  picks: string[]; // their messy list: plays they want, beyond this week's
  day: string | null; // their Messy Launch day (RULES.day)
  nudge: string | null; // how to remind them (RULES.nudge)
  nudgedOn: string | null; // the last day a reminder went out (YYYY-MM-DD), so it's once a day at most
  log: DayNote[]; // "done for today": what they did and what's next, newest last
  ai: { on: string; n: number } | null; // AI replies used on a given day (YYYY-MM-DD), for the daily cap
  aware: Aware; // the awareness builder (lib/aware.ts)
  startedAt: string;
  intakeAt: string | null; // null until they've told us where things stand
};

// One "done for today" note. `on` is the day (YYYY-MM-DD).
// On an on-your-own plan the member checks their own work. When the owner reads
// it and writes back, the note is added under this line, so both sides can
// tell a person's words from the board's.
export const LOOK_MARK = "A person looked at this:";

export type DayNote = { on: string; did: string; next: string };
export const LOG_KEEP = 60;

// The AI team answers this many times a day per plan. Past it, the board still
// answers; the helpers are back the next day. Keeps a cheap plan cheap to run.
export const AI_DAILY = 12;
export const aiUsed = (plan: PlanData, today: string) => (plan.ai?.on === today ? plan.ai.n : 0);

export const MAP_KEY = "map"; // the "start here" section

const PARTS: Part[] = ["WORK", "MONEY", "MEETINGS", "AWARENESS"];
const FOUND = SITE.problems.AWARENESS.options.map((o) => o.key);
const THEN = [...SITE.problems.MEETINGS.options.map((o) => o.key), "repeat"];

const clampInt = (v: unknown, lo: number, hi: number): number | null => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= lo && n <= hi ? n : null;
};
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const keys = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((k): k is string => typeof k === "string" && ALL_KEYS.includes(k)))] : [];

export function newPlan(mode: PlanMode, trade: string | null | undefined): PlanData {
  const t = findTrade(trade ?? "");
  return {
    v: 2,
    mode,
    door: "running",
    trade: t?.key ?? "other",
    loudest: null,
    have: [],
    // some pieces don't fit some kinds of work (a top option, on commission)
    skip: keys(t?.skip),
    said: "",
    whyNow: "",
    drive: null,
    profile: {},
    picks: [],
    day: null,
    nudge: null,
    nudgedOn: null,
    log: [],
    ai: null,
    aware: EMPTY_AWARE,
    startedAt: new Date().toISOString(),
    intakeAt: null,
  };
}

// Whatever is stored, read it into a plan we can trust. Anything that isn't
// one of our own keys is dropped, so a hand-edited row can't break a page.
export function readPlan(json: unknown): PlanData | null {
  if (!json || typeof json !== "object" || Array.isArray(json)) return null;
  const j = json as Record<string, unknown>;
  const fear = clampInt(j.fear, 1, 10);
  const door: Door = j.door === "starting" ? "starting" : "running";
  const trade = tradeOrOther(text(j.trade, 16));
  const saved = readSaved(j, door, trade);
  return {
    v: 2,
    mode: j.mode === "SOLO" ? "SOLO" : "COACHED",
    door,
    trade: trade.key,
    drive: saved.drive,
    profile: saved.profile,
    picks: keys(j.picks),
    day: RULES.day.choices.some((c) => c.key === j.day) ? (j.day as string) : null,
    nudge: RULES.nudge.choices.some((c) => c.key === j.nudge) ? (j.nudge as string) : null,
    nudgedOn: /^\d{4}-\d{2}-\d{2}$/.test(text(j.nudgedOn, 10)) ? text(j.nudgedOn, 10) : null,
    log: (Array.isArray(j.log) ? j.log : [])
      .map((n: unknown) => {
        const r = (n && typeof n === "object" ? n : {}) as Record<string, unknown>;
        return { on: text(r.on, 10), did: text(r.did, 200), next: text(r.next, 200) };
      })
      .filter((n: DayNote) => /^\d{4}-\d{2}-\d{2}$/.test(n.on) && (n.did || n.next))
      .slice(-LOG_KEEP),
    ai: j.ai && typeof j.ai === "object" && /^\d{4}-\d{2}-\d{2}$/.test(text((j.ai as Record<string, unknown>).on, 10)) ? { on: text((j.ai as Record<string, unknown>).on, 10), n: clampInt((j.ai as Record<string, unknown>).n, 0, 999) ?? 0 } : null,
    aware: readAware(j.aware),
    loud: LOUD.some((l) => l.key === j.loud) ? (j.loud as string) : undefined,
    loudest: PARTS.includes(j.loudest as Part) ? (j.loudest as Part) : null,
    found: FOUND.includes(j.found as string) ? (j.found as string) : undefined,
    then: THEN.includes(j.then as string) ? (j.then as string) : undefined,
    fear: fear ?? undefined,
    full: FULL.some((f) => f.key === j.full) ? (j.full as string) : undefined,
    have: keys(j.have),
    skip: keys(j.skip),
    said: text(j.said, 300),
    whyNow: text(j.whyNow, 300),
    startedAt: text(j.startedAt, 40) || new Date(0).toISOString(),
    intakeAt: text(j.intakeAt, 40) || null,
  };
}

// The intake questions. `paid` picks the door and `loud` the part; `book` and
// `reach` pre-tick two pieces in the form and shape the order here.
export const PAID = [
  { key: "yes", label: "Yes, it's my business" },
  { key: "some", label: "Sometimes. It's not a business yet." },
  { key: "no", label: "Not yet" },
];
export const BOOK = [
  { key: "one", label: "One link or number" },
  { key: "dm", label: "They message me" },
  { key: "varies", label: "It's different every time" },
];
export const REACH = [
  { key: "yes", label: "Yes, they're in one place" },
  { key: "scattered", label: "They're scattered" },
  { key: "none", label: "I don't have their numbers" },
];

// What the intake form sends, read the same careful way.
export function intakeFrom(formData: FormData, current: PlanData): PlanData {
  const one = (k: string) => String(formData.get(k) ?? "");
  const door: Door = one("paid") === "yes" ? "running" : "starting";
  const loud = LOUD.find((l) => l.key === one("loud"));
  const fear = clampInt(one("fear"), 1, 10);
  const trade = findTrade(one("trade")) ?? findTrade(current.trade);
  return {
    ...current,
    door,
    trade: trade?.key ?? "other",
    // a different kind of work brings its own "doesn't fit" pieces with it
    skip: trade && trade.key !== current.trade ? keys(trade.skip) : current.skip,
    loud: loud?.key,
    loudest: loud?.part ?? null,
    found: FOUND.includes(one("found")) ? one("found") : undefined,
    // "they ask, then don't book" is the vanish story; no one way to book is its own
    then: one("book") === "varies" ? "nostep" : loud?.key === "book" ? "vanish" : undefined,
    fear: fear ?? undefined,
    full: FULL.some((f) => f.key === one("full")) ? one("full") : undefined,
    have: keys(formData.getAll("have").map(String)),
    said: text(one("said"), 300),
    whyNow: text(one("whyNow"), 300),
    intakeAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Where a plan stands, from its rows.
// ---------------------------------------------------------------------------

// had: in place before we started · built: put in place here · review: turned
// in, waiting to be looked at · now: this week's move · open: not yet ·
// skip: doesn't fit this business
export type PieceStatus = "had" | "built" | "review" | "now" | "open" | "skip";

type TaskRow = {
  id: string;
  title: string;
  details: string | null;
  status: string;
  dueDate: Date | null;
  submissionNote: string | null;
  reviewNote: string | null;
  pieceKey: string | null;
  createdAt: Date;
};
type SectionRow<I> = { id: string; title: string; order: number; pieceKey: string | null; items: I[] };

export type PlanWeek<T extends TaskRow, I> = { week: number; piece: Piece; task: T; section: SectionRow<I> | null };

export type PlanState<T extends TaskRow, I> = {
  plan: PlanData;
  trade: Trade;
  status: Record<string, PieceStatus>;
  placed: Set<string>;
  count: number; // pieces in place…
  total: number; // …of the ones that fit this business
  had: number; // how many were in place on day one
  weeks: PlanWeek<T, I>[]; // every week so far, oldest first
  current: PlanWeek<T, I> | null; // the move under way, if any
  week: number; // the week they're on
  round: number; // weeks in a round
  next: Suggestion[]; // next in line + a quick win (empty while a move is under way)
  stage: Part | "LAUNCH" | null; // the stretch they're on: a part, the push, or what's left
  lessons: Lesson[]; // this part's questions…
  lessonsLeft: number; // …and how many are still unanswered
  list: Play[]; // the pick list for the stretch they're on, best first
  needsIntake: boolean; // hasn't started yet: why they're here, and the ground rules
  launched: boolean;
  lookBack: boolean; // a round is done: look back before picking again
  map: SectionRow<I> | null;
};

// One line of the pick list.
export type Play = Suggestion & {
  ready: boolean; // nothing it leans on is missing
  waits: string[]; // …or the names of what has to be there first
  start: boolean; // the one we'd start with
  mine: boolean; // on their list
  extra: boolean; // one of the extra plays, not a piece on the board
};

export function planState<T extends TaskRow, I>(
  planJson: unknown,
  sections: SectionRow<I>[],
  tasks: T[]
): PlanState<T, I> | null {
  const plan = readPlan(planJson);
  if (!plan) return null;
  const trade = tradeOrOther(plan.trade);

  // the push runs two weeks; everything else runs one
  let at = 1;
  const weeks: PlanWeek<T, I>[] = tasks
    .filter((t) => t.pieceKey && findPiece(t.pieceKey))
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .map((task) => {
      const piece = findPiece(task.pieceKey)!;
      const row = { week: at, piece, task, section: sections.find((s) => s.pieceKey === task.pieceKey) ?? null };
      at += weeksFor(piece);
      return row;
    });

  const built = weeks.filter((w) => w.task.status === "APPROVED").map((w) => w.piece.key);
  const current = weeks.find((w) => w.task.status !== "APPROVED") ?? null;
  const placed = placedFor(plan, built);
  const fits = keysFor(plan);

  const status: Record<string, PieceStatus> = {};
  for (const key of ALL_KEYS) {
    status[key] = !fits.includes(key) ? "skip" : built.includes(key) ? "built" : placed.has(key) ? "had" : "open";
  }
  if (current) status[current.piece.key] = current.task.status === "SUBMITTED" ? "review" : "now";

  const week = current ? current.week : at;

  // the stretch they're on, its questions, and its pick list
  const stage = stageOf(built.length);
  const lessons = stage && stage !== "LAUNCH" ? lessonsOf(stage) : [];
  const offered = current ? [] : staged(plan, placed, built.length);
  const inStage = stage && stage !== "LAUNCH" ? offered.filter((s) => s.piece.part === stage || (plan.door === "starting" && stage === "MEETINGS" && s.piece.key === "yes")) : offered;
  // the extra plays: this part's during the course, the starred ones for the
  // push, and whatever is left once the six weeks are done
  const more: Suggestion[] = current
    ? []
    : EXTRAS.filter((p) => !placed.has(p.key) && (stage === "LAUNCH" ? plan.picks.includes(p.key) : stage ? p.part === stage : true)).map((piece) => ({ piece, because: piece.why[0] }));
  const rows = [...(inStage.length ? inStage : offered), ...more].map((s) => {
    const waits = needsOf(s.piece.key, plan.door).filter((n) => !placed.has(n));
    return {
      ...s,
      ready: waits.length === 0,
      waits: waits.map((n) => findPiece(n)?.name ?? n),
      start: false,
      mine: plan.picks.includes(s.piece.key),
      extra: !ALL_KEYS.includes(s.piece.key),
    };
  });
  // the board's own pieces lead; someone who needs one win first starts with
  // the quickest of them that can be done now
  const can = rows.filter((r) => r.ready && !r.extra);
  const quick = findDrive(plan.drive)?.quick ? [...can].sort((a, b) => a.piece.mins - b.piece.mins)[0] : undefined;
  const first = quick ?? can[0] ?? rows[0];
  const list: Play[] = rows.map((r) => ({ ...r, start: r === first }));

  return {
    plan,
    trade,
    status,
    placed,
    count: fits.filter((k) => placed.has(k)).length,
    total: fits.length,
    had: fits.filter((k) => placed.has(k) && !built.includes(k)).length,
    weeks,
    current,
    week,
    round: OFFER.weeks,
    next: !current && plan.intakeAt ? nextTwo(plan, placed, built.length) : [],
    stage,
    lessons,
    lessonsLeft: lessons.filter((l) => !plan.profile[l.key]).length,
    list,
    needsIntake: !plan.intakeAt,
    launched: built.includes(LAUNCH.key),
    lookBack: !current && built.length > 0 && week > OFFER.weeks,
    map: sections.find((s) => s.pieceKey === MAP_KEY) ?? null,
  };
}

// ---------------------------------------------------------------------------
// The rows a week is made of.
// ---------------------------------------------------------------------------

// The first move is small on purpose and due in three days: the first review
// is the moment a client sees what they signed up for. The push runs two weeks.
export const weeksFor = (piece: Piece) => (piece.key === LAUNCH.key ? 2 : 1);
export const dueDays = (piece: Piece, week: number) => (piece.key === LAUNCH.key ? 14 : week === 1 ? 3 : 7);
// What a move is called: the step it belongs to. Four steps, one per part,
// in course order. The push after them is the launch; anything later is a play.
export const STEPS = 4;
export const weekLabel = (piece: Piece, week: number) => (piece.key === LAUNCH.key ? "The launch" : week <= STEPS ? `Step ${week}` : "Another play");

// `dated` is for a coached plan, where the coach keeps the pace. On your own
// only the push carries a date (a push without an end isn't one).
export function weekRows(piece: Piece, trade: Trade, week: number, dated = true) {
  const move = piece.move(trade);
  return {
    section: { title: `${weekLabel(piece, week)} · ${piece.name}`, order: week, pieceKey: piece.key },
    items: [
      { title: `Why “${piece.name}” works`, type: "LESSON", content: piece.why.join("\n\n") },
      ...piece.steps(trade).map((step) => ({ title: step, type: "ASSIGNMENT", content: null as string | null })),
    ].map((it, order) => ({ ...it, order })),
    task: {
      title: move.title,
      details: `${move.body}\n\nTurn in: ${piece.proof}`,
      assignedTo: "CLIENT",
      pieceKey: piece.key,
      dueDate: dated || piece.key === LAUNCH.key ? new Date(Date.now() + dueDays(piece, week) * 24 * 60 * 60 * 1000) : null,
    },
  };
}

// The "start here" section every plan opens with: how this works, in four
// short reads. The first move comes right after the client feeds the business in.
export function mapRows(mode: PlanMode) {
  return {
    section: { title: "Start here", order: 0, pieceKey: MAP_KEY },
    items: [
      {
        title: "Four parts. Sixteen pieces.",
        type: "OVERVIEW",
        content:
          "A business that runs has four parts: the work, money, meetings and awareness. Each part has four pieces. A piece is something that exists when it's done: a named offer, a price you can say, one link people book through.\n\nYou already have some of them. The board shows which, and what's left.",
      },
      {
        title: "We build it backwards.",
        type: "LESSON",
        content:
          "Most advice starts with “get more attention.” We start from the work you already do well, then money, then meetings, then awareness.\n\nThat way, when more people do find you, there's one thing to buy, a price that pays, and a way to say yes.",
      },
      {
        title: "Four steps, one piece at a time.",
        type: "LESSON",
        content:
          mode === "SOLO"
            ? "The work first, then money, then meetings, then awareness, then a two-week launch. Go at your pace. Every step runs the same way: four quick questions, pick one play, do its small steps, get it off your phone, check it against the list.\n\nSmall on purpose: a week you finish beats a month you plan."
            : "The work first, then money, then meetings, then awareness, then a two-week launch. Go at your pace. Every step runs the same way: four quick questions, pick one play, do its small steps, turn in the proof. We write back with what worked, the one thing to fix, and the call.\n\nSmall on purpose: a week you finish beats a month you plan.",
      },
      {
        title: "Stuck for twenty minutes? Ask.",
        type: "LESSON",
        content:
          mode === "SOLO"
            ? "There's a “Stuck?” box on every week. Type the question the way you'd say it. You get the next small step, the call a coach would make, and what to search to watch someone do it.\n\nIt gives you direction, not a finished answer. The answer has to be yours for it to work in your business."
            : "There's a “Stuck?” box on every week. Type the question the way you'd say it. You get the next small step, the call a coach would make, and what to search to watch someone do it. One tap sends the same question to your coach.\n\nIt gives you direction, not a finished answer. The answer has to be yours for it to work in your business.",
      },
    ].map((it, order) => ({ ...it, order })),
  };
}

// "Week 3 of 6", and "round 2" once they're past the first six.
// Where they are, in steps. No clock in it: the pace is theirs.
export function weekOf(s: { stage: Part | "LAUNCH" | null; needsIntake?: boolean; launched?: boolean }) {
  if (s.needsIntake) return "Before step one";
  if (s.stage === "LAUNCH") return "The launch";
  if (s.stage) return `Step ${COURSE.indexOf(s.stage) + 1} of ${STEPS}`;
  return s.launched ? "Four steps and a launch, done" : "Past the four steps";
}

export function planSummary(s: { count: number; total: number; stage: Part | "LAUNCH" | null; needsIntake?: boolean; launched?: boolean }) {
  return `${s.count} of ${s.total} in place · ${weekOf(s).toLowerCase()}`;
}
