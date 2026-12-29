"use client";

// "Tell us where things stand." Eight taps, then the board comes back already
// filled in from the answers, to correct. This is how a client feeds their
// business in; the coach can also fill it in with them on the first call.

import { useState } from "react";
import { saveIntake } from "@/lib/actions";
import { FULL, LOUD, PARTS, PIECES, piecesOf } from "@/lib/board";
import { BOOK, PAID, REACH } from "@/lib/plan";
import { OFFER, SITE } from "@/lib/site";

export type IntakeInit = {
  trade: string;
  paid: string;
  loud: string;
  full: string;
  found: string;
  fear: number | null;
  have: string[];
  skip: string[];
  said: string;
  whyNow: string;
};

type Opt = { key: string; label: string };

function Choice({ label, options, value, onPick, cols = 1 }: { label: string; options: Opt[]; value: string; onPick: (k: string) => void; cols?: 1 | 2 }) {
  return (
    <fieldset>
      <legend className="font-display text-xl font-bold text-ink">{label}</legend>
      <div className={`mt-3 grid gap-2 ${cols === 2 ? "grid-cols-2" : "sm:grid-cols-2"}`}>
        {options.map((o) => (
          <button key={o.key} type="button" className="pick" aria-pressed={value === o.key} onClick={() => onPick(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Intake({ projectId, init, coach, first }: { projectId: string; init: IntakeInit; coach: boolean; first: string }) {
  const [a, setA] = useState({ trade: init.trade, paid: init.paid, loud: init.loud, full: init.full, found: init.found, book: "", reach: "" });
  const [fear, setFear] = useState<number | null>(init.fear);
  const [have, setHave] = useState<string[]>(init.have);
  const [stage, setStage] = useState<"ask" | "board">("ask");

  const set = (k: keyof typeof a) => (v: string) => setA((cur) => ({ ...cur, [k]: v }));
  const asked = a.trade && a.paid && a.loud && a.full && a.found && a.book && a.reach && fear !== null;
  const fits = PIECES.filter((p) => !init.skip.includes(p.key));

  // the answers already say a few pieces are there
  function toBoard() {
    const guess = new Set(have);
    if (a.paid !== "no") guess.add("yes");
    if (a.book === "one") guess.add("way");
    if (a.reach === "yes") guess.add("list");
    setHave(fits.map((p) => p.key).filter((k) => guess.has(k)));
    setStage("board");
  }
  const toggle = (key: string) => setHave((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]));

  const who = coach ? `${first}'s` : "your";
  const you = coach ? first : "you";

  return (
    <form action={saveIntake} className="card space-y-8 p-5 sm:p-7">
      <input type="hidden" name="projectId" value={projectId} />
      {Object.entries(a).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="fear" value={fear ?? ""} />
      {have.map((k) => (
        <input key={k} type="hidden" name="have" value={k} />
      ))}

      <div>
        <p className="eyebrow">Start here · about three minutes</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
          {coach ? `Where do things stand for ${first}?` : "Tell us where things stand."}
        </h2>
        <p className="mt-1 text-sub">
          {coach
            ? "Fill this in together on the first call, or leave it for them. It decides what gets built first."
            : "Eight quick taps. No wrong answers. It decides what we build first."}
        </p>
      </div>

      {stage === "ask" ? (
        <>
          <Choice label="What's the work?" options={SITE.trades.map((t) => ({ key: t.key, label: t.label }))} value={a.trade} onPick={set("trade")} cols={2} />
          <Choice label={coach ? "Has anyone paid them for it?" : "Has anyone paid you for it?"} options={PAID} value={a.paid} onPick={set("paid")} />
          <Choice label="What's loudest right now?" options={LOUD} value={a.loud} onPick={set("loud")} />
          <Choice label={coach ? "How full are they?" : "How full are you?"} options={FULL} value={a.full} onPick={set("full")} />
          <Choice label={`How do people find ${you} now?`} options={SITE.problems.AWARENESS.options} value={a.found} onPick={set("found")} />
          <Choice label="How does someone book or buy?" options={BOOK} value={a.book} onPick={set("book")} />
          <Choice label={coach ? "Could they text their past customers today?" : "Could you text your past customers today?"} options={REACH} value={a.reach} onPick={set("reach")} />

          <fieldset>
            <legend className="font-display text-xl font-bold text-ink">Saying {who} price out loud feels…</legend>
            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" className="pick justify-center !px-0 font-display !text-lg" aria-pressed={fear === n} aria-label={`${n} out of 10`} onClick={() => setFear(n)}>
                  {n}
                </button>
              ))}
            </div>
            <div className="mt-1.5 flex justify-between text-xs text-faint">
              <span>1 · {SITE.problems.MONEY.scale.low}</span>
              <span>{SITE.problems.MONEY.scale.high} · 10</span>
            </div>
          </fieldset>

          <button type="button" className="btn btn-primary btn-big w-full justify-center disabled:opacity-50 sm:w-auto" disabled={!asked} onClick={toBoard}>
            Show me {coach ? "their" : "my"} board <span aria-hidden>→</span>
          </button>
          {!asked && <p className="-mt-5 text-sm text-faint">Answer all eight to see the board.</p>}
        </>
      ) : (
        <>
          <div>
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink">
              Looks like {have.length} of {fits.length} are already in place.
            </h3>
            <p className="mt-1 text-sub">Fix what we got wrong: tap anything that&apos;s already true, untap anything that isn&apos;t.</p>
          </div>

          <div className="space-y-5">
            {[...PARTS].reverse().map((part) => (
              <div key={part.key}>
                <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sub">{part.name}</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {piecesOf(part.key)
                    .filter((p) => !init.skip.includes(p.key))
                    .map((p) => (
                      <button key={p.key} type="button" className="pick" aria-pressed={have.includes(p.key)} onClick={() => toggle(p.key)}>
                        {p.have}
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>

          <label className="block">
            <span className="font-display text-xl font-bold text-ink">In {coach ? "their" : "your"} words: what&apos;s the mess?</span>
            <span className="ml-2 text-sm text-faint">Optional</span>
            <input name="said" defaultValue={init.said} maxLength={300} className="input mt-2 !py-3 !text-base" placeholder="One line is plenty." />
          </label>
          <label className="block">
            <span className="font-display text-xl font-bold text-ink">What would make these {OFFER.weeks} weeks worth it?</span>
            <span className="ml-2 text-sm text-faint">Optional</span>
            <input name="whyNow" defaultValue={init.whyNow} maxLength={300} className="input mt-2 !py-3 !text-base" placeholder="Something you could point at when it's done." />
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <button className="btn btn-primary btn-big justify-center">
              That&apos;s right. What&apos;s first? <span aria-hidden>→</span>
            </button>
            <button type="button" onClick={() => setStage("ask")} className="text-sm font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 hover:text-ink">
              ← Change my answers
            </button>
          </div>
        </>
      )}
    </form>
  );
}
