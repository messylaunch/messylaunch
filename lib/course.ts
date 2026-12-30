// The four steps, as lessons.
//
// Four parts in a fixed order (the work, money, meetings, awareness), four
// short lessons each. Every lesson is the same shape: a clip of a few seconds
// (lib/clips.ts), then one easy question. The answer is written onto one line
// of "your page" (components/page/BusinessPage.tsx): their business on one
// sheet. After the four lessons of a part comes the pick list: the plays of
// that part from lib/board.ts.
//
// The first part is also level one of the public demo, so a visitor's answers
// on the site are the same answers their account starts with.
//
// Like the notes, a visitor sends keys wherever there is a key to send. The
// only free text is a short line in their own words, cleaned and capped here.

import type { Door, Part } from "./board";
import { SITE, type Trade } from "./site";

export type Choice = { key: string; label: string; say?: string };

// choice: tap one (or type a line when `own` is set) · line: one short line ·
// money: a dollar figure · scale: 1 to 10
export type FieldKind = "choice" | "line" | "money" | "scale";

export type Lesson = {
  key: string; // the line on the page this lesson fills
  part: Part;
  title: string;
  says: string; // what the clip says, in a sentence or two
  label: string; // the name of the line on the page
  kind: FieldKind;
  ask: (d: Door, t: Trade) => string; // the question: two lines at most
  choices?: (d: Door, t: Trade) => Choice[];
  own?: string; // placeholder, when they may type their own words instead
  scale?: { low: string; high: string };
};

// One answer: the choice they tapped (if any) and the words that go on the page.
export type Answer = { c?: string; t: string };
export type Profile = Record<string, Answer>;

export const LINE_MAX = 140;

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const tradeChoices = (prefix: string, list: string[] | undefined): Choice[] =>
  (list ?? []).map((say, i) => ({ key: `${prefix}${i}`, label: cap(say), say }));

const ANYONE: Choice[] = [
  { key: "busy", label: "Busy people who want it handled", say: "busy people who want it handled" },
  { key: "burned", label: "People burned by the last one", say: "people who got burned last time" },
];
const ANY_WORRY: Choice[] = [
  { key: "ripped", label: "Getting ripped off", say: "getting ripped off" },
  { key: "wrong", label: "It going wrong", say: "it going wrong" },
  { key: "cost", label: "Not knowing what it should cost", say: "guessing what it should cost" },
];

export const LESSONS: Lesson[] = [
  // ---- Week 1 · The work ----
  {
    key: "person",
    part: "WORK",
    title: "Your person",
    says: "You don't need everyone. You need more of the ones you'd happily take ten of.",
    label: "Who it's for",
    kind: "choice",
    ask: (d, t) => (d === "starting" ? "Who keeps asking you for help with this?" : `Who's the ${t.one} you'd happily have ten more of?`),
    choices: (_d, t) => [...tradeChoices("p", t.people), ...ANYONE],
    own: "Or say who, in your words",
  },
  {
    key: "worry",
    part: "WORK",
    title: "What they're really worried about",
    says: "It's rarely the thing you sell. Name the worry and they feel like you mean them.",
    label: "What they're worried about",
    kind: "choice",
    ask: (d) => (d === "starting" ? "When they ask you, what are they nervous about?" : "When they reach out, what are they actually worried about?"),
    choices: (_d, t) => [...tradeChoices("w", t.worries), ...ANY_WORRY],
    own: "Or the worry, in your words",
  },
  {
    key: "thing",
    part: "WORK",
    title: "The one thing",
    says: "People can't buy “whatever you need.” They buy one thing with a name.",
    label: "The one thing",
    kind: "choice",
    ask: (d) => (d === "starting" ? "What do they ask you for most?" : "Of everything you do, which would you sell ten more of?"),
    choices: (_d, t) => tradeChoices("t", t.things),
    own: "Or name it yourself",
  },
  {
    key: "line",
    part: "WORK",
    title: "One line",
    says: "Put the three together. A friend should be able to say it back.",
    label: "Your line",
    kind: "line",
    ask: () => "Here's your line. Fix it until it sounds like you.",
  },

  // ---- Week 2 · Money ----
  {
    key: "cost",
    part: "MONEY",
    title: "What a job really costs",
    says: "Your time is a cost. So is the driving. Most people leave half of it out.",
    label: "What a job costs you",
    kind: "money",
    ask: (_d, t) => `What does one job cost you, all in? Count ${t.costs}.`,
  },
  {
    key: "price",
    part: "MONEY",
    title: "The small raise",
    says: "It costs $80 and you charge $100, so you keep $20. To keep $40 you don't charge $200. You charge $120.",
    label: "What you charge",
    kind: "money",
    ask: (d) => (d === "starting" ? "What would you charge for it today?" : "What do you charge for it now?"),
  },
  {
    key: "fear",
    part: "MONEY",
    title: "Say it out loud",
    says: "A price you can't say is a price you'll discount. It gets easier every time you say it.",
    label: "Saying it feels",
    kind: "scale",
    ask: () => "Saying your price out loud feels…",
    scale: { low: "Easy", high: "Terrifying" },
  },
  {
    key: "getpaid",
    part: "MONEY",
    title: "Getting paid",
    says: "The best price in the world doesn't count until it lands.",
    label: "When you get paid",
    kind: "choice",
    ask: () => "When does the money actually land?",
    choices: () => [
      { key: "before", label: "Before I start" },
      { key: "day", label: "On the day" },
      { key: "after", label: "An invoice after" },
      { key: "late", label: "When they remember" },
    ],
  },

  // ---- Week 3 · Meetings ----
  {
    key: "book",
    part: "MEETINGS",
    title: "One way to say yes",
    says: "If people have to ask how to book you, most won't.",
    label: "How they book",
    kind: "choice",
    ask: () => "How does someone book you today?",
    choices: () => [
      { key: "one", label: "One link or number" },
      { key: "dm", label: "They message me" },
      { key: "varies", label: "It's different every time" },
    ],
  },
  {
    key: "ask",
    part: "MEETINGS",
    title: "“How much?”",
    says: "Answer with a question first. The price lands better once they've told you what they need.",
    label: "Your “how much?” answer",
    kind: "choice",
    ask: () => "What do you say when someone asks the price?",
    choices: () => [
      { key: "number", label: "I give the number" },
      { key: "depends", label: "I say it depends" },
      { key: "question", label: "I ask what they need first" },
      { key: "dodge", label: "I change the subject" },
    ],
  },
  {
    key: "then",
    part: "MEETINGS",
    title: "The follow-up",
    says: "Most yeses come after the second message. Silence usually means busy, not no.",
    label: "After they ask",
    kind: "choice",
    ask: () => SITE.problems.MEETINGS.question,
    choices: () => SITE.problems.MEETINGS.options.map((o) => ({ key: o.key, label: o.label })),
  },
  {
    key: "back",
    part: "MEETINGS",
    title: "Coming back",
    says: "The quickest work is someone who already paid you once.",
    label: "Past customers last heard from you",
    kind: "choice",
    ask: (_d, t) => `When did your past ${t.who} last hear from you?`,
    choices: () => [
      { key: "month", label: "This month" },
      { key: "while", label: "A while ago" },
      { key: "never", label: "Not since the job" },
    ],
  },

  // ---- Week 4 · Awareness ----
  {
    key: "own",
    part: "AWARENESS",
    title: "People you own",
    says: "A list you can text any day beats a feed you have to win every morning.",
    label: "Who you can reach",
    kind: "choice",
    ask: (_d, t) => `Could you text your past ${t.who} today?`,
    choices: () => [
      { key: "yes", label: "Yes, they're in one place" },
      { key: "scattered", label: "They're scattered" },
      { key: "none", label: "I don't have their numbers" },
    ],
  },
  {
    key: "feeder",
    part: "AWARENESS",
    title: "Someone who sends you work",
    says: "Somebody sees your customer right before you do. One good partner can out-send a year of posting.",
    label: "Who sends you work",
    kind: "choice",
    ask: (_d, t) => `Who sees your ${t.one} right before you do?`,
    choices: (_d, t) =>
      t.feeder
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3)
        .map((say, i) => ({ key: `f${i}`, label: cap(say), say: say.toLowerCase() })),
    own: "Or a name you already have in mind",
  },
  {
    key: "question",
    part: "AWARENESS",
    title: "Your weekly three",
    says: "Three posts, three jobs: answer the question you always get, show the work, say how to book.",
    label: "The question you always get",
    kind: "line",
    ask: (_d, t) => `What do ${t.who} ask you every single week?`,
    own: "The question, the way they say it",
  },
  {
    key: "push",
    part: "AWARENESS",
    title: "A push",
    says: "One offer, one reason to act now, two weeks. Everything you've built points at it.",
    label: "What you'd push",
    kind: "line",
    ask: () => "If you pushed one thing for two weeks, what would it be?",
    own: "One offer",
  },
];

// The ground rules, asked once at the start of week 1.
export const RULES = {
  title: "Ground rules",
  lines: ["One move at a time.", "Done means it left your phone.", "Rough beats perfect.", "We decide together, and it's okay."],
  day: {
    ask: "Which day is your Messy Launch day?",
    choices: [
      { key: "mon", label: "Mon" },
      { key: "tue", label: "Tue" },
      { key: "wed", label: "Wed" },
      { key: "thu", label: "Thu" },
      { key: "fri", label: "Fri" },
      { key: "sat", label: "Sat" },
      { key: "sun", label: "Sun" },
    ] satisfies Choice[],
  },
  nudge: {
    ask: "How should we nudge you?",
    choices: [
      { key: "push", label: "Remind me here on my day" },
      { key: "none", label: "Don't. I'll remember." },
    ] satisfies Choice[],
  },
};
export const DAY_NAME: Record<string, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

export const PART_ORDER: Part[] = ["WORK", "MONEY", "MEETINGS", "AWARENESS"];
export const lessonsOf = (part: Part) => LESSONS.filter((l) => l.part === part);
export const findLesson = (key: string) => LESSONS.find((l) => l.key === key);

// Level one of the public demo: the first part.
export const DEMO_PART: Part = "WORK";
export const DEMO = lessonsOf(DEMO_PART);

// ---------------------------------------------------------------------------
// Reading answers. Whatever arrives (from a browser, a form, a stored row), an
// answer is kept only if it is one of our choices or a short cleaned line.
// ---------------------------------------------------------------------------

export function cleanLine(v: unknown, max = LINE_MAX): string {
  if (typeof v !== "string") return "";
  return v
    .replace(/[\u0000-\u001f\u007f<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function money(v: unknown): string {
  const n = Math.round(Number(String(v ?? "").replace(/[^\d.]/g, "")));
  return Number.isFinite(n) && n > 0 && n < 10_000_000 ? `$${n.toLocaleString("en-US")}` : "";
}

export function readAnswer(lesson: Lesson, raw: unknown, door: Door, trade: Trade): Answer | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as { c?: unknown; t?: unknown };
  if (lesson.kind === "money") {
    const t = money(r.t);
    return t ? { t } : null;
  }
  if (lesson.kind === "scale") {
    const n = Math.round(Number(r.c ?? r.t));
    return Number.isFinite(n) && n >= 1 && n <= 10 ? { c: String(n), t: `${n} out of 10` } : null;
  }
  if (lesson.kind === "choice" && typeof r.c === "string") {
    const hit = lesson.choices?.(door, trade).find((c) => c.key === r.c);
    if (hit) return { c: hit.key, t: hit.label };
  }
  // their own words: only where the lesson takes a line
  if (lesson.kind === "line" || lesson.own) {
    const t = cleanLine(r.t);
    return t ? { t } : null;
  }
  return null;
}

export function readProfile(raw: unknown, door: Door, trade: Trade, only?: Lesson[]): Profile {
  const out: Profile = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const j = raw as Record<string, unknown>;
  for (const l of only ?? LESSONS) {
    const a = readAnswer(l, j[l.key], door, trade);
    if (a) out[l.key] = a;
  }
  return out;
}

// The words an answer puts into a sentence: a choice's short form, or what they typed.
function said(lesson: Lesson | undefined, a: Answer | undefined, door: Door, trade: Trade): string {
  if (!a) return "";
  const hit = a.c ? lesson?.choices?.(door, trade).find((c) => c.key === a.c) : undefined;
  if (hit) return hit.say ?? hit.label.toLowerCase();
  // typed: leave their capitals alone, except a plain leading capital
  return /^[A-Z][a-z]/.test(a.t) ? a.t[0].toLowerCase() + a.t.slice(1) : a.t;
}

// "I help [who] get [what] without [the worry]." Built from the first three
// answers; they fix it until it sounds like them.
export function draftLine(p: Profile, door: Door, trade: Trade): string {
  const who = said(findLesson("person"), p.person, door, trade);
  const what = said(findLesson("thing"), p.thing, door, trade);
  const worry = said(findLesson("worry"), p.worry, door, trade);
  if (!who || !what) return "";
  // a line that would run past the edge drops its last clause, never its last word
  const full = `I help ${who} get ${what}${worry ? ` without ${worry}` : ""}.`;
  return cleanLine(full.length <= LINE_MAX ? full : `I help ${who} get ${what}.`, LINE_MAX);
}

export const answered = (p: Profile, lessons: Lesson[]) => lessons.filter((l) => p[l.key]).length;

// "Here's what I heard": two sentences per part, from their own answers. Plain
// code, so it reads the same with or without an AI key.
export function heard(part: Part, p: Profile, door: Door, trade: Trade): string {
  const s = (k: string) => said(findLesson(k), p[k], door, trade);
  const t = (k: string) => p[k]?.t ?? "";
  switch (part) {
    case "WORK":
      return [p.line ? t("line") : "", s("worry") ? `What they're really buying is not having to worry about ${s("worry")}.` : ""].filter(Boolean).join(" ");
    case "MONEY": {
      const cost = Number(t("cost").replace(/[^\d]/g, ""));
      const price = Number(t("price").replace(/[^\d]/g, ""));
      const keep = cost && price ? price - cost : 0;
      return [
        cost && price ? (keep > 0 ? `A job costs you ${t("cost")} and you charge ${t("price")}, so you keep $${keep.toLocaleString("en-US")}.` : `A job costs you ${t("cost")} and you charge ${t("price")}. Right now the job is paying for itself and not for you.`) : "",
        keep > 0 ? `Charging $${keep.toLocaleString("en-US")} more would double what you keep.` : "",
        p.getpaid?.c === "late" || p.getpaid?.c === "after" ? "The money lands late, so that's worth fixing early." : "",
      ]
        .filter(Boolean)
        .join(" ");
    }
    case "MEETINGS":
      return [
        p.book?.c === "one" ? "There's one way to book you." : p.book ? "There isn't one clear way to book you yet." : "",
        p.ask?.c === "question" ? "You already answer “how much?” with a question." : p.ask ? "The price is landing before the reason to book." : "",
        p.back?.c === "month" ? "Past customers hear from you." : p.back ? "Past customers haven't heard from you in a while. That's the quickest work there is." : "",
      ]
        .filter(Boolean)
        .join(" ");
    case "AWARENESS":
      return [
        p.own?.c === "yes" ? "Your past customers are in one place you can text." : p.own ? "Your past customers aren't in one place yet." : "",
        s("feeder") ? `The person to get to know: ${s("feeder")}.` : "",
        t("question") ? `Your first post answers “${t("question")}”` : "",
      ]
        .filter(Boolean)
        .join(" ");
  }
}

// Answers that say a board piece is already true. Offered pre-ticked on the
// pick list; the person still confirms each one.
export function suggestHave(p: Profile): string[] {
  const out: string[] = [];
  if (p.book?.c === "one") out.push("way");
  if (p.ask?.c === "question") out.push("answer");
  if (p.back?.c === "month") out.push("back");
  if (p.own?.c === "yes") out.push("list");
  if (p.cost) out.push("number");
  return out;
}

// ---------------------------------------------------------------------------
// Why they're doing it, and the two ways the next four months can go.
//
// People come in at different places. Some need one win before any of it feels
// real; some are past that and want to build something that looks after other
// people. The question is the same for all of them ("what do you want this to
// give you?"); the answer changes the words they see and what the plan puts
// first. "ahead" is what they're building toward, never a promise about sales.
// "same" is the honest cost of leaving it: nothing dramatic, just the same.
// ---------------------------------------------------------------------------

export type Drive = {
  key: string;
  label: string; // what they tap
  short: string; // on the page: "Why: …"
  ahead: string; // where the steps lead
  same: string; // four months from now if nothing changes
  quick?: boolean; // start with the quickest win, so it turns real early
};

export const DRIVES: Drive[] = [
  {
    key: "win",
    label: "One win, so I know it's real",
    short: "one real win",
    ahead: "One real win in your hands: someone booked, paid, or said yes. Proof it works. The next one is easier.",
    same: "Four more months of meaning to, and still not knowing if it's real.",
    quick: true,
  },
  {
    key: "steady",
    label: "Money I can count on",
    short: "money I can count on",
    ahead: "Weeks you can see coming. A price that covers you. Fewer dead ones.",
    same: "The same great weeks and the same dead ones, with no way to tell which is next.",
  },
  {
    key: "time",
    label: "My time back",
    short: "my time back",
    ahead: "The same money from fewer jobs, and an evening that's yours.",
    same: "Just as busy this time next year, for the same money.",
  },
  {
    key: "name",
    label: "To be the one people send their friends to",
    short: "a name people pass on",
    ahead: "A name people pass on: partners who send you work, and customers who come back and bring someone.",
    same: "Still the best-kept secret in town.",
  },
  {
    key: "give",
    label: "To look after my people, and help more",
    short: "looking after my people",
    ahead: "More people helped, and enough coming in to look after your own and bring someone else along.",
    same: "The people you could have helped find somebody else. Or nobody.",
  },
];
export const findDrive = (key: string | null | undefined) => DRIVES.find((d) => d.key === key);
export const DRIVE_ASK = "What do you want this to give you?";

// The same two roads, for one part of the business.
export const STAKES: Record<Part, { same: string; ahead: string }> = {
  WORK: {
    same: "People still can't say what you do, so they can't send anyone your way.",
    ahead: "One line a friend can repeat. Word of mouth finally has something to carry.",
  },
  MONEY: {
    same: "Full weeks that don't add up. The price stays where the nerves put it.",
    ahead: "A price you can say without flinching, and more of every job kept.",
  },
  MEETINGS: {
    same: "People ask, then drift. You keep chasing, or you keep waiting.",
    ahead: "Interest has somewhere to go, and the people who already paid come back.",
  },
  AWARENESS: {
    same: "Good weeks and dead ones, and no say in which.",
    ahead: "The right people hear about you on a schedule, not by luck.",
  },
};

// The steps between here and there, in three lines.
export const ROAD = {
  title: "Two ways the next four months go.",
  same: "If nothing changes",
  ahead: "One move at a time",
  steps: ["Three questions. A small action plan, free.", "Then four steps, one small move at a time. Your pace.", "A person reads what you make. It ends with a launch."],
  fine: "That's the plan. What it earns is up to your market, and we won't pretend otherwise.",
  // before we know why they're here
  anyone: {
    same: "Same bio. Same price. Same “I should really…”",
    ahead: "Your business on one page, the four parts in place and a launch behind you.",
  },
};

// What a lead (and later a plan) keeps from level one: why, and the lines.
export type Saved = { drive: string | null; profile: Profile };

export function readSaved(raw: unknown, door: Door, trade: Trade, only?: Lesson[]): Saved {
  const j = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return { drive: findDrive(typeof j.drive === "string" ? j.drive : "")?.key ?? null, profile: readProfile(j.profile, door, trade, only) };
}
