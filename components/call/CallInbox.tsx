"use client";

// The owner's side of the instant call, at the top of every Mission Control
// page: the switch that turns calls on for a while, whoever is ringing right
// now (with what they're typing), and anyone missed in the last two days.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

type Req = {
  id: string;
  name: string;
  phone: string;
  status: "RINGING" | "JOINED" | "MISSED" | "LEFT";
  source: string;
  clientId: string | null;
  context: string | null;
  answer: string;
  typing: boolean;
  follow: string;
  age: number;
  at: string;
};
type State = { open: boolean; until: string | null; video: string; ring: number; requests: Req[] };

const OPEN_FOR = [
  { m: 30, label: "30 min" },
  { m: 60, label: "1 hour" },
  { m: 120, label: "2 hours" },
];

const tel = (p: string) => p.replace(/[^\d+]/g, "");
const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : "yesterday";
};

export function CallInbox() {
  const [state, setState] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const known = useRef<Set<string>>(new Set());
  const audio = useRef<AudioContext | null>(null);

  // two short tones; browsers only allow sound after a click on the page
  const beep = useCallback(() => {
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audio.current ??= new Ctx();
      const ctx = audio.current;
      [0, 0.28].forEach((at, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = i ? 990 : 740;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + at);
        gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + at);
        osc.stop(ctx.currentTime + at + 0.24);
      });
    } catch {}
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/call/inbox", { cache: "no-store" });
      if (res.ok) setState(await res.json());
    } catch {}
  }, []);

  async function act(body: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/call/inbox", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.ok) setState(await res.json());
    } catch {
    } finally {
      setBusy(false);
    }
  }

  const live = !!state && (state.open || state.requests.some((r) => r.status === "RINGING" || r.status === "JOINED"));
  useEffect(() => {
    // first fetch on a timeout so no state is set synchronously inside the effect
    const first = setTimeout(load, 0);
    const id = setInterval(load, live ? 4000 : 30000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load, live]);

  // a new ringing call makes a sound, once
  useEffect(() => {
    const ringing = (state?.requests ?? []).filter((r) => r.status === "RINGING");
    if (ringing.some((r) => !known.current.has(r.id))) beep();
    ringing.forEach((r) => known.current.add(r.id));
  }, [state, beep]);

  // the tab title says so too, for when this isn't the tab in front
  const ringingCount = state?.requests.filter((r) => r.status === "RINGING").length ?? 0;
  useEffect(() => {
    if (!ringingCount) return;
    const before = document.title;
    document.title = `📲 Ringing · ${before}`;
    return () => {
      document.title = before;
    };
  }, [ringingCount]);

  if (!state) return null;
  const ringing = state.requests.filter((r) => r.status === "RINGING");
  const joined = state.requests.filter((r) => r.status === "JOINED");
  const missed = state.requests.filter((r) => r.status === "MISSED" || r.status === "LEFT");

  const who = (r: Req) => (
    <p className="text-xs text-faint">
      {r.clientId ? (
        <Link href={`/admin/clients/${r.clientId}`} className="font-semibold text-accent underline underline-offset-2">
          Your client
        </Link>
      ) : (
        "From the site"
      )}
      {r.context ? ` · ${r.context}` : ""} · {ago(r.at)}
    </p>
  );

  return (
    <section aria-label="Instant calls" className="mx-auto mb-8 max-w-4xl space-y-3">
      {/* someone is waiting right now */}
      {ringing.map((r) => (
        <div key={r.id} role="alert" className="ring-card rounded-2xl border-2 border-accent bg-accent/10 p-5">
          <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-accent">
            Ringing · {Math.max(0, state.ring - r.age)}s left
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold leading-tight text-ink">{r.name} wants to talk right now</p>
          {who(r)}
          <p className="mt-3 rounded-xl border border-line bg-card px-3 py-2 text-[0.98rem] leading-snug text-ink">
            {r.answer ? `“${r.answer}”` : <span className="text-faint">They&apos;re being asked what they want fixed this week.</span>}
            {r.typing && <span className="ml-2 text-xs font-semibold text-accent">typing…</span>}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a href={`tel:${tel(r.phone)}`} onClick={() => void act({ id: r.id, action: "join" })} className="btn btn-primary btn-big">
              Call {r.name} · {r.phone}
            </a>
            <button type="button" disabled={busy} onClick={() => void act({ id: r.id, action: "cant" })} className="btn btn-ghost">
              Can&apos;t right now
            </button>
          </div>
          <p className="mt-2 text-xs text-faint">
            Tapping Call tells them you&apos;re dialing, then opens your phone. On a computer, dial the number from your phone.
          </p>
        </div>
      ))}

      {/* picked up */}
      {joined.map((r) => (
        <div key={r.id} className="rounded-2xl border-2 border-ok/60 bg-ok/10 p-5">
          <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-ok">You&apos;re calling</p>
          <p className="mt-1 font-display text-xl font-extrabold leading-tight text-ink">
            {r.name} ·{" "}
            <a href={`tel:${tel(r.phone)}`} className="underline decoration-ok decoration-2 underline-offset-4">
              {r.phone}
            </a>
          </p>
          {who(r)}
          {r.answer && <p className="mt-3 rounded-xl border border-line bg-card px-3 py-2 text-[0.98rem] leading-snug text-ink">“{r.answer}”</p>}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy} onClick={() => void act({ id: r.id, action: "talked" })} className="btn btn-primary">
              We talked
            </button>
            <button type="button" disabled={busy} onClick={() => void act({ id: r.id, action: "noanswer" })} className="btn btn-ghost">
              They didn&apos;t pick up
            </button>
            {state.video && (
              <a href={state.video} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Open your video room ↗
              </a>
            )}
          </div>
        </div>
      ))}

      {/* the switch */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-line bg-card px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span className={`h-2.5 w-2.5 rounded-full ${state.open ? "bg-ok" : "bg-faint"}`} aria-hidden />
          Instant calls {state.open && state.until ? `on until ${clock(state.until)}` : "off"}
        </p>
        <p className="text-xs text-faint">
          {state.open ? "The site is showing “Talk now.” Keep this page open; it rings here." : "Turn on when you can pick up for a while. The site shows “Talk now” only while it's on."}
        </p>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          {state.open ? (
            <button type="button" disabled={busy} onClick={() => void act({ action: "open", minutes: 0 })} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-sub hover:border-err/50 hover:text-err">
              Turn off
            </button>
          ) : (
            OPEN_FOR.map((o) => (
              <button
                key={o.m}
                type="button"
                disabled={busy}
                onClick={() => void act({ action: "open", minutes: o.m })}
                className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
              >
                On for {o.label}
              </button>
            ))
          )}
        </div>
      </div>

      {/* missed, to get back to */}
      {missed.length > 0 && (
        <details className="rounded-2xl border border-warn/40 bg-warn/[0.06] px-4 py-3" open>
          <summary className="cursor-pointer text-sm font-semibold text-ink">
            {missed.length} to get back to <span className="font-normal text-faint">· asked to talk, didn&apos;t reach you</span>
          </summary>
          <ul className="mt-3 space-y-3">
            {missed.map((r) => (
              <li key={r.id} className="rounded-xl border border-line bg-card p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="font-display text-lg font-bold text-ink">{r.name}</p>
                  {who(r)}
                </div>
                {r.answer && <p className="mt-1.5 text-[0.95rem] leading-snug text-ink">“{r.answer}”</p>}
                <p className="mt-1 text-xs font-semibold text-warn">{r.follow || (r.status === "LEFT" ? "Hung up before you got there" : "No preference left")}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <a href={`tel:${tel(r.phone)}`} onClick={() => void act({ id: r.id, action: "join" })} className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink">
                    Call {r.phone}
                  </a>
                  <a href={`sms:${tel(r.phone)}`} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent/50">
                    Text
                  </a>
                  <button type="button" disabled={busy} onClick={() => void act({ id: r.id, action: "done" })} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-sub hover:text-ink">
                    Done
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
