"use client";

// Example plans: the same engine the portal uses, run on an ordinary business
// of each kind. Plans, never results. Every one carries the label that says so.

import { useState } from "react";
import type { ExampleView } from "@/lib/board";
import { SITE } from "@/lib/site";
import { RocketGauge } from "./RocketGauge";

export function ExamplePlans({ examples, title }: { examples: ExampleView[]; title?: string }) {
  const [at, setAt] = useState(0);
  const e = examples[at];
  if (!e) return null;
  return (
    <div>
      <p className="eyebrow">{SITE.examples.eyebrow}</p>
      <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">
        {title ?? SITE.examples.title}
      </h2>

      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:flex-wrap" role="tablist" aria-label={SITE.examples.eyebrow}>
        {examples.map((x, i) => (
          <button
            key={x.key}
            type="button"
            role="tab"
            id={`ex-tab-${x.key}`}
            aria-selected={i === at}
            aria-controls="ex-panel"
            onClick={() => setAt(i)}
            className={`rounded-2xl border-2 px-4 py-3 text-left font-display text-[1.02rem] font-bold leading-tight transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:max-w-[19rem] ${
              i === at ? "border-accent bg-accent/10 text-ink" : "border-line bg-card text-sub hover:border-accent/50 hover:text-ink"
            }`}
          >
            {x.title}
          </button>
        ))}
      </div>

      <div id="ex-panel" role="tabpanel" aria-labelledby={`ex-tab-${e.key}`} key={e.key} className="ex-panel mt-6">
        <p className="inline-block rounded-md bg-ink px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-paper">
          {SITE.examples.label}
        </p>

        <div className="mt-5 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
          <div className="card flex items-center gap-5 p-5 lg:sticky lg:top-6 lg:block lg:self-start">
            <RocketGauge counts={e.before} ghost={e.after} className="h-40 w-auto shrink-0 lg:mx-auto lg:h-56" title={`${e.had} pieces in place at the start, ${e.had + e.built} by week ${e.open.length + e.rest.length}`} />
            <div className="lg:mt-4">
              <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-faint">{SITE.examples.now}</p>
              <p className="mt-1.5 text-[0.95rem] leading-snug text-sub">{e.now}</p>
              <p className="mt-3 font-display text-lg font-bold leading-tight text-ink">
                {e.had} <span className="text-sub">→</span> {e.had + e.built} <span className="text-sm font-semibold text-sub">pieces</span>
              </p>
              <p className="text-xs text-faint">{SITE.examples.by}</p>
            </div>
          </div>

          <div>
            <ol className="space-y-3">
              {e.open.map((w) => (
                <li key={w.label} className="card p-5">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">{w.label}</span>
                    <span className="chip">{w.part}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">{w.name}</h3>
                  <p className="mt-1 text-[0.95rem] text-sub">{w.because}</p>
                  <p className="mt-3 text-[1rem] leading-relaxed text-ink">
                    <span className="font-semibold">{w.move.title}</span> {w.move.body}
                  </p>
                  <p className="mt-3 border-t border-line pt-3 text-sm text-sub">
                    <span className="font-semibold text-ink">{SITE.walk.labels.turnIn}:</span> {w.proof}
                  </p>
                </li>
              ))}
            </ol>
            {e.rest.length > 0 && (
              <ol className="mt-4 flex flex-wrap gap-2">
                {e.rest.map((w) => (
                  <li key={w.label} className="chip !px-3 !py-1.5 !text-[0.8rem]">
                    <span className="font-mono text-faint">{w.label}</span>
                    <span className="text-ink">{w.name}</span>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-5 text-sm text-faint">{SITE.examples.foot}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
