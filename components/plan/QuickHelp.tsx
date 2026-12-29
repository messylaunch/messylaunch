"use client";

import { useActionState } from "react";
import { postMessage } from "@/lib/actions";
import { askHelp, type HelpState } from "@/lib/help";

// "Stuck?" on a plan. Direction, not answers: the next small steps, one
// sentence to start from, the call a coach would make, and something to watch.
export function QuickHelp({ projectId, toCoach, example }: { projectId: string; toCoach: boolean; example: string }) {
  const [state, action, pending] = useActionState<HelpState, FormData>(askHelp, {});

  return (
    <section className="card p-5 sm:p-6">
      <p className="eyebrow">Stuck?</p>
      <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">Ask it the way you&apos;d say it.</h2>
      <p className="mt-1 text-sm text-sub">You get the next small step and something to watch. It points the way. The answer stays yours.</p>

      <form action={action} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input type="hidden" name="projectId" value={projectId} />
        <input
          name="question"
          required
          minLength={3}
          maxLength={300}
          placeholder={example}
          aria-label="What are you stuck on?"
          className="input !py-3 !text-base"
        />
        <button className="btn btn-primary shrink-0 justify-center disabled:opacity-60" disabled={pending}>
          {pending ? "Looking…" : "Point me"}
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
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-accent">Direction</p>
              <p className="mt-1.5 whitespace-pre-line text-[0.98rem] leading-relaxed text-ink">{state.direction}</p>
            </div>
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
