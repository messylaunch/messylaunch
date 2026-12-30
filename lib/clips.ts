// Clips: a few seconds of drawing and one sentence at a time.
//
// A clip is data: a list of beats, each one a drawing (components/clips/art)
// and a line. One player (components/clips/Clip.tsx) plays all of them, so a
// new clip is a few lines here and never a video file. When the owner records
// a real video for a spot, it replaces the clip there (Settings → Videos).

export type Art = "pile" | "tap" | "page" | "raise" | "send" | "weeks" | "roads" | "rocket";
export type Beat = { art: Art; say: string; ms?: number };
export type Clip = { key: string; title: string; beats: Beat[] };

export const BEAT_MS = 4800;

export const CLIPS = {
  // the home page, under the stage: the whole thing in about 35 seconds
  how: {
    key: "how",
    title: "How it goes",
    beats: [
      { art: "pile", say: "It starts as a mess. Everybody's does." },
      { art: "tap", say: "You tap the loudest part. You get one move for this week." },
      { art: "page", say: "Then your business goes on one page. Four parts, in your words." },
      { art: "raise", say: "Each part has a tiny lesson. Like: $20 more on a $100 job doubles what you keep.", ms: 6200 },
      { art: "send", say: "Then one move a week. Small enough to do from your phone." },
      { art: "weeks", say: "Six weeks: the work, money, meetings, awareness. Then a two-week launch." },
      { art: "roads", say: "Same business, four months on. One version still a mess. One isn't.", ms: 5600 },
    ],
  },
  // the start of each part inside the plan: about fifteen seconds each
  WORK: {
    key: "WORK",
    title: "The work",
    beats: [
      { art: "pile", say: "You do a lot of things. A stranger can only buy one." },
      { art: "page", say: "Four taps: who it's for, what they worry about, the one thing, your line." },
      { art: "send", say: "Then one play this week. You pick it." },
    ],
  },
  MONEY: {
    key: "MONEY",
    title: "Money",
    beats: [
      { art: "raise", say: "A $100 job that costs $80 leaves $20. Charge $120 and you keep double.", ms: 6200 },
      { art: "page", say: "Four taps: what a job costs, what you charge, how it feels, when you're paid." },
      { art: "send", say: "Then one play this week, on the number." },
    ],
  },
  MEETINGS: {
    key: "MEETINGS",
    title: "Meetings",
    beats: [
      { art: "tap", say: "People ask. Then nothing. Usually they're busy, not saying no." },
      { art: "page", say: "Four taps: how they book, your answer to “how much?”, what happens after." },
      { art: "send", say: "Then one play this week: one message, to someone who already asked." },
    ],
  },
  AWARENESS: {
    key: "AWARENESS",
    title: "Awareness",
    beats: [
      { art: "send", say: "The quickest attention is people who already know you." },
      { art: "page", say: "Four taps: who you can text, who sends you work, the question you always get." },
      { art: "rocket", say: "Then one play this week. After that: a two-week push you can count." },
    ],
  },
} satisfies Record<string, Clip>;

export const clipSeconds = (c: Clip) => Math.round(c.beats.reduce((n, b) => n + (b.ms ?? BEAT_MS), 0) / 1000);
