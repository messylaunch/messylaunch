// Their business on one sheet of paper: four parts, four lines each, written
// in their own words. The same sheet is used on the public site (level one
// fills the first quarter) and inside the plan (one quarter a week).
//
// Plain markup with no state, so a server page or a client component can
// both render it.

import { PART_NAME, type Part } from "@/lib/board";
import { PART_ORDER, findDrive, lessonsOf, type Profile } from "@/lib/course";

export function BusinessPage({
  work,
  profile,
  drive,
  active,
  open = PART_ORDER,
  only,
  className = "",
}: {
  work: string; // the kind of work, as words
  profile: Profile;
  drive?: string | null; // what they want this to give them
  active?: string | null; // the line being asked right now
  open?: Part[]; // the quarters they've reached; the rest show as "Week n"
  only?: Part; // show one quarter in full and the others as a strip (small screens, the demo)
  className?: string;
}) {
  const why = findDrive(drive);
  const full = only ? [only] : PART_ORDER;
  const strip = only ? PART_ORDER.filter((p) => p !== only) : [];

  return (
    <div className={`sheet ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="sheet-tag">Your page</p>
        <p className="sheet-tag">{work}</p>
      </div>
      <p className="sheet-hand mt-1 text-[1.5rem]" aria-live="polite">
        <span className="opacity-55">Why: </span>
        {why ? why.short : <span className="opacity-35">…</span>}
      </p>

      <div className={`mt-3 grid gap-2.5 ${only ? "" : "sm:grid-cols-2"}`}>
        {full.map((part) => {
          const locked = !open.includes(part);
          return (
            <section key={part} className="sheet-q" data-locked={locked}>
              <p className="sheet-tag flex items-baseline justify-between gap-2">
                <span>
                  {PART_ORDER.indexOf(part) + 1} · {PART_NAME[part]}
                </span>
                {locked && <span>Week {PART_ORDER.indexOf(part) + 1}</span>}
              </p>
              <ul className="mt-1.5 space-y-1.5">
                {lessonsOf(part).map((l) => {
                  const a = profile[l.key];
                  return (
                    <li key={l.key} className="sheet-line" data-on={active === l.key}>
                      <span className="sheet-tag block">{l.label}</span>
                      {a ? (
                        // keyed by the words, so a changed answer is written again
                        <span key={a.t} className="sheet-hand">
                          {a.t}
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {strip.length > 0 && (
        <ul className="mt-2.5 grid grid-cols-3 gap-2">
          {strip.map((part) => (
            <li key={part} className="sheet-q !px-2 !py-1.5 text-center" data-locked={!open.includes(part)}>
              <span className="sheet-tag block">{PART_NAME[part]}</span>
              <span className="sheet-tag block !tracking-normal">Week {PART_ORDER.indexOf(part) + 1}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
