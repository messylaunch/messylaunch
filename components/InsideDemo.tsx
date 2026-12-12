"use client";

// A public, clickable demo of the client portal (no login, no database).
// One example client with a course and two projects. Every task picks a few
// course videos to "watch first". Tick a video anywhere and it ticks in the
// course, in every project, and in every task, because there's one list of
// what you've watched. That's exactly how the real portal works.
// Progress is saved in this browser so it survives a refresh.

import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { Check } from "./Sketch";

type Video = { id: string; title: string; mins: number };
const COURSE: { module: string; videos: Video[] }[] = [
  {
    module: "Week 1–2 · Get Clear",
    videos: [
      { id: "welcome", title: "Welcome to the mess", mins: 4 },
      { id: "one-person", title: "Who is your ONE person?", mins: 7 },
      { id: "offer", title: "What is your offer, really?", mins: 6 },
    ],
  },
  {
    module: "Week 3–4 · Get Found",
    videos: [
      { id: "gbp", title: "Google Business Profile deep dive", mins: 9 },
      { id: "photos", title: "Shooting job photos that sell", mins: 5 },
      { id: "page", title: "Build your funnel page", mins: 11 },
    ],
  },
  {
    module: "Week 5–6 · Get Talking",
    videos: [
      { id: "first-client", title: "The first-client goldmine", mins: 8 },
      { id: "organic", title: "The organic engine", mins: 10 },
    ],
  },
  {
    module: "Week 7–8 · Get the Controls",
    videos: [
      { id: "follow-up", title: "Follow-up that doesn't feel gross", mins: 6 },
      { id: "rhythm", title: "Your weekly rhythm", mins: 5 },
    ],
  },
];
const ALL = COURSE.flatMap((m) => m.videos);
const byId = Object.fromEntries(ALL.map((v) => [v.id, v]));

type Task = { id: string; title: string; due: string; watch: string[] };
const PROJECTS: { id: string; title: string; emoji: string; tasks: Task[] }[] = [
  {
    id: "website",
    title: "Website Build",
    emoji: "🏠",
    tasks: [
      { id: "photos", title: "Send 5 before/after photos", due: "Fri", watch: ["photos"] },
      { id: "draft", title: "Review the draft like a customer", due: "Next Tue", watch: ["one-person", "page"] },
    ],
  },
  {
    id: "gbp",
    title: "Google Profile Glow-Up",
    emoji: "📍",
    tasks: [
      { id: "post3", title: "Post 3 jobs to your Google profile", due: "Fri", watch: ["gbp", "photos"] },
      { id: "reviews", title: "Ask your last 5 customers for a review", due: "Next Mon", watch: ["first-client", "follow-up"] },
    ],
  },
];

// ---- one shared "watched" list, saved in this browser ----
const KEY = "ml_inside_watched";
const EVT = "ml-inside";
function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '["welcome"]');
  } catch {
    return ["welcome"];
  }
}
let cache: string[] | null = null;
let cacheRaw: string | null = null;
function snapshot() {
  const raw = typeof window === "undefined" ? null : localStorage.getItem(KEY);
  if (cache && raw === cacheRaw) return cache;
  cacheRaw = raw;
  cache = read();
  return cache;
}
const SERVER: string[] = ["welcome"];
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}
function setWatched(ids: string[]) {
  localStorage.setItem(KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(EVT));
}

function VideoRow({ v, on, onToggle, flash }: { v: Video; on: boolean; onToggle: () => void; flash: boolean }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left text-sm transition ${
        on ? "border-ok/50 bg-ok/10" : "border-line bg-card hover:border-ink/50"
      } ${flash ? "animate-pop" : ""}`}
    >
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 border-ink/70 bg-card">
        {on ? <Check className="h-4 w-4" on /> : <span className="text-[0.6rem]">▶</span>}
      </span>
      <span className={on ? "text-faint line-through" : "text-ink"}>{v.title}</span>
      <span className="ml-auto font-mono text-[0.6rem] text-faint">{v.mins}m</span>
    </button>
  );
}

export function InsideDemo() {
  const watched = useSyncExternalStore(subscribe, snapshot, () => SERVER);
  const [tab, setTab] = useState<string>("website");
  const [last, setLast] = useState<string | null>(null);
  const toggle = (id: string) => {
    setLast(id);
    setWatched(watched.includes(id) ? watched.filter((x) => x !== id) : [...watched, id]);
  };
  const pct = Math.round((watched.length / ALL.length) * 100);
  const project = PROJECTS.find((p) => p.id === tab)!;

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      {/* ---------- course ---------- */}
      <section className="sketch p-6 [--sk:var(--blue)]">
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.25em] text-faint">Your course</p>
        <h2 className="mt-1 font-display text-2xl font-extrabold">The Messy Launch Framework</h2>
        <div className="mt-4">
          <div className="flex justify-between text-sm">
            <span className="font-semibold">
              {watched.length}/{ALL.length} watched
            </span>
            <span className="font-mono text-faint">{pct}%</span>
          </div>
          <div className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-ink/60 bg-card">
            <div className="h-full bg-ok transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="mt-5 space-y-5">
          {COURSE.map((m) => (
            <div key={m.module}>
              <p className="hand text-xl text-sub">{m.module}</p>
              <div className="mt-2 space-y-2">
                {m.videos.map((v) => (
                  <VideoRow key={v.id} v={v} on={watched.includes(v.id)} onToggle={() => toggle(v.id)} flash={last === v.id} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- projects ---------- */}
      <section>
        <div className="flex flex-wrap gap-2">
          {PROJECTS.map((p) => {
            const vids = [...new Set(p.tasks.flatMap((t) => t.watch))];
            const d = vids.filter((id) => watched.includes(id)).length;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setTab(p.id)}
                className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${
                  tab === p.id ? "border-ink bg-accent text-accent-ink" : "border-line bg-card hover:border-ink/60"
                }`}
              >
                {p.emoji} {p.title}{" "}
                <span className="font-mono text-xs opacity-80">
                  {d}/{vids.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 space-y-5">
          {project.tasks.map((t, i) => {
            const d = t.watch.filter((id) => watched.includes(id)).length;
            return (
              <div key={t.id} className={`sketch p-5 ${i % 2 ? "tilt-r" : "tilt-l"} [--sk:var(--accent)]`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-pop/40 bg-pop/15 px-2 py-0.5 text-xs font-semibold text-pop">
                    Your to-do
                  </span>
                  <span className="ml-auto text-xs text-faint">due {t.due}</span>
                </div>
                <p className="mt-2 font-display text-lg font-extrabold">{t.title}</p>
                <p className="hand mt-3 text-xl text-accent">
                  watch these first · {d}/{t.watch.length}
                </p>
                <div className="mt-2 space-y-2">
                  {t.watch.map((id) => (
                    <VideoRow
                      key={id}
                      v={byId[id]}
                      on={watched.includes(id)}
                      onToggle={() => toggle(id)}
                      flash={last === id}
                    />
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <input
                    disabled
                    placeholder={d === t.watch.length ? "Turn it in: a note or a link" : "Watch the videos first 👀"}
                    className="input flex-1 !py-1.5 text-sm"
                  />
                  <button type="button" disabled className="btn btn-primary !px-3 !py-1.5 text-sm opacity-60">
                    Submit
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setWatched(["welcome"])} className="text-sm text-faint underline hover:text-ink">
            Reset the demo
          </button>
          <Link href="/start" className="btn btn-primary ml-auto">
            I want my own portal 🚀
          </Link>
        </div>
      </section>
    </div>
  );
}
