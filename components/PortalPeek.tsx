"use client";

// A tiny, clickable picture of the client portal for the home page:
// tick a video inside the task and watch it tick in the course too.

import { useState } from "react";
import Link from "next/link";
import { Check } from "./Sketch";

const VIDEOS = [
  { id: "offer", title: "What is your offer, really?", mins: 6 },
  { id: "gbp", title: "Google Business Profile deep dive", mins: 9 },
  { id: "photos", title: "Shooting job photos that sell", mins: 5 },
];
const COURSE_EXTRA = ["Welcome to the mess", "The problem ladder", "The organic engine", "Your launch plan"];

export function PortalPeek() {
  const [watched, setWatched] = useState<string[]>(["offer"]);
  const toggle = (id: string) => setWatched((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  const courseTotal = VIDEOS.length + COURSE_EXTRA.length; // COURSE_EXTRA[0] = "Welcome", already watched
  const courseDone = watched.length + 1;

  return (
    <div className="sketch overflow-hidden !p-0 [--sk:var(--blue)]">
      {/* fake browser chrome */}
      <div className="flex items-center gap-2 border-b-2 border-ink/70 bg-card2 px-4 py-2.5">
        <span className="h-3 w-3 rounded-full border-2 border-ink/70 bg-err/70" />
        <span className="h-3 w-3 rounded-full border-2 border-ink/70 bg-warn/70" />
        <span className="h-3 w-3 rounded-full border-2 border-ink/70 bg-ok/70" />
        <span className="ml-3 truncate rounded-md border border-line bg-card px-3 py-0.5 font-mono text-[0.65rem] text-faint">
          messylaunch · your portal · Better Man Coatings
        </span>
      </div>

      <div className="grid gap-0 sm:grid-cols-[1.15fr_0.85fr]">
        {/* project task */}
        <div className="border-b-2 border-dashed border-line p-5 sm:border-b-0 sm:border-r-2">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.25em] text-faint">Project · Week 2 to-do</p>
          <p className="mt-1 font-display text-lg font-extrabold">Post 3 jobs to your Google profile</p>
          <p className="mt-1 text-xs text-sub">Due Friday · Michael reviews it when you submit</p>
          <p className="hand mt-4 text-xl text-accent">watch these first:</p>
          <ul className="mt-2 space-y-2">
            {VIDEOS.map((v) => {
              const ok = watched.includes(v.id);
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => toggle(v.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left text-sm transition ${
                      ok ? "border-ok/50 bg-ok/10" : "border-line bg-card hover:border-ink/50"
                    }`}
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 border-ink/70 bg-card">
                      {ok ? <Check className="h-4 w-4" on /> : <span className="text-[0.6rem]">▶</span>}
                    </span>
                    <span className={ok ? "text-faint line-through" : "text-ink"}>{v.title}</span>
                    <span className="ml-auto font-mono text-[0.6rem] text-faint">{v.mins}m</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-faint">Tap a video to mark it watched 👆</p>
        </div>

        {/* the course, filling up by itself */}
        <div className="p-5">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.25em] text-faint">Course · Messy Launch Framework</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink/70 bg-card2">
              <div
                className="h-full bg-ok transition-[width] duration-500"
                style={{ width: `${(courseDone / courseTotal) * 100}%` }}
              />
            </div>
            <span className="font-mono text-xs font-bold">
              {courseDone}/{courseTotal}
            </span>
          </div>
          <ul className="mt-3 space-y-1.5 text-xs">
            <li className="flex items-center gap-2 text-faint line-through">
              <Check className="h-3.5 w-3.5" on /> Welcome to the mess
            </li>
            {VIDEOS.map((v) => {
              const ok = watched.includes(v.id);
              return (
                <li key={v.id} className={`flex items-center gap-2 ${ok ? "text-faint line-through" : "text-sub"}`}>
                  {ok ? <Check className="h-3.5 w-3.5 animate-pop" on /> : <span className="inline-block h-3.5 w-3.5 rounded-sm border border-line" />}
                  {v.title}
                </li>
              );
            })}
            {COURSE_EXTRA.slice(1).map((t) => (
              <li key={t} className="flex items-center gap-2 text-sub">
                <span className="inline-block h-3.5 w-3.5 rounded-sm border border-line" /> {t}
              </li>
            ))}
          </ul>
          <p className="hand mt-4 text-lg leading-tight text-blue">↑ fills in on its own. no double work!</p>
          <Link href="/inside" className="mt-2 inline-block text-xs font-semibold text-accent underline">
            Open the full demo →
          </Link>
        </div>
      </div>
    </div>
  );
}
