import { Clip } from "@/components/clips/Clip";
import { ClipArt } from "@/components/clips/art";
import { CLIPS } from "@/lib/clips";
import { ROAD } from "@/lib/course";
import { SITE } from "@/lib/site";

// Under the stage, for the person who scrolls before they tap: the whole
// thing in one short clip, the three steps, and the two roads.
export function HowItGoes() {
  return (
    <div>
      <p className="eyebrow">{SITE.how.eyebrow}</p>
      <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">{SITE.how.title}</h2>
      <div className="mt-9 grid gap-9 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-12">
        <Clip clip={CLIPS.how} />
        <div>
          <ol className="space-y-4">
            {ROAD.steps.map((s, i) => (
              <li key={s} className="flex items-baseline gap-4">
                <span className="w-7 shrink-0 font-display text-4xl font-extrabold leading-none text-accent" aria-hidden>
                  {i + 1}
                </span>
                <p className="font-display text-[1.3rem] font-bold leading-snug text-ink">{s}</p>
              </li>
            ))}
          </ol>
          <h3 className="mt-9 font-display text-[1.3rem] font-bold leading-tight text-ink">{ROAD.title}</h3>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <div className="road" data-road="same">
              <p className="eyebrow">{ROAD.same}</p>
              <p className="mt-1.5 text-[0.98rem] leading-snug">{ROAD.anyone.same}</p>
            </div>
            <div className="road" data-road="ahead">
              <p className="eyebrow">{ROAD.ahead}</p>
              <p className="mt-1.5 text-[0.98rem] font-semibold leading-snug text-ink">{ROAD.anyone.ahead}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-sub">{ROAD.fine}</p>
        </div>
      </div>
    </div>
  );
}

// Messy Launch in five cards, picture first. Swipe on a phone, scroll or tab on
// a desk. Plain CSS scroll-snap: nothing to load, nothing to break.
export function SwipeThrough() {
  const { cards } = SITE.swipe;
  return (
    <div>
      <p className="eyebrow">{SITE.swipe.eyebrow}</p>
      <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">{SITE.swipe.title}</h2>
      <ol className="swipe mt-8" aria-label={SITE.swipe.title}>
        {cards.map((c, i) => (
          <li key={c.title} className="swipe-card card" tabIndex={0}>
            <div className="swipe-art">
              <ClipArt art={c.art} />
            </div>
            <p className="mt-4 font-mono text-xs font-semibold text-accent">
              {i + 1} / {cards.length}
            </p>
            <p className="mt-1 font-display text-[1.55rem] font-extrabold leading-[1.08] tracking-tight text-ink">{c.title}</p>
            <p className="mt-2 leading-relaxed text-sub">{c.line}</p>
            {"parts" in c && c.parts && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {c.parts.map((part) => (
                  <li key={part} className="chip">
                    {part}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-faint sm:hidden">{SITE.swipe.hint}</p>
    </div>
  );
}

// The example plans, folded away behind one line.
export function ExampleFold({ children }: { children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 font-display text-[clamp(1.4rem,5vw,2rem)] font-extrabold tracking-tight text-ink transition hover:text-accent [&::-webkit-details-marker]:hidden">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-accent text-accent transition group-open:rotate-45" aria-hidden>
          +
        </span>
        {SITE.how.examples}
      </summary>
      <div className="mt-10">{children}</div>
    </details>
  );
}

// Why this exists: the owner's own words, with his face and name once they're
// set in Settings. No name set, no signature.
export function Why({ name, photoUrl }: { name: string; photoUrl: string }) {
  const w = SITE.why;
  const face = !!photoUrl && !!name;
  return (
    <div className="why" data-face={face ? "" : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {face && <img src={photoUrl} alt={name} className="why-face" />}
      <div>
        <p className="eyebrow">{w.eyebrow}</p>
        <h2 className="mt-3 max-w-3xl font-display text-[clamp(1.9rem,6.6vw,3.2rem)] font-extrabold leading-[1.03] tracking-tight text-ink">{w.title}</h2>
        {w.lines.map((l) => (
          <p key={l} className="mt-3 max-w-2xl text-[1.08rem] leading-relaxed text-sub">
            {l}
          </p>
        ))}
        <p className="mt-3 font-display text-[1.35rem] font-extrabold text-ink">{w.last}</p>
        {name && <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-faint">{name} · {SITE.name}</p>}
        <p className="mt-5 max-w-2xl border-l-2 border-line pl-3 text-[0.95rem] leading-relaxed text-faint">{w.notFor}</p>
      </div>
    </div>
  );
}
