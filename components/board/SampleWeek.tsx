"use client";

// "Try a week": pick a kind of work and a piece, and see exactly what that
// week is inside the plan. Nothing here is a mock-up: it prints the same piece
// a paying client gets.

import { useState } from "react";
import { PIECES, tradeOrOther } from "@/lib/board";
import { SITE } from "@/lib/site";

// four that show the range: the work, money, meetings, awareness
const SHOWN = ["thing", "price", "answer", "three"];

export function SampleWeek() {
  const [tradeKey, setTradeKey] = useState("cars");
  const [pieceKey, setPieceKey] = useState(SHOWN[0]);
  const trade = tradeOrOther(tradeKey);
  const piece = PIECES.find((p) => p.key === pieceKey) ?? PIECES[0];
  const move = piece.move(trade);
  const copy = SITE.kit.sample;

  return (
    <div>
      <p className="eyebrow">{copy.eyebrow}</p>
      <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">
        {copy.title}
      </h2>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{copy.pick}</span>
          <select className="input !py-2.5 !text-base" value={tradeKey} onChange={(e) => setTradeKey(e.target.value)}>
            {SITE.trades.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{copy.which}</span>
          <select className="input !py-2.5 !text-base" value={pieceKey} onChange={(e) => setPieceKey(e.target.value)}>
            {SHOWN.map((k) => {
              const p = PIECES.find((x) => x.key === k)!;
              return (
                <option key={k} value={k}>
                  {p.name}
                </option>
              );
            })}
          </select>
        </label>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2" aria-live="polite">
        <div>
          <div className="move-card">
            <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] opacity-70">
              {piece.name} · {copy.mins(piece.mins)}
            </p>
            <p className="mt-2 font-display text-[clamp(1.5rem,5.6vw,2.1rem)] font-extrabold leading-[1.05] tracking-tight">{move.title}</p>
            <p className="mt-3 text-[1.02rem] leading-relaxed">{move.body}</p>
          </div>
          <div className="card mt-6 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{SITE.walk.labels.why}</p>
            <ul className="mt-2 space-y-1.5 text-[0.95rem] leading-snug text-sub">
              {piece.why.map((w) => (
                <li key={w} className="flex gap-2">
                  <span className="text-accent" aria-hidden>
                    ·
                  </span>
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{SITE.walk.labels.steps}</p>
          <ol className="mt-2 space-y-2 text-[0.95rem] leading-snug text-ink">
            {piece.steps(trade).map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="font-display font-extrabold text-accent">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{copy.start}</p>
            <p className="mt-1.5 rounded-lg bg-card2 px-3 py-2 font-mono text-[0.9rem] text-ink">{piece.blank(trade)}</p>
          </div>
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{copy.check}</p>
            <ul className="mt-2 space-y-1.5 text-[0.95rem] leading-snug text-ink">
              {piece.check.map((c) => (
                <li key={c} className="flex gap-2.5">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border border-ink/40 text-[0.6rem]" aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.95rem] italic leading-snug text-sub">{piece.okay}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
