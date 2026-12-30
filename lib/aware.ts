// The awareness builder. Awareness isn't "post more": it's the right people
// thinking of you when they need you. So it starts from what customers already
// ask, turns each question into a few ideas, marks the strongest, and then
// gives a few ways to put one idea out: a post, in person, a text to people you
// already have, something at the counter. Plain code, no AI: it works with no
// key set, and it never promises reach.
//
// It lives in the plan's JSON (`plan.aware`), so it needs no table of its own.

import type { Trade } from "./site";

export type Aware = {
  asks: string[]; // what customers ask, in the member's words. First = heard most.
  picks: string[]; // idea ids they chose to do
  out: Record<string, { on: string; note: string }>; // idea id → the day it went out, and where
};

export const ASK_MAX = 10; // ten questions × five angles = fifty ideas
export const ASK_LEN = 120;
export const NOTE_LEN = 160;
export const EMPTY_AWARE: Aware = { asks: [], picks: [], out: {} };

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

// A short, stable id for a question, so removing one doesn't shift the others.
export function askId(q: string) {
  let h = 5381;
  for (let i = 0; i < q.length; i++) h = ((h << 5) + h + q.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

const FRAME_KEYS = ["answer", "show", "story", "mistake", "ask"] as const;
export type FrameKey = (typeof FRAME_KEYS)[number];

// Five angles on one question. `weight` is how much it tends to carry: a
// straight answer and real proof first, a poll last.
export const FRAMES: Record<FrameKey, { name: string; weight: number; why: string; idea: (q: string, t: Trade) => string }> = {
  answer: {
    name: "Answer it",
    weight: 5,
    why: "People already ask this, so they're already looking for it. A straight answer is the easiest thing to make.",
    idea: (q) => `“${q}” The straight answer, in under a minute.`,
  },
  show: {
    name: "Show it",
    weight: 4,
    why: "Showing beats telling. One real example answers the question and proves you can do it.",
    idea: (q, t) => `Show ${t.proof} that answers “${q}”`,
  },
  story: {
    name: "A real one",
    weight: 4,
    why: "A real person is easier to trust than a claim. No names needed.",
    idea: (q, t) => `The last ${t.one} who asked “${q}”, and what you did about it.`,
  },
  mistake: {
    name: "The mistake",
    weight: 3,
    why: "It saves them from something. That's worth passing along.",
    idea: (q) => `The mistake people make right before they ask “${q}”`,
  },
  ask: {
    name: "Ask them",
    weight: 2,
    why: "A question gets replies, and replies tell you what to make next.",
    idea: (q) => `Ask your people: what do you wish someone had told you about “${q.replace(/\?+$/, "")}”?`,
  },
};

export type Idea = { id: string; ask: string; frame: FrameKey; text: string; score: number; rank: "top" | "strong" | "more"; why: string };

// Every idea, best first. The top ten are "top" (each with its why), the
// stronger half of the rest "strong".
export function ideasFor(a: Aware, t: Trade): Idea[] {
  const all = a.asks.flatMap((q, i) =>
    FRAME_KEYS.map((f) => ({
      id: `${askId(q)}-${f}`,
      ask: q,
      frame: f,
      text: FRAMES[f].idea(q, t),
      // earlier questions are the ones they hear most
      score: FRAMES[f].weight * 2 + Math.max(0, ASK_MAX - i),
      why: FRAMES[f].why,
    })),
  );
  all.sort((x, y) => y.score - x.score);
  const half = Math.ceil(all.length / 2);
  return all.map((idea, i) => ({ ...idea, rank: i < 10 ? "top" : i < half ? "strong" : "more" }));
}

// A few ways to put one idea out. Social is one of four.
export function waysFor(idea: Idea, t: Trade): { name: string; how: string }[] {
  const q = idea.ask;
  return [
    { name: "A post or a short video", how: `Phone up, one take. Open with the question: “${q}” Then your answer. End with how to reach you.` },
    { name: "Say it in person", how: `Next time you're at ${t.room}, and it comes up, give the same answer out loud. Then ask who else is wondering.` },
    { name: "A text to people you already have", how: `Send it to five past ${t.who}: “People keep asking me: ${q} Here's what I tell them…” Then your usual check-in.` },
    { name: "Something they take with them", how: "One card or one line on the receipt, the bag or the invoice: the question and your answer in a sentence." },
  ];
}

// Questions to start from, when the box is empty.
export function askStarters(t: Trade): string[] {
  return [
    "How much does it cost?",
    "How long does it take?",
    t.things?.[0] ? `Can you do ${t.things[0]}?` : "Do you do this for people like me?",
    t.worries?.[0] ? `What about ${t.worries[0]}?` : "What if it goes wrong?",
    "How soon can you start?",
  ];
}

export function readAware(json: unknown): Aware {
  const j = (json && typeof json === "object" && !Array.isArray(json) ? json : {}) as Record<string, unknown>;
  const asks = [...new Set((Array.isArray(j.asks) ? j.asks : []).map((q) => text(q, ASK_LEN)).filter(Boolean))].slice(0, ASK_MAX);
  const valid = new Set(asks.flatMap((q) => FRAME_KEYS.map((f) => `${askId(q)}-${f}`)));
  const picks = [...new Set((Array.isArray(j.picks) ? j.picks : []).filter((k): k is string => typeof k === "string" && valid.has(k)))];
  const out: Aware["out"] = {};
  const o = (j.out && typeof j.out === "object" && !Array.isArray(j.out) ? j.out : {}) as Record<string, unknown>;
  for (const [k, v] of Object.entries(o)) {
    if (!valid.has(k) || !v || typeof v !== "object") continue;
    const r = v as Record<string, unknown>;
    const on = text(r.on, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(on)) out[k] = { on, note: text(r.note, NOTE_LEN) };
  }
  return { asks, picks, out };
}
