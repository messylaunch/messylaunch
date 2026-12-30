// The small action plan: the script behind what we send a visitor.
//
// The site does a coach's first ten minutes. It names the problem for free,
// then asks three more questions (where customers come from now, where it
// stalls, what they already tried), and builds a short plan from the answers:
// what we heard, where it's really stuck, three small moves with the exact
// words, and one question back. That plan is what they give an email for.
//
// Everything here is plain code and plain words, so the owner can read every
// line in Mission Control → The script, and so the same answers always make
// the same plan. The visitor sends keys, never words; `readDig` re-reads them.
// Rules: every move leans on something from the `Trade`; no earnings promises;
// "usually" where we mean usually. Why it's shaped this way: docs/research/.

import type { Door, Part } from "./board";
import { SITE, findFirstNote, findNote, validAnswer, type Trade } from "./site";

export type SourceKey = "know" | "person" | "online" | "unsure";
type Opt = { key: string; label: string; sub?: string };

// --- The questions -----------------------------------------------------------

// Question 1. Customers come from three places. Most owners lean on one and
// can't see the other two. That's the gap this question finds.
export const SOURCES: Record<SourceKey, { label: string; sub: string; short: string }> = {
  know: { label: "People who already know me", sub: "Past customers, referrals, friends and family", short: "people who already know you" },
  person: { label: "Out in person", sub: "Events, knocking, the places my customers already are", short: "meeting people in person" },
  online: { label: "Online", sub: "Posts, search, ads, a website", short: "the internet" },
  unsure: { label: "Honestly, I'm not sure", sub: "It just sort of happens", short: "you're not sure where" },
};
const SOURCE_KEYS: SourceKey[] = ["know", "person", "online", "unsure"];

// Question 2, per problem: where exactly it stalls. One level under the label.
export const STALLS: Record<Part, Opt[]> = {
  AWARENESS: [
    { key: "quiet", label: "I go quiet for weeks", sub: "I only put myself out there when work is slow" },
    { key: "same", label: "The same few people see me", sub: "It never reaches anyone new" },
    { key: "noask", label: "People see it. Nobody reaches out", sub: "Likes, nods, no messages" },
    { key: "random", label: "It's random", sub: "I can't tell what's working" },
  ],
  MEETINGS: [
    { key: "ghost", label: "They ask the price, then vanish", sub: "One message and they're gone" },
    { key: "slow", label: "I get back to them late", sub: "I'm on a job when they ask" },
    { key: "think", label: "“Let me think about it”", sub: "And I never hear back" },
    { key: "noshow", label: "They book, then don't show", sub: "Or cancel the day of" },
  ],
  MONEY: [
    { key: "low", label: "My price is too low and I know it", sub: "I'm scared to raise it" },
    { key: "discount", label: "I drop the price when they push", sub: "Before they even say no" },
    { key: "extras", label: "I throw in extra for free", sub: "The job grows, the price doesn't" },
    { key: "chase", label: "I wait to get paid", sub: "Or I have to chase it" },
  ],
  WORK: [
    { key: "what", label: "I'm not sure what exactly to offer", sub: "I can do a lot of things" },
    { key: "price", label: "I don't know what to charge", sub: "So I say “whatever you think”" },
    { key: "ask", label: "I haven't asked anyone to pay", sub: "It feels strange to ask" },
    { key: "time", label: "I don't have the time", sub: "It comes after everything else" },
  ],
};

// Question 3. What they already tried. We don't hand back what already failed.
export const TRIED: (Opt & { short: string; why: string })[] = [
  { key: "post", label: "Posting more", short: "posting more", why: "Posting more usually doesn't stick because it answers nothing. A post that answers the question your customers keep asking does more than ten that say you're open." },
  { key: "price", label: "Dropping my price", short: "dropping your price", why: "A lower price usually brings more of the wrong work, and it tells people the old price was a guess. The fix is almost never the number alone. It's what the number is attached to." },
  { key: "ads", label: "Paying for ads or a website", short: "paying for ads or a website", why: "Ads and websites send strangers to you. If the people who already know you aren't coming back or sending friends, strangers won't fix that. They'll just cost more." },
  { key: "ask", label: "Asking for referrals", short: "asking for referrals", why: "“Let me know if you know anyone” usually gets a nod and nothing else. Asking one person for one name, right after a job went well, is a different ask." },
  { key: "learn", label: "A course or a lot of videos", short: "a course or videos", why: "Courses usually stall because they hand you the whole thing at once. One small step you finish beats ten lessons you watched." },
  { key: "none", label: "Nothing yet", short: "nothing yet", why: "" },
];

export const DIG_ASK = {
  running: {
    source: { ask: "Where do most of your customers come from right now?", why: "Customers come from three places. Most owners lean on one. We want to see which one is yours." },
    stall: { ask: "Where exactly does it get stuck?", why: "The same problem has different causes. The plan changes depending on which one is yours." },
    tried: { ask: "What have you already tried?", why: "So we don't hand you back something that already didn't work." },
  },
  starting: {
    source: { ask: "Who has asked you for this so far?", why: "Your first paying customer is almost always someone close to the people who already asked." },
    stall: { ask: "What's really in the way?", why: "The first step changes depending on which one is yours." },
    tried: { ask: "What have you already tried?", why: "So we don't hand you back something that already didn't work." },
  },
} as const;

// What the site shows around the questions and the ask.
export const DIG_COPY = {
  cta: "Find where it's really stuck",
  ctaNote: "Three quick questions. Then we build your plan.",
  eyebrow: "Your small action plan",
  count: (n: number) => `Question ${n} of 3`,
  building: "Building your plan from what you said…",
  readyTitle: "Your plan is ready.",
  readyLead: "Three small moves, built from what you just told us. Not the whole thing. The first three.",
  heard: "What we heard",
  stuck: "Where it's really stuck",
  inside: "What's in your plan",
  locked: "The exact words are in your plan",
  where: "Where should we send it?",
  name: "First name",
  email: "Email",
  phone: "Phone (only if you'd like a text too)",
  send: "Send me my plan",
  sending: "Sending…",
  fine: "It opens right here too, the moment you tap. No call unless you ask for one. No list you can't leave.",
  skip: "Not ready to share an email? Keep going without it",
  errors: { name: "What's your first name?", email: "That email doesn't look right. Try it again?", down: "That didn't go through. Give it one more try." },
};

// --- Reading the keys back ---------------------------------------------------

export type Dig = { door: Door; note: string; answer: string; trade: string; source: SourceKey; stall: string; tried: string };

export function partOf(door: Door, noteId: string): Part | null {
  if (door === "starting") return findFirstNote(noteId) ? "WORK" : null;
  return findNote(noteId)?.problem ?? null;
}

// Only our own keys come back out. Anything else is dropped.
export function readDig(raw: unknown): Dig | null {
  const j = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : null;
  if (!j) return null;
  const s = (v: unknown) => (typeof v === "string" ? v.slice(0, 24) : "");
  const door: Door = j.door === "starting" ? "starting" : "running";
  const note = s(j.note);
  const part = partOf(door, note);
  if (!part) return null;
  const n = door === "running" ? findNote(note) : undefined;
  const answer = n && validAnswer(n, s(j.answer)) ? s(j.answer) : "";
  const trade = SITE.trades.find((t) => t.key === s(j.trade))?.key ?? "other";
  const source = SOURCE_KEYS.find((k) => k === j.source);
  const stall = STALLS[part].find((o) => o.key === j.stall)?.key;
  const tried = TRIED.find((o) => o.key === j.tried)?.key;
  if (!source || !stall || !tried) return null;
  return { door, note, answer, trade, source, stall, tried };
}

// --- The plan ----------------------------------------------------------------

export type PlanStep = { title: string; how: string; say?: string; mins: number };
export type ActionPlan = {
  part: Part;
  partName: string;
  trade: Trade;
  heard: string[]; // what they told us, said back
  stuck: { title: string; line: string }; // one level under the label
  gap: { title: string; line: string; have: SourceKey | null; missing: SourceKey[] }; // the three places customers come from
  triedNote: string; // why what they tried usually doesn't stick ("" when nothing yet)
  lesson: { title: string; says: string[] };
  steps: PlanStep[]; // three, in order
  when: string; // the line that gets a step done
  question: string; // one question back
};

const PART_NAME: Record<Part, string> = { WORK: "The work", MONEY: "Money", MEETINGS: "Meetings", AWARENESS: "Awareness" };

// One level under the label: what's actually going on, and the first move for
// exactly that. Written per stall, filled from the kind of work.
const STUCK: Record<Part, Record<string, (t: Trade) => { title: string; line: string; step: PlanStep }>> = {
  AWARENESS: {
    quiet: (t) => ({
      title: "You're visible only when you're worried.",
      line: `You reach out when work is slow and stop when it's busy. So by the time the slow week comes, nobody has heard from you in a month. It isn't a content problem. It's a rhythm problem.`,
      step: { title: "Pick one day. One message. Every week.", how: `Choose the day you're least busy. On that day, send one check-in to three past ${t.who}. Not a pitch. Put it on your calendar so it happens on the busy weeks too.`, say: t.back, mins: 10 },
    }),
    same: (t) => ({
      title: "You've run out of your own circle.",
      line: `The people who know you already know. To reach someone new you need someone else's circle, not more posts to yours.`,
      step: { title: "Borrow one circle.", how: `Someone already has your next ${t.who} in front of them: ${t.feeder}. Pick one you'd trust with your own customer. Ask what a good referral looks like for them, and offer to send them one first.`, say: `“I keep meeting people who need what you do. Who's a good fit for you? I'd like to send a few your way.”`, mins: 20 },
    }),
    noask: (t) => ({
      title: "You're showing the work. You're not telling them what to do next.",
      line: `People see ${t.proof} and think “nice.” Then they scroll on, because nothing told them how to get it. Most posts end without a next step.`,
      step: { title: "End every post with one step.", how: `Take your last good post, or take a new photo of ${t.proof}. Add one line at the end that tells them exactly what to do. One step, not three.`, say: `“Want this? Text me the word ‘${t.one}’ and I'll send you my next two openings.”`, mins: 10 },
    }),
    random: (t) => ({
      title: "You can't tell what's working, so you can't do more of it.",
      line: `Work shows up and you don't know why. That's why it feels random. It usually isn't: a few places are sending most of your ${t.who}, and you've never written them down.`,
      step: { title: "Ask one question for seven days.", how: `For one week, ask every new ${t.one}: “How'd you hear about me?” Write each answer in one note on your phone. At the end of the week, the top answer is where your effort goes.`, say: "“Quick question before we start: how'd you hear about me?”", mins: 5 },
    }),
  },
  MEETINGS: {
    ghost: (t) => ({
      title: "A number was all they got.",
      line: `When someone asks “how much?” and you answer with only a price, you've given them one thing to judge you on. It's easy to walk away from a number. It's harder to walk away from someone who asked about your situation.`,
      step: { title: "Ask one question before the price.", how: `Next time someone asks what it costs, ask this first. Then give the price with two times to choose from.`, say: `${t.ask} Then: “For that it's $___. I have Thursday or Saturday. Which works?”`, mins: 5 },
    }),
    slow: (t) => ({
      title: "They asked while they were ready. You answered after.",
      line: `You're on a job when the message comes in. By the time you reply, they've asked two other people. It isn't that you're bad at follow-up. You have no reply ready.`,
      step: { title: "Save one reply you can send in ten seconds.", how: `Write this once and save it as a text shortcut on your phone. Send it the moment a new ${t.one} asks, even from a job site. It buys you the afternoon.`, say: `“Got your message, thank you! I'm on a job until about 4. Quick question so I can give you a real answer: ${t.ask.replace(/[“”]/g, "")}”`, mins: 10 },
    }),
    think: () => ({
      title: "“Let me think about it” usually means “I'm not sure yet.”",
      line: `They aren't saying no. Something is unanswered and they don't want to say what. If you leave it there, it stays there.`,
      step: { title: "Ask what they're weighing. Then set the next touch.", how: `When you hear it, don't push and don't disappear. Ask one question, then agree on when you'll check back, so following up is expected instead of awkward.`, say: `“Of course. What part are you weighing: the price, the timing, or whether it's the right fit? … I'll check in Thursday so you're not chasing me.”`, mins: 5 },
    }),
    noshow: () => ({
      title: "Nothing is holding the spot.",
      line: `A booking that cost them nothing is easy to drop. A small deposit and a reminder the day before change that more than any policy.`,
      step: { title: "Hold the spot with a deposit and one reminder.", how: `On your next booking, ask for a small part up front to hold the time. Then text the day before. Both, every time.`, say: `“To hold your spot it's $___ now, the rest when we're done.” The day before: “See you tomorrow at ___! Reply YES so I know we're still good.”`, mins: 10 },
    }),
  },
  MONEY: {
    low: (t) => ({
      title: "Your price is a guess you made a long time ago.",
      line: `You picked a number when you started and never did the math on it. After ${t.costs}, what's left per hour is usually much less than it feels like.`,
      step: { title: "Find your real hourly number on one job.", how: `Take your most common job. Write the price. Subtract ${t.costs}. Divide what's left by the hours it really took, driving included. That one number tells you what to change.`, say: "Price − what it cost you = what you kept. ÷ hours = what you really made an hour.", mins: 15 },
    }),
    discount: () => ({
      title: "You're negotiating against yourself.",
      line: `They push a little, or you just imagine they will, and the price drops before they've said no. Most of the time they would have paid it.`,
      step: { title: "Say the price. Then stop talking.", how: `Next quote, say the number in one short sentence and wait. If they push, don't lower the price. Take something off the job instead.`, say: `“It's $___.” (Wait.) If they push: “I can do it for less if we skip ___. Want the full job or the smaller one?”`, mins: 5 },
    }),
    extras: (t) => ({
      title: "The job grows. The price doesn't.",
      line: `You add “one more thing” to be nice, and it eats the money you were going to keep. It usually happens because nothing says what's included.`,
      step: { title: "Add one line to every quote.", how: `On your next quote, say what the price covers and what it doesn't. Then when they ask for more, you have something to point to, and a price for it.`, say: `“This covers ___. It doesn't cover ___. If you'd like that too, it's ${t.extra} for $___.”`, mins: 10 },
    }),
    chase: (t) => ({
      title: "You're a bank and you didn't mean to be.",
      line: `You do the work, pay for ${t.costs}, and then wait. The waiting is the problem, and it's set by when you ask, not by who your customers are.`,
      step: { title: "Move the ask to before the work.", how: `On your next job, ask for part up front and the rest the day you finish. Say it when you book, not when you're done.`, say: `“It's $___ to start and the rest the day we finish. I'll send the link now so your spot is held.”`, mins: 5 },
    }),
  },
  WORK: {
    what: (t) => ({
      title: "You can do a lot of things, so nobody knows what to ask you for.",
      line: `“I do a bit of everything” is hard to buy and hard for a friend to pass along. One clear thing is easy to say yes to.`,
      step: { title: "Name the one thing.", how: `Think of the last time someone asked you for help and it went well. That's your one thing for now. Finish the sentence and say it out loud to one person today.`, say: `“I help ${t.people?.[0] ?? t.who} get ${t.things?.[0] ?? "it done right"}.”`, mins: 10 },
    }),
    price: (t) => ({
      title: "“Whatever you think” isn't a price.",
      line: `When you leave the price to them, they feel awkward and you get less. A first price doesn't have to be right. It has to be a number.`,
      step: { title: "Pick a first price you can say out loud.", how: `Add up what it costs you (${t.costs}) and the hours it takes. Pick a number that covers both and leaves something for you. Say it to the mirror until it sounds normal.`, say: "“For that, it's $___.”", mins: 15 },
    }),
    ask: (t) => ({
      title: "Nobody's paid you because nobody's been asked to.",
      line: `People have asked you for help. You've helped. The step that's missing is the sentence with a price in it, and it feels bigger than it is.`,
      step: { title: "Ask one person who already asked you.", how: `Think of someone who asked for your help before. Send them this. One person, today. A no costs you nothing and a yes makes it real.`, say: `“Hey! I'm starting to do this for real. For ${t.things?.[0] ?? "what I did for you"}, I'm charging $___. Want me to put you down?”`, mins: 10 },
    }),
    time: (t) => ({
      title: "It comes last, so it never comes.",
      line: `It isn't that you have no time. This has no slot of its own, so everything else takes it. It needs one small, fixed appointment.`,
      step: { title: "Give it one hour with a name on it.", how: `Pick one hour this week. Put it on your calendar with the name of one person you'll do the work for. Tell them the time. Now someone's expecting you.`, say: `“I've got Saturday at 10 open. Want me to come do ${t.things?.[0] ?? "it"} then?”`, mins: 5 },
    }),
  },
};

// The second place customers can come from: the move that opens a source they
// aren't using. Chosen from what they lean on now.
function channelStep(source: SourceKey, t: Trade): PlanStep {
  if (source === "know")
    return {
      title: "Open a second door: one room, in person.",
      how: `Everything you get comes from people who already know you. That's the best kind, and it runs out. Your next ${t.who} are already in a room somewhere. Think: ${t.room}. Go once this month. Don't sell. Ask what people are dealing with.`,
      say: `“What do you do when you need ${t.things?.[0] ?? "this done"}?” Then listen.`,
      mins: 60,
    };
  if (source === "person")
    return {
      title: "Open a second door: the people you already served.",
      how: `You're good at meeting new people. The door you're not using is the people who already paid you. They're the quickest yes there is. Send this to five of them.`,
      say: t.back,
      mins: 15,
    };
  if (source === "online")
    return {
      title: "Open a second door: someone who sends you work.",
      how: `Online brings strangers, and strangers take a lot of convincing. Someone sees your ${t.one} right before you do. When they send one, that person already trusts you. Think: ${t.feeder}. Take one for coffee.`,
      say: `“Who's a good customer for you? I'd like to send people your way, and I'd love to be who you call for ${t.label.toLowerCase()}.”`,
      mins: 30,
    };
  return {
    title: "Find out which door is yours.",
    how: `You said you're not sure where your ${t.who} come from. Find out before you spend effort anywhere. Look at your last ten. Next to each, write: knew me, met me in person, or found me online.`,
    say: "Whichever has the most marks is the door that's working. The emptiest one is your gap.",
    mins: 15,
  };
}

// Move two: strengthen what's already there. Written to be different from
// every stall move above, so the three never repeat each other.
const SECOND: Record<Part, (t: Trade) => PlanStep> = {
  AWARENESS: (t) => ({
    title: "Make one piece of proof.",
    how: `On your next job, take one photo of ${t.proof}. Under it, write one line: what they wanted, in their words. Save it in an album called Proof. One a week is plenty. It's what you'll show the next person who asks.`,
    mins: 5,
  }),
  MEETINGS: (t) => ({
    title: "Go back to the last three who went quiet.",
    how: `Quiet usually means busy, not no. Scroll back to the last three ${t.who} who asked and drifted. Send each one this, with two real times.`,
    say: "“Still want help with ___? I have ___ or ___ open this week.”",
    mins: 10,
  }),
  MONEY: (t) => ({
    title: "Ask one good customer to go regular.",
    how: `Money you can count on is worth more than a busy week. Pick your easiest, happiest ${t.one}. Offer them ${t.slow}, so you both stop starting from zero each time.`,
    say: "“Want me to just put you on the schedule? Same time, and you never have to think about it.”",
    mins: 5,
  }),
  WORK: (t) => ({
    title: "Get one piece of proof.",
    how: `The next time you do this for someone, even for free, take one photo of ${t.proof} and ask them for one sentence about it. That's what you show the first person you ask to pay.`,
    say: "“Would you mind telling me in a sentence what this was like for you? I'm starting to do it for real.”",
    mins: 5,
  }),
};

const GAP_LINE: Record<SourceKey, (t: Trade) => { title: string; line: string }> = {
  know: (t) => ({ title: "You're running on one door out of three.", line: `Your ${t.who} come from people who already know you. That's the strongest door there is. But it's one. When it slows down, everything slows down, and you can't turn it up on purpose.` }),
  person: (t) => ({ title: "You're running on one door out of three.", line: `Your ${t.who} come from you being out there in person. It works, and it only works while you're standing there. The day you're busy or tired, it stops.` }),
  online: (t) => ({ title: "You're running on one door out of three.", line: `Your ${t.who} come from the internet. That reaches the most people and earns the least trust. Meanwhile the people who already paid you, and the ones who could send you work, aren't hearing from you.` }),
  unsure: (t) => ({ title: "You can't see your doors yet.", line: `You're not sure where your ${t.who} come from. That's more common than you'd think, and it's the first gap to close: you can't do more of what works until you know what it is.` }),
};

const QUESTION: Record<Part, (t: Trade) => string> = {
  AWARENESS: (t) => `Think of your best ${t.one} this year. How did they first hear about you?`,
  MEETINGS: (t) => `Think of the last ${t.one} who went quiet. What was the last thing you said to them?`,
  MONEY: () => `What's the price you'd charge if you weren't worried they'd say no?`,
  WORK: () => `Who's the last person who asked you for help with this, and what did they ask for?`,
};

export function buildActionPlan(dig: Dig): ActionPlan | null {
  const part = partOf(dig.door, dig.note);
  if (!part) return null;
  const trade = SITE.trades.find((t) => t.key === dig.trade) ?? SITE.trades[SITE.trades.length - 1];
  const stuckFor = STUCK[part][dig.stall];
  if (!stuckFor) return null;
  const stuck = stuckFor(trade);
  const tried = TRIED.find((o) => o.key === dig.tried);
  const stall = STALLS[part].find((o) => o.key === dig.stall);
  const note = dig.door === "running" ? findNote(dig.note) : undefined;
  const first = dig.door === "starting" ? findFirstNote(dig.note) : undefined;

  // Three moves: their stall, one that strengthens what they already have, a second door.
  const steps: PlanStep[] = [stuck.step, SECOND[part](trade), channelStep(dig.source, trade)];

  const missing = dig.source === "unsure" ? [] : (["know", "person", "online"] as SourceKey[]).filter((k) => k !== dig.source);
  return {
    part,
    partName: PART_NAME[part],
    trade,
    heard: [
      `You do ${trade.label.toLowerCase()}.`,
      `You tapped: “${(note ?? first)?.text ?? ""}”`,
      dig.door === "starting" ? `So far, the people asking are ${SOURCES[dig.source].short}.` : `Most of your ${trade.who} come from ${SOURCES[dig.source].short}.`,
      `Where it gets stuck: “${stall?.label ?? ""}”`,
      tried && tried.key !== "none" ? `You've already tried ${tried.short}.` : "You haven't tried much yet. Good. Nothing to undo.",
    ],
    stuck: { title: stuck.title, line: stuck.line },
    gap: { ...GAP_LINE[dig.source](trade), have: dig.source === "unsure" ? null : dig.source, missing },
    triedNote: tried?.why ?? "",
    lesson: { title: SITE.taste.lesson[part].title, says: SITE.taste.lesson[part].says(trade) },
    steps: steps.slice(0, 3),
    when: "Pick the day now. Finish this sentence and say it to someone: “On ___ at ___, I'll ___.” People who decide when and where are far more likely to do it.",
    question: QUESTION[part](trade),
  };
}

// --- What the owner reads in Mission Control ---------------------------------

// The template, block by block: what's on the plan, in order, and where each
// block's words come from.
// What a visitor can add on their plan page: the day they'll do move one, and
// their answer to the one question. The answer is the second place a visitor's
// own words are kept (the first is the blank scrap), so it is short, only
// reachable with their plan's key, and always re-read through readFollow.
export const WHEN_DAYS = [
  { key: "mon", label: "Mon", long: "Monday" },
  { key: "tue", label: "Tue", long: "Tuesday" },
  { key: "wed", label: "Wed", long: "Wednesday" },
  { key: "thu", label: "Thu", long: "Thursday" },
  { key: "fri", label: "Fri", long: "Friday" },
  { key: "sat", label: "Sat", long: "Saturday" },
  { key: "sun", label: "Sun", long: "Sunday" },
] as const;
export const REPLY_LEN = 300;
export const dayLong = (key: string | null) => WHEN_DAYS.find((d) => d.key === key)?.long ?? "";
export const cleanReply = (v: unknown) =>
  (typeof v === "string" ? v : "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, REPLY_LEN);

export function readFollow(raw: unknown): { when: string | null; reply: string | null } {
  const a = (raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const w = (a.when && typeof a.when === "object" ? a.when : {}) as Record<string, unknown>;
  const r = (a.reply && typeof a.reply === "object" ? a.reply : {}) as Record<string, unknown>;
  return {
    when: WHEN_DAYS.some((d) => d.key === w.day) ? (w.day as string) : null,
    reply: cleanReply(r.t) || null,
  };
}

export const TEMPLATE: { block: string; what: string; from: string; why: string }[] = [
  { block: "1. What we heard", what: "Five lines said back to them: their work, the note they tapped, where customers come from, where it gets stuck, what they tried.", from: "Their taps, rebuilt from keys.", why: "Feeling understood comes before trusting advice. It also proves the plan is theirs, not a template." },
  { block: "2. Where it's really stuck", what: "A headline and three sentences, one level under “that's a money problem”.", from: "STUCK, by problem × where it stalls, filled from their kind of work.", why: "A label is free everywhere. A cause they recognize is not." },
  { block: "3. Three small moves", what: "Each with how to do it, the exact words to say, and about how long it takes.", from: "Move 1: their stall (STUCK). Move 2: strengthen what they already have (SECOND, by problem). Move 3: a second door (by question 1).", why: "Small and specific gets done. The exact words remove the hardest part: starting." },
  { block: "4. When will you do it?", what: "“On ___ at ___, I'll ___.” Then seven day buttons: the one they tap is saved and shown on their lead.", from: "Fixed line.", why: "Deciding when and where makes follow-through much more likely (Gollwitzer & Sheeran, 2006)." },
  { block: "5. Your three doors", what: "The three places customers come from, the one they lean on marked, the two they don't.", from: "Question 1.", why: "This is the gap most owners can't see: they run on one door and call it marketing." },
  { block: "6. The one-minute lesson", what: "One idea, one example from their work.", from: "SITE.taste.lesson (the same lesson as step one of the course).", why: "The free taste is step one of the real thing, not a teaser." },
  { block: "7. What you already tried", what: "Why it usually doesn't stick. Left out when they tried nothing.", from: "TRIED, by question 3.", why: "Shows we listened, and stops us handing back what already failed." },
  { block: "8. One question back", what: "One pointed question about their situation. They answer right on the page, and the owner is told.", from: "QUESTION, by problem.", why: "A reply starts a conversation. That's the honest reason to get on a call." },
  { block: "9. How Messy Launch works", what: "The four things, where they are, and the two ways to keep going.", from: "SITE.frame and owner settings (price only if set).", why: "The framework makes sense once they've seen it applied to them. Not before." },
];

// Every answer set, for the preview picker.
export const PREVIEW = { sources: SOURCE_KEYS, tried: TRIED.map((t) => t.key) };
