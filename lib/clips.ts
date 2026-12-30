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
} satisfies Record<string, Clip>;

export const clipSeconds = (c: Clip) => Math.round(c.beats.reduce((n, b) => n + (b.ms ?? BEAT_MS), 0) / 1000);
