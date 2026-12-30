"use client";

import { useActionState, useState } from "react";
import { postMessage } from "@/lib/actions";
import { askHelp, type HelpState } from "@/lib/help";
import type { Part } from "@/lib/board";
import { AI_DAILY } from "@/lib/plan";
import { TEAM } from "@/lib/team";
import { Face } from "./Team";

// "Stuck?" on a plan. Direction, not answers: the next small steps, one
// sentence to start from, the call a coach would make, and something to watch.
//
// With an AI key set, the team answers (`team`): four AI helpers, one per part,
// each labelled AI. `lead` is the one whose part they're on.
export function QuickHelp({ projectId, toCoach, example, team = false, lead }: { projectId: string; toCoach: boolean; example: string; team?: boolean; lead?: Part }) {
  const [state, action, pending] = useActionState<HelpState, FormData>(askHelp, {});
  const [who, setWho] = useState<Part>(lead ?? "WORK");
  const asked = TEAM.find((h) => h.key === who) ?? TEAM[0];

  return (
    <section className="card p-5 sm:p-6">
      <p className="eyebrow">{team ? "Stuck? Ask the team" : "Stuck?"}</p>
      <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">Ask it the way you&apos;d say it.</h2>
      <p className="mt-1 text-sm text-sub">
        {team
          ? "Four AI helpers, one for each part. They've read your page. They point the way; the answer stays yours, and they can be wrong."
          : "You get the next small step and something to watch. It points the way. The answer stays yours."}
      </p>

      {team && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Who to ask">
          {TEAM.map((h) => (
            <button
              key={h.key}
              type="button"
              aria-pressed={who === h.key}
              onClick={() => setWho(h.key)}
              className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition ${
                who === h.key ? "border-accent bg-accent/10" : "border-line bg-card2/60 hover:border-accent/50"
              }`}
            >
              <Face who={h.key} />
              <span className="min-w-0">
                <span className="flex items-baseline gap-1.5">
                  <span className="font-display text-lg font-extrabold leading-none text-ink">{h.name}</span>
                  <span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-faint">AI</span>
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-sub">{h.role}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      <form action={action} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input type="hidden" name="projectId" value={projectId} />
        {team && <input type="hidden" name="who" value={who} />}
        <input
          name="question"
          required
          minLength={3}
          maxLength={300}
          placeholder={team ? `Ask ${asked.name}: ${asked.asks.toLowerCase()}` : example}
          aria-label="What are you stuck on?"
          className="input !py-3 !text-base"
        />
        <button className="btn btn-primary shrink-0 justify-center disabled:opacity-60" disabled={pending}>
          {pending ? "Looking…" : team ? `Ask ${asked.name}` : "Point me"}
        </button>
      </form>

      {state.error && (
        <p role="alert" className="mt-3 text-sm font-medium text-err">
          {state.error}
        </p>
      )}

      {state.asked && (
        <div className="mt-5 space-y-4" aria-live="polite">
          {state.direction && (
            <div className="rounded-2xl border border-accent/40 bg-accent/10 p-4">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-accent">{state.by ? `${state.by} · AI helper` : "Direction"}</p>
              <p className="mt-1.5 whitespace-pre-line text-[0.98rem] leading-relaxed text-ink">{state.direction}</p>
            </div>
          )}

          {state.capped && (
            <p className="text-sm text-sub">
              The team has answered {AI_DAILY} times today, so they&apos;re resting until tomorrow. The board still answers below.
            </p>
          )}

          {state.plays?.map((p) => (
            <div key={p.key} className="rounded-2xl border border-line bg-card2/60 p-4">
              <p className="font-display text-lg font-bold text-ink">{p.title}</p>
              <ol className="mt-2 space-y-1.5">
                {p.steps.map((s, i) => (
                  <li key={s} className="flex gap-2.5 text-[0.95rem] leading-snug text-sub">
                    <span className="font-display font-extrabold text-accent">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
              {p.blank && (
                <p className="mt-3 rounded-xl border border-dashed border-line bg-card px-3 py-2 text-[0.95rem] text-ink">
                  <span className="mr-2 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-faint">Start with</span>
                  {p.blank}
                </p>
              )}
              <p className="mt-3 text-[0.95rem] font-semibold leading-snug text-ink">{p.okay}</p>
            </div>
          ))}

          {(state.videos?.length || state.searches?.length) && (
            <div>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-faint">Watch someone do it</p>
              <ul className="mt-2 space-y-1.5">
                {state.videos?.map((v) => (
                  <li key={v.url}>
                    <a href={v.url} target="_blank" rel="noopener noreferrer" className="text-[0.95rem] font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                      ▶ {v.title}
                    </a>
                    {v.by && <span className="ml-2 text-xs text-faint">{v.by}</span>}
                  </li>
                ))}
                {!state.videos?.length &&
                  state.searches?.map((q) => (
                    <li key={q.url}>
                      <a href={q.url} target="_blank" rel="noopener noreferrer" className="text-[0.95rem] font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                        ▶ {q.label}
                      </a>
                      <span className="ml-2 text-xs text-faint">YouTube search</span>
                    </li>
                  ))}
              </ul>
              <p className="mt-2 text-xs text-faint">Watch one. Then come back and do the step.</p>
            </div>
          )}

          {toCoach && (
            <form action={postMessage} className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <input type="hidden" name="projectId" value={projectId} />
              <input type="hidden" name="body" value={`Stuck on: ${state.asked}`} />
              <p className="text-sm text-sub">Still stuck?</p>
              <button className="btn btn-ghost !py-2 text-sm">Send it to your coach</button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
