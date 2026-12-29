"use client";

// The walk-around: the whole board on the public site, to tap through before
// any call. The visitor ticks what's already true for them, the rocket fills,
// and the page shows where we'd start and what that week actually looks like.
// It is the same engine the portal runs (lib/board.ts), so what they see here
// is what they'd get.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PARTS, PIECES, partCounts, planFor, tradeOrOther, type Intake, type Part } from "@/lib/board";
import { OFFER, SITE } from "@/lib/site";
import { engaged, track } from "@/lib/track";
import { RocketGauge } from "./RocketGauge";

const HELPED: Part[] = ["AWARENESS", "MEETINGS", "MONEY"];

export function WalkAround({ kitOpen = false }: { kitOpen?: boolean }) {
  const [have, setHave] = useState<string[]>([]);
  const [tradeKey, setTradeKey] = useState("");
  const [touched, setTouched] = useState(false);

  const trade = tradeOrOther(tradeKey);
  const view = useMemo(() => {
    const skip = trade.skip ?? [];
    const pieces = PIECES.filter((p) => !skip.includes(p.key));
    const totals = partCounts(pieces.map((p) => p.key));
    // they have customers, so a paid yes is theirs whether they tap it or not
    const placed = ["yes", ...have.filter((k) => !skip.includes(k))];
    const counts = partCounts(placed);
    // the part with the most missing leads, once the floor is down
    const gaps = HELPED.map((part) => ({ part, gap: totals[part] - counts[part] })).sort((a, b) => b.gap - a.gap);
    const loudest = touched && gaps[0].gap > gaps[1].gap ? gaps[0].part : null;
    const intake: Intake = { door: "running", trade: trade.key, loudest, have: placed, skip };
    const plan = planFor(intake, OFFER.weeks);
    const ghost = partCounts([...placed, ...plan.map((w) => w.piece.key)]);
    return { pieces, totals, placed, counts, plan, ghost, total: pieces.length };
  }, [have, trade, touched]);

  // the call form (on /start) picks these up, so nobody is asked twice
  useEffect(() => {
    if (!touched) return;
    try {
      sessionStorage.setItem("ml:have", JSON.stringify(view.placed));
      if (tradeKey) sessionStorage.setItem("ml:trade", tradeKey);
    } catch {}
  }, [touched, view.placed, tradeKey]);

  function toggle(key: string) {
    if (!touched) {
      setTouched(true);
      engaged();
      track("board", "main");
    }
    setHave((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]));
  }

  const first = view.plan[0];
  const move = first?.piece.move(trade);

  return (
    <div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:gap-12">
        {/* the sixteen, bottom of the rocket first: the order it gets built in */}
        <div className="space-y-8">
          <label className="block max-w-xs">
            <span className="mb-1.5 block text-sm font-semibold text-ink">{SITE.walk.trade}</span>
            <select
              className="input !py-2.5 !text-base"
              value={tradeKey}
              onChange={(e) => {
                setTradeKey(e.target.value);
                if (!touched) setTouched(true);
              }}
            >
              <option value="">Pick one (optional)</option>
              {SITE.trades.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          {PARTS.map((part) => {
            const mine = view.pieces.filter((p) => p.part === part.key);
            return (
              <div key={part.key}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink">{part.name}</h3>
                  <p className="font-mono text-xs text-sub" aria-live="polite">
                    {SITE.walk.tapped(view.counts[part.key], view.totals[part.key])}
                  </p>
                </div>
                <p className="mt-1.5 text-sm text-sub">{part.line}</p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {mine.map((p) => {
                    const given = p.key === "yes";
                    const on = given || have.includes(p.key);
                    return (
                      <button
                        key={p.key}
                        type="button"
                        className="piece !min-h-[5.4rem] !justify-start !gap-1.5 !p-3.5"
                        aria-pressed={on}
                        disabled={given}
                        onClick={() => toggle(p.key)}
                      >
                        <span className="flex w-full items-start justify-between gap-3">
                          <span className="font-display text-[1.05rem] font-bold leading-tight text-ink">{p.name}</span>
                          <span
                            aria-hidden
                            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${
                              on ? "border-accent bg-accent text-accent-ink" : "border-ink/25 text-transparent"
                            }`}
                          >
                            ✓
                          </span>
                        </span>
                        <span className="text-[0.9rem] font-medium leading-snug text-sub">{given ? SITE.walk.given : p.have}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* the gap, drawn: what's there now, and what eight weeks adds */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <div className="card flex items-center gap-5 p-5 lg:block">
            <RocketGauge
              counts={view.counts}
              ghost={view.ghost}
              totals={view.totals}
              lit={touched}
              className="h-44 w-auto shrink-0 lg:mx-auto lg:h-64"
              title={`${view.placed.length} of ${view.total} pieces in place now`}
            />
            <div className="min-w-0 lg:mt-4">
              <p className="font-display text-4xl font-extrabold leading-none text-ink" aria-live="polite">
                {view.placed.length}
                <span className="text-xl text-sub"> of {view.total}</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-sm">
                <li className="flex items-center gap-2 text-ink">
                  <span className="h-3 w-3 rounded-sm bg-accent" aria-hidden />
                  {SITE.walk.legend.now}
                </li>
                <li className="flex items-center gap-2 text-sub">
                  <span className="h-3 w-3 rounded-sm bg-accent/35" aria-hidden />
                  {SITE.walk.legend.plan}
                </li>
              </ul>
              {touched && (
                <button
                  type="button"
                  className="mt-3 text-xs font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 hover:text-ink"
                  onClick={() => setHave([])}
                >
                  {SITE.walk.reset}
                </button>
              )}
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-faint">{SITE.walk.plan}</p>
        </div>
      </div>

      {/* where we'd start, and what that week is */}
      <div className="mt-12 rounded-3xl border-2 border-accent bg-accent/[0.07] p-5 sm:p-8" aria-live="polite">
        <p className="eyebrow">{SITE.walk.start}</p>
        {first && move ? (
          <>
            <h3 className="mt-2 font-display text-[clamp(1.7rem,6vw,2.6rem)] font-extrabold leading-[1.05] tracking-tight text-ink">
              {first.piece.name}
            </h3>
            <p className="mt-2 max-w-2xl text-[1.05rem] leading-snug text-sub">
              <span className="font-semibold text-ink">{SITE.walk.because}:</span> {first.because}
            </p>

            <p className="mt-7 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-sub">{SITE.walk.week}</p>
            <div className="mt-3 grid gap-4 lg:grid-cols-2">
              <div className="card p-5">
                <p className="font-display text-xl font-bold leading-tight text-ink">{move.title}</p>
                <p className="mt-2 leading-relaxed text-sub">{move.body}</p>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">{SITE.walk.labels.why}</p>
                <ul className="mt-2 space-y-1.5 text-[0.95rem] leading-snug text-sub">
                  {first.piece.why.map((w) => (
                    <li key={w} className="flex gap-2">
                      <span className="text-accent" aria-hidden>
                        ·
                      </span>
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{SITE.walk.labels.steps}</p>
                <ol className="mt-2 space-y-2 text-[0.95rem] leading-snug text-ink">
                  {first.piece.steps(trade).map((s, i) => (
                    <li key={s} className="flex gap-3">
                      <span className="font-display font-extrabold text-accent">{i + 1}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <dl className="mt-5 space-y-3 border-t border-line pt-4 text-[0.95rem] leading-snug">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{SITE.walk.labels.turnIn}</dt>
                    <dd className="mt-1 text-ink">{first.piece.proof}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{SITE.walk.labels.back}</dt>
                    <dd className="mt-1 text-ink">{SITE.walk.back}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {view.plan.length > 1 && (
              <ol className="mt-5 flex flex-wrap gap-2 text-sm">
                {view.plan.slice(1).map((w) => (
                  <li key={w.piece.key} className="chip !px-3 !py-1.5 !text-[0.8rem]">
                    <span className="font-mono text-faint">{w.weeks > 1 ? `${w.week}–${w.week + w.weeks - 1}` : w.week}</span>
                    <span className="text-ink">{w.piece.name}</span>
                  </li>
                ))}
              </ol>
            )}
          </>
        ) : (
          <p className="mt-2 max-w-2xl font-display text-2xl font-bold leading-snug text-ink">{SITE.walk.startAll}</p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href="/start" className="btn btn-primary btn-big">
            {SITE.walk.cta} <span aria-hidden>→</span>
          </Link>
          <Link
            href="/kit"
            className="text-[0.98rem] font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent"
          >
            {SITE.walk.solo}
            {kitOpen ? "" : " (not open yet)"} <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
