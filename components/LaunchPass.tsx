"use client";

// The "you're already onboarded" layer of the public site.
// A visitor fills a Launch Pass (business name + niche); it's saved in
// localStorage and every personal piece of the page (map, checklist, CTAs)
// listens for it. Nothing is sent anywhere until they choose to start.

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { NICHES, getNiche, SPRINTS } from "@/lib/content";
import { Check } from "./Sketch";

export type Pass = { name: string; niche: string; firstName: string };
const KEY = "ml_pass";
const STEPS_KEY = "ml_steps";
const EVT = "ml-pass";

function readPass(): Pass | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

let cachedRaw: string | null = null;
let cachedPass: Pass | null = null;
function snapshot() {
  const raw = typeof window === "undefined" ? null : localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedPass = readPass();
  }
  return cachedPass;
}
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function usePass() {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

export function savePass(p: Pass) {
  localStorage.setItem(KEY, JSON.stringify(p));
  window.dispatchEvent(new Event(EVT));
}

// --- Day 0 steps ---------------------------------------------------------
export const DAY0 = [
  { id: "pass", label: "Grab your Launch Pass" },
  { id: "map", label: "See your 8-week map" },
  { id: "portal", label: "Peek inside your portal" },
  { id: "proof", label: "Find a business like yours" },
  { id: "start", label: "Book your kickoff" },
] as const;

function readSteps(): string[] {
  try {
    return JSON.parse(localStorage.getItem(STEPS_KEY) || "[]");
  } catch {
    return [];
  }
}
export function markStep(id: string) {
  const s = readSteps();
  if (s.includes(id)) return;
  localStorage.setItem(STEPS_KEY, JSON.stringify([...s, id]));
  window.dispatchEvent(new Event(EVT));
}
let cachedStepsRaw: string | null = null;
let cachedSteps: string[] = [];
function stepsSnapshot() {
  const raw = localStorage.getItem(STEPS_KEY);
  if (raw !== cachedStepsRaw) {
    cachedStepsRaw = raw;
    cachedSteps = readSteps();
  }
  return cachedSteps;
}
const EMPTY: string[] = [];
export function useSteps() {
  return useSyncExternalStore(subscribe, stepsSnapshot, () => EMPTY);
}

// Marks a Day-0 step done when this element scrolls into view.
export function StepMarker({ id }: { id: string }) {
  const [el, setEl] = useState<HTMLSpanElement | null>(null);
  useEffect(() => {
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          markStep(id);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [el, id]);
  return <span ref={setEl} aria-hidden className="block h-px w-px" />;
}

// --- The pass card ---------------------------------------------------------
export function LaunchPassCard({ defaultNiche }: { defaultNiche?: string }) {
  const pass = usePass();
  const [name, setName] = useState("");
  const [first, setFirst] = useState("");
  const [niche, setNiche] = useState(defaultNiche ?? "");
  const [editing, setEditing] = useState(false);

  const show = pass && !editing;
  const n = getNiche(show ? pass.niche : niche);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !niche) return;
    savePass({ name: name.trim(), firstName: first.trim(), niche });
    markStep("pass");
    setEditing(false);
  }

  return (
    <div className="sketch tape relative overflow-hidden !rounded-[22px] p-0 [--sk:var(--blue)]">
      {/* ticket header */}
      <div className="flex items-center justify-between border-b-2 border-dashed border-ink/60 bg-accent/90 px-5 py-3 text-accent-ink">
        <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.3em]">Launch Pass · Boarding</p>
        <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.3em]">ML-2026</p>
      </div>

      {show ? (
        <div className="p-6">
          <p className="hand text-2xl text-sub">Welcome aboard{pass.firstName ? `, ${pass.firstName}` : ""}!</p>
          <p className="mt-1 font-display text-3xl font-extrabold leading-tight">{pass.name}</p>
          <div className="mt-5 grid grid-cols-3 gap-3 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-faint">
            <div>
              <p>From</p>
              <p className="mt-1 font-display text-base normal-case tracking-normal text-ink">The mess</p>
            </div>
            <div>
              <p>To</p>
              <p className="mt-1 font-display text-base normal-case tracking-normal text-ink">Launched 🚀</p>
            </div>
            <div>
              <p>Lane</p>
              <p className="mt-1 font-display text-base normal-case tracking-normal text-ink">
                {n?.emoji} {n?.short}
              </p>
            </div>
          </div>
          <div className="mt-5 rounded-xl border border-line bg-card2/60 p-3 text-sm text-sub">
            <span className="font-semibold text-ink">Gate: Week 1 — {SPRINTS[0].title}.</span> {SPRINTS[0].promise}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href={`/start?niche=${pass.niche}`} className="btn btn-primary" onClick={() => markStep("start")}>
              Book my kickoff 🚀
            </Link>
            <Link href={`/niches/${pass.niche}`} className="btn btn-ghost">
              My lane →
            </Link>
            <button
              type="button"
              onClick={() => {
                setName(pass.name);
                setFirst(pass.firstName);
                setNiche(pass.niche);
                setEditing(true);
              }}
              className="hand ml-auto text-lg text-faint underline decoration-dotted hover:text-ink"
            >
              edit
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-4 p-6">
          <p className="hand text-2xl leading-tight text-sub">Fill this out and you&apos;re officially in. (Takes 10 seconds!)</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-faint">
              Your first name
              <input className="input mt-1" value={first} onChange={(e) => setFirst(e.target.value)} placeholder="Jaleel" />
            </label>
            <label className="block text-xs font-semibold uppercase tracking-wider text-faint">
              Business name *
              <input
                className="input mt-1"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Better Man Coatings"
                required
              />
            </label>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-faint">Your lane *</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {NICHES.map((x) => (
                <button
                  type="button"
                  key={x.slug}
                  onClick={() => setNiche(x.slug)}
                  className={`rounded-full border-2 px-3 py-1.5 text-sm font-semibold transition ${
                    niche === x.slug ? "border-ink bg-accent text-accent-ink" : "border-line bg-card hover:border-ink/60"
                  }`}
                >
                  {x.emoji} {x.short}
                </button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary w-full justify-center" disabled={!name.trim() || !niche}>
            Print my pass ✏️
          </button>
          <p className="text-center text-xs text-faint">Saved on this device only. Nothing gets sent until you say so.</p>
        </form>
      )}
    </div>
  );
}

// --- Floating Day-0 checklist ---------------------------------------------
export function Day0Checklist() {
  const steps = useSteps();
  const pass = usePass();
  const [open, setOpen] = useState(true);
  const done = DAY0.filter((s) => steps.includes(s.id)).length;
  const pct = Math.round((done / DAY0.length) * 100);

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[min(19rem,calc(100vw-2rem))] print:hidden">
      <div className="sketch !rounded-2xl p-4 [--sk:var(--accent)]">
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-3 text-left">
          <span className="relative grid h-11 w-11 shrink-0 place-items-center">
            <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" strokeWidth="4" />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="4"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${pct} 100`}
                style={{ transition: "stroke-dasharray .6s ease" }}
              />
            </svg>
            <span className="font-mono text-[0.65rem] font-bold">{pct}%</span>
          </span>
          <span>
            <span className="hand block text-xl leading-none">Day 0 checklist</span>
            <span className="text-xs text-faint">
              {pass ? `${pass.name} is ${pct}% onboarded` : "You're already getting started!"}
            </span>
          </span>
          <span className="ml-auto text-faint">{open ? "–" : "+"}</span>
        </button>
        {open && (
          <ul className="mt-3 space-y-1.5 border-t border-dashed border-line pt-3">
            {DAY0.map((s) => {
              const ok = steps.includes(s.id);
              return (
                <li key={s.id} className="flex items-center gap-2 text-sm">
                  <span className="grid h-5 w-5 place-items-center rounded-md border-2 border-ink/70 bg-card">
                    {ok && <Check className="h-4 w-4" on />}
                  </span>
                  <span className={ok ? "text-faint line-through" : "text-ink"}>{s.label}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

// --- Personalised 8-week map ---------------------------------------------------
export function PersonalMap() {
  const pass = usePass();
  const niche = getNiche(pass?.niche ?? "") ?? NICHES[1];
  const cs = niche.cases[0];
  return (
    <div>
      <p className="hand text-2xl text-sub">
        {pass ? (
          <>
            Here&apos;s roughly what the next 8 weeks look like for <span className="text-accent">{pass.name}</span>:
          </>
        ) : (
          <>Here&apos;s an example 8 weeks ({niche.emoji} {niche.name}). Grab your pass to make it yours!</>
        )}
      </p>
      <ol className="relative mt-8 grid gap-6 md:grid-cols-4">
        {/* the hand-drawn route connecting the stops */}
        <svg className="pointer-events-none absolute left-0 right-0 top-6 hidden h-10 w-full md:block" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden>
          <path
            pathLength={1}
            className="sk-draw"
            style={{ "--d": "0.3s" } as React.CSSProperties}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2.5"
            strokeDasharray="0.012 0.012"
            d="M40 20 C 200 -10, 300 50, 500 20 S 800 -5, 960 20"
          />
        </svg>
        {SPRINTS.map((s, i) => (
          <li key={s.no} className="relative">
            <span
              className="relative z-10 mx-auto grid h-12 w-12 place-items-center rounded-full border-[2.5px] border-ink bg-card text-2xl shadow-[3px_3px_0_0_var(--accent)] md:mx-0"
              style={{ transform: `rotate(${i % 2 ? 4 : -4}deg)` }}
            >
              {s.doodle}
            </span>
            <p className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.25em] text-faint">{s.weeks}</p>
            <p className="font-display text-xl font-extrabold">{s.title}</p>
            <ul className="mt-2 space-y-1.5 text-sm text-sub">
              {cs.plan[s.no].map((b) => (
                <li key={b} className="flex gap-2">
                  <span className="text-accent">✎</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Swaps a generic CTA label for a personal one once there's a pass.
export function PassCta({ className = "btn btn-primary" }: { className?: string }) {
  const pass = usePass();
  return (
    <Link href={pass ? `/start?niche=${pass.niche}` : "/start"} className={className} onClick={() => markStep("start")}>
      {pass ? `Start ${pass.name}'s Messy Launch 🚀` : "Start your Messy Launch 🚀"}
    </Link>
  );
}
