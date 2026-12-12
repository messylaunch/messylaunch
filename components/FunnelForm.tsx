"use client";

// Lead form used by the niche funnel pages (/go/[niche] and /go/[niche]/checklist).
// Posts to /api/leads with a `source` tag so Mission Control knows which funnel it came from.

import { useState } from "react";
import Link from "next/link";
import { Check } from "./Sketch";
import { markStep, savePass } from "./LaunchPass";

const STAGES = [
  { value: "IDEA", label: "💡 Still an idea" },
  { value: "LAUNCHED_QUIET", label: "📉 Launched, but quiet" },
  { value: "HAS_CLIENTS", label: "💰 Have clients, need systems" },
];

export function FunnelForm({
  mode,
  niche,
  nicheName,
  checklist = [],
}: {
  mode: "apply" | "checklist";
  niche: string;
  nicheName: string;
  checklist?: string[];
}) {
  const [f, setF] = useState({ name: "", email: "", phone: "", businessName: "", stage: "", goal: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [ticked, setTicked] = useState<number[]>([]);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const ok = f.name.trim() && /.+@.+\..+/.test(f.email) && f.businessName.trim() && f.stage;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ok) return;
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f,
          description: `${nicheName} · ${mode === "apply" ? "applied from funnel" : "downloaded the checklist"}`,
          source: `funnel:${niche}:${mode}`,
          messy: [],
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Something broke, try again?");
      savePass({ name: f.businessName.trim(), firstName: f.name.trim().split(" ")[0], niche });
      markStep("pass");
      if (mode === "apply") markStep("start");
      setDone(true);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something broke, try again?");
    } finally {
      setBusy(false);
    }
  }

  if (done && mode === "checklist") {
    return (
      <div className="sketch p-7 [--sk:var(--ok)]">
        <p className="hand text-3xl text-ok">yay, it&apos;s yours! 🎉</p>
        <p className="mt-1 text-sm text-sub">Check things off as you go (it saves on this device).</p>
        <ul className="mt-5 space-y-2">
          {checklist.map((c, i) => {
            const on = ticked.includes(i);
            return (
              <li key={c}>
                <button
                  type="button"
                  onClick={() => setTicked((t) => (on ? t.filter((x) => x !== i) : [...t, i]))}
                  className="flex w-full items-center gap-3 rounded-xl border-2 border-line bg-card px-3 py-2.5 text-left text-sm hover:border-ink/50"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 border-ink/70">
                    {on && <Check className="h-4 w-4" on />}
                  </span>
                  <span className={on ? "text-faint line-through" : ""}>{c}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 font-display text-lg font-extrabold">
          {ticked.length}/{checklist.length} done. Want help with the rest?
        </p>
        <Link href={`/go/${niche}`} className="btn btn-primary mt-3">
          Do it with me in 2 months 🚀
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="sketch p-8 text-center [--sk:var(--ok)]">
        <p className="text-5xl">🎉</p>
        <p className="mt-3 font-display text-3xl font-extrabold">You&apos;re on the list, {f.name.split(" ")[0]}!</p>
        <p className="mt-3 text-sub">
          Michael reads every application himself and gets back to you within a day with first thoughts on your game
          plan. Keep an eye on your inbox!
        </p>
        <Link href="/inside" className="btn btn-ghost mt-6">
          While you wait: peek inside your portal 👀
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="sketch space-y-4 p-7 [--sk:var(--blue)]">
      <p className="hand text-2xl text-sub">
        {mode === "apply" ? "Tell us a little. Takes 60 seconds!" : "Where should we send it?"}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Your name *" value={f.name} onChange={(e) => set({ name: e.target.value })} required />
        <input className="input" type="email" placeholder="Email *" value={f.email} onChange={(e) => set({ email: e.target.value })} required />
        <input className="input" placeholder="Business name *" value={f.businessName} onChange={(e) => set({ businessName: e.target.value })} required />
        {mode === "apply" && (
          <input className="input" type="tel" placeholder="Phone (optional)" value={f.phone} onChange={(e) => set({ phone: e.target.value })} />
        )}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-faint">Where are you right now? *</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {STAGES.map((s) => (
            <button
              type="button"
              key={s.value}
              onClick={() => set({ stage: s.value })}
              className={`rounded-full border-2 px-3 py-1.5 text-sm font-semibold transition ${
                f.stage === s.value ? "border-ink bg-accent text-accent-ink" : "border-line bg-card hover:border-ink/60"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      {mode === "apply" && (
        <textarea
          className="input"
          rows={3}
          placeholder="What would a win look like 90 days from now?"
          value={f.goal}
          onChange={(e) => set({ goal: e.target.value })}
        />
      )}
      {/* honeypot */}
      <input
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        aria-hidden
        value={f.website}
        onChange={(e) => set({ website: e.target.value })}
      />
      {err && <p className="text-sm text-err">{err}</p>}
      <button className="btn btn-primary w-full justify-center" disabled={!ok || busy}>
        {busy ? "Sending…" : mode === "apply" ? "Apply for my Messy Launch 🚀" : "Send me the checklist ✏️"}
      </button>
      <p className="text-center text-xs text-faint">No spam. One human reads it. Unsubscribe any time.</p>
    </form>
  );
}
