import { SITE } from "@/lib/site";
import { Reveal } from "./Reveal";

const WEEKS = Array.from({ length: 16 }, (_, i) => i);

// How a week goes, and what four months of weeks add up to. `solo` is the
// plan without a coach: the fourth step is your own check.
export function WeekLoop({ solo = false }: { solo?: boolean }) {
  const steps = solo ? [...SITE.loop.steps.slice(0, 3), SITE.loop.solo] : SITE.loop.steps;
  const built = solo ? SITE.loop.months.builtSolo : SITE.loop.months.built;
  return (
    <div>
      <p className="eyebrow">{SITE.loop.eyebrow}</p>
      <h2 className="mt-3 max-w-3xl font-display text-[clamp(2.2rem,9vw,4.6rem)] font-extrabold leading-[0.98] tracking-tight text-ink">
        {SITE.loop.title}
      </h2>

      <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {steps.map((s, i) => (
          <li key={s.name} className="loop-step card relative p-5" style={{ "--i": i } as React.CSSProperties}>
            <p className="font-display text-5xl font-extrabold leading-none text-accent" aria-hidden>
              {i + 1}
            </p>
            <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink">{s.name}</h3>
            <p className="mt-1.5 leading-relaxed text-sub">{s.line}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 max-w-3xl text-[1.05rem] leading-relaxed text-sub">{SITE.loop.stuck}</p>

      {/* four months either way */}
      <Reveal className="months mt-14 rounded-3xl border border-line bg-card p-5 sm:p-8">
        <h3 className="font-display text-[clamp(1.6rem,6vw,2.6rem)] font-extrabold leading-[1.05] tracking-tight text-ink">
          {SITE.loop.months.title}
        </h3>
        <div className="mt-6 space-y-6">
          <div>
            <div className="flex gap-1 sm:gap-1.5" aria-hidden>
              {WEEKS.map((w) => (
                <span key={w} className="h-7 flex-1 rounded-[5px] border-2 border-dashed border-ink/20 sm:h-9" />
              ))}
            </div>
            <p className="mt-2 text-[1rem] leading-snug text-sub">
              <span className="font-semibold text-ink">{SITE.loop.months.same.name}.</span> {SITE.loop.months.same.line}
            </p>
          </div>
          <div>
            <div className="flex gap-1 sm:gap-1.5" aria-hidden>
              {WEEKS.map((w) => (
                <span key={w} className="months-cell h-7 flex-1 rounded-[5px] border-2 border-accent bg-accent sm:h-9" style={{ "--i": w } as React.CSSProperties} />
              ))}
            </div>
            <p className="mt-2 text-[1rem] leading-snug text-sub">
              <span className="font-semibold text-ink">{built.name}.</span> {built.line}
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm text-faint">{SITE.loop.months.fine}</p>
      </Reveal>
    </div>
  );
}
