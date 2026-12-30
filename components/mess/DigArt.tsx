import type { SourceKey } from "@/lib/action-plan";

// The drawings for the three questions. Plain SVG and CSS (tokens only), so
// they work with no WebGL and stand still for reduced motion.

// What's behind each door: people you know, a place you go, a screen.
function Behind({ kind }: { kind: SourceKey }) {
  if (kind === "know")
    return (
      <g className="door-glyph">
        <circle cx="42" cy="62" r="9" />
        <path d="M27 92 q15 -22 30 0" />
        <circle cx="62" cy="68" r="7" />
        <path d="M52 94 q10 -16 22 0" />
      </g>
    );
  if (kind === "person")
    return (
      <g className="door-glyph">
        <path d="M50 96 C 28 70, 34 46, 50 46 C 66 46, 72 70, 50 96 Z" />
        <circle cx="50" cy="64" r="6" />
      </g>
    );
  if (kind === "online")
    return (
      <g className="door-glyph">
        <rect x="36" y="46" width="28" height="48" rx="5" />
        <path d="M44 86 h12" />
        <path d="M43 58 h14 M43 66 h9" />
      </g>
    );
  return (
    <g className="door-glyph">
      <path d="M40 62 q0 -14 10 -14 q11 0 11 11 q0 8 -10 12 v6" />
      <circle cx="51" cy="90" r="1.8" />
    </g>
  );
}

// One door. It swings open when it's pointed at, focused or picked.
export function Door({ kind }: { kind: SourceKey }) {
  return (
    <svg className="door-art" viewBox="0 0 100 124" aria-hidden>
      <rect className="door-light" x="20" y="22" width="60" height="92" rx="3" />
      <Behind kind={kind} />
      <g className="door-leaf">
        <rect x="20" y="22" width="60" height="92" rx="3" />
        <rect className="door-panel" x="28" y="31" width="44" height="30" rx="2" />
        <rect className="door-panel" x="28" y="68" width="44" height="37" rx="2" />
        <circle className="door-knob" cx="71" cy="70" r="3" />
      </g>
      <path className="door-frame" d="M14 116 V18 q0 -4 4 -4 h64 q4 0 4 4 V116" />
      <path className="door-floor" d="M6 116 h88" />
    </svg>
  );
}

// The plan being written while they answer: three lines on a paper ticket.
// A filled line shows in handwriting; the one being asked pulses.
export function DigTicket({ lines, at }: { lines: { label: string; value: string }[]; at: number }) {
  return (
    <ol className="dig-ticket" aria-label="Your plan so far">
      {lines.map((l, i) => (
        <li key={l.label} data-now={i === at || undefined} data-done={l.value ? "" : undefined}>
          <span className="dig-ticket-label">{l.label}</span>
          <span className="dig-ticket-value sheet-hand">{l.value || "\u00a0"}</span>
        </li>
      ))}
    </ol>
  );
}

// The moment between the last answer and the plan: their answers written onto
// the sheet, one line at a time.
export function Building({ title, first, lines }: { title: string; first: string; lines: string[] }) {
  return (
    <div className="build" role="status" aria-live="polite">
      <div className="sheet build-sheet">
        <p className="sheet-tag">{first}</p>
        {lines.map((l, i) => (
          <p key={l} className="build-line sheet-hand" style={{ ["--i" as string]: i }}>
            {l}
          </p>
        ))}
        <span className="build-bar" aria-hidden />
      </div>
      <p className="mt-6 font-display text-xl font-extrabold text-ink">{title}</p>
    </div>
  );
}

// On the first screen: a look at what they leave with. The top line is blank
// until they point at a note, then it's written in.
export function PlanPeek({
  said,
  copy,
  className = "",
}: {
  said: string | null;
  copy: { label: string; tag: string; title: string; said: string; stuck: string; moves: string[]; foot: string };
  className?: string;
}) {
  return (
    <aside className={`sheet peek ${className}`} aria-label={copy.label}>
      <p className="sheet-tag">{copy.tag}</p>
      <p className="mt-1 font-display text-[1.65rem] font-extrabold leading-[1.02] tracking-tight">{copy.title}</p>
      <p className="mt-3">
        <span className="dig-ticket-label">{copy.said}</span>
        <span key={said ?? "blank"} className="sheet-hand peek-line" data-on={said ? "" : undefined}>
          {said ?? "\u00a0"}
        </span>
      </p>
      <p className="mt-2.5">
        <span className="dig-ticket-label">{copy.stuck}</span>
        <span className="peek-bar peek-wide" aria-hidden />
      </p>
      <ol className="peek-moves" aria-hidden>
        {copy.moves.map((m, i) => (
          <li key={m}>
            <b>{i + 1}</b>
            <span className="peek-bar" style={{ ["--w" as string]: `${[78, 62, 70][i % 3]}%` }} />
            <span className="peek-lock">🔒</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[0.86rem] leading-snug opacity-75">{copy.foot}</p>
    </aside>
  );
}
