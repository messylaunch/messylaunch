"use client";

// The start of a plan: what they want from it, whether they're paid for it
// yet, and the ground rules. Three taps and a day of the week, then week one.
// (The eight-question intake this replaces now lives inside the weekly lessons.)

import { useState } from "react";
import { beginPlan } from "@/lib/actions";
import type { Door } from "@/lib/board";
import { DRIVES, DRIVE_ASK, ROAD, RULES, findDrive } from "@/lib/course";
import { SITE } from "@/lib/site";

const label = "font-mono text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-faint";

export function StartCard({
  projectId,
  drive,
  door,
  coach,
  first,
  askWork = false,
}: {
  projectId: string;
  drive: string | null;
  door: Door;
  coach: boolean;
  first: string;
  askWork?: boolean; // the plan doesn't know their kind of work yet (they paid before telling the site)
}) {
  const [d, setD] = useState(drive ?? "");
  const [paid, setPaid] = useState(door === "starting" ? "no" : "yes");
  const [day, setDay] = useState("");
  const [nudge, setNudge] = useState("push");
  const why = findDrive(d);

  return (
    <form action={beginPlan} className="card space-y-8 !border-accent/50 p-5 sm:p-7">
      {askWork && (
        <label className="block">
          <span className={label}>{coach ? "Their kind of work" : "First: what's the work?"}</span>
          <select name="trade" defaultValue="" className="input mt-2 max-w-md">
            <option value="">Pick the closest</option>
            {SITE.trades.map((x) => (
              <option key={x.key} value={x.key}>
                {x.label}
              </option>
            ))}
          </select>
          <span className="mt-1.5 block text-sm text-sub">Every question and every move gets written for it.</span>
        </label>
      )}
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="drive" value={d} />
      <input type="hidden" name="paid" value={paid} />
      <input type="hidden" name="day" value={day} />
      <input type="hidden" name="nudge" value={nudge} />

      <div>
        <p className="eyebrow">Start here · about a minute</p>
        <h2 className="mt-2 font-display text-[clamp(1.7rem,5.6vw,2.4rem)] font-extrabold leading-[1.04] tracking-tight text-ink">
          {coach ? `Start it with ${first}.` : DRIVE_ASK}
        </h2>
        {coach && <p className="mt-1 text-sub">Ask them on the call: “{DRIVE_ASK}” They see this same card.</p>}
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {DRIVES.map((x) => (
            <button key={x.key} type="button" className="opt" aria-pressed={d === x.key} onClick={() => setD(x.key)}>
              {x.label}
            </button>
          ))}
        </div>
        {why && (
          <div className="mt-4 grid gap-2 sm:grid-cols-2" aria-live="polite">
            <div className="road" data-road="same">
              <p className="eyebrow">{ROAD.same}</p>
              <p className="mt-1.5 text-[0.95rem] leading-snug">{why.same}</p>
            </div>
            <div className="road" data-road="ahead">
              <p className="eyebrow">{ROAD.ahead}</p>
              <p className="mt-1.5 text-[0.95rem] font-semibold leading-snug text-ink">{why.ahead}</p>
            </div>
          </div>
        )}
      </div>

      <div>
        <p className={label}>Right now</p>
        <div className="who mt-2" role="group" aria-label={SITE.who.label}>
          <button type="button" aria-pressed={paid === "yes"} onClick={() => setPaid("yes")}>
            {SITE.who.running}
          </button>
          <button type="button" aria-pressed={paid === "no"} onClick={() => setPaid("no")}>
            {SITE.who.starting}
          </button>
        </div>
      </div>

      <div>
        <p className={label}>{RULES.title}</p>
        <ul className="mt-2 grid gap-x-6 gap-y-1 text-[0.98rem] font-semibold text-ink sm:grid-cols-2">
          {RULES.lines.map((l) => (
            <li key={l} className="flex gap-2">
              <span className="text-accent" aria-hidden>
                ◦
              </span>
              {l}
            </li>
          ))}
        </ul>

        <p className="mt-5 font-display text-lg font-bold text-ink">{RULES.day.ask}</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={RULES.day.ask}>
          {RULES.day.choices.map((c) => (
            <button key={c.key} type="button" className="pick !w-auto !px-4" aria-pressed={day === c.key} onClick={() => setDay(c.key)}>
              {c.label}
            </button>
          ))}
        </div>

        <p className="mt-5 font-display text-lg font-bold text-ink">{RULES.nudge.ask}</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={RULES.nudge.ask}>
          {RULES.nudge.choices.map((c) => (
            <button key={c.key} type="button" className="pick !w-auto !px-4" aria-pressed={nudge === c.key} onClick={() => setNudge(c.key)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <button className="btn btn-primary btn-big" disabled={!d || !day}>
          Start week one <span aria-hidden>→</span>
        </button>
        {(!d || !day) && <p className="mt-2 text-sm text-faint">Tap what you want from this, and your day.</p>}
      </div>
    </form>
  );
}
