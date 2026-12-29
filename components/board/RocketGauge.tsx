import { useId } from "react";
import { PARTS, type Part } from "@/lib/board";

export type PartCounts = Record<Part, number>;

// band geometry inside the 200 × 330 drawing: [top, height]
const BAND: Record<Part, [number, number]> = {
  AWARENESS: [10, 98],
  MEETINGS: [108, 48],
  MONEY: [156, 48],
  WORK: [204, 48],
};
const BODY = "M100 10 C128 42 142 84 142 124 L142 252 L58 252 L58 124 C58 84 72 42 100 10 Z";

// A rocket that fills up as the business side gets built. Bottom to top: the
// work (the engine), money, meetings, awareness (the nose): the order it's
// built in. `counts` is how many of each part's four pieces are in place;
// `ghost` is where it could be, drawn lighter behind.
export function RocketGauge({
  counts,
  ghost,
  totals,
  lit = false,
  className = "",
  title,
}: {
  counts: PartCounts;
  ghost?: PartCounts;
  totals?: PartCounts; // pieces per part that fit this business (four unless some were taken off)
  lit?: boolean; // engines on
  className?: string;
  title?: string;
}) {
  const id = useId();
  const frac = (n: number, of = 4) => Math.max(0, Math.min(1, n / Math.max(1, of)));
  return (
    <svg viewBox="0 0 200 330" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <clipPath id={`${id}-body`}>
          <path d={BODY} />
        </clipPath>
      </defs>

      {/* flame */}
      <g className={lit ? "animate-flame" : undefined} style={{ opacity: lit ? 1 : 0.18, transition: "opacity 0.5s ease" }}>
        <path
          d="M100 268 C84 282 80 304 90 326 C94 314 97 309 100 306 C103 309 106 314 110 326 C120 304 116 282 100 268 Z"
          fill="var(--accent)"
          stroke="var(--ink)"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </g>

      {/* fins */}
      <path d="M58 190 C30 202 18 236 22 276 C38 262 50 256 60 252 Z" fill="var(--blue)" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M142 190 C170 202 182 236 178 276 C162 262 150 256 140 252 Z" fill="var(--blue)" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" />

      {/* the four parts */}
      <g clipPath={`url(#${id}-body)`}>
        <rect x="50" y="0" width="100" height="260" fill="var(--card2)" />
        {PARTS.map(({ key }) => {
          const [top, h] = BAND[key];
          return (
            <g key={key}>
              {ghost && (
                <rect
                  x="50"
                  y={top}
                  width="100"
                  height={h}
                  className="gauge-fill"
                  style={{ transform: `scaleY(${frac(ghost[key], totals?.[key])})` }}
                  fill="var(--accent)"
                  opacity="0.3"
                />
              )}
              <rect
                x="50"
                y={top}
                width="100"
                height={h}
                className="gauge-fill"
                style={{ transform: `scaleY(${frac(counts[key], totals?.[key])})` }}
                fill="var(--accent)"
              />
            </g>
          );
        })}
        {/* part lines */}
        {[108, 156, 204].map((y) => (
          <line key={y} x1="50" x2="150" y1={y} y2={y} stroke="var(--ink)" strokeWidth="3" />
        ))}
      </g>

      <path d={BODY} fill="none" stroke="var(--ink)" strokeWidth="6" strokeLinejoin="round" />
      {/* window */}
      <circle cx="100" cy="76" r="13" fill="var(--paper)" stroke="var(--ink)" strokeWidth="5" />
      {/* exhaust collar */}
      <path d="M78 252 L122 252 L116 270 L84 270 Z" fill="var(--accent2)" stroke="var(--ink)" strokeWidth="4.5" strokeLinejoin="round" />
    </svg>
  );
}

// The same four parts as words: top of the rocket first, so the list lines up
// with the drawing next to it.
export function PartList({
  counts,
  ghost,
  totals,
  className = "",
}: {
  counts: PartCounts;
  ghost?: PartCounts;
  totals?: PartCounts;
  className?: string;
}) {
  return (
    <ul className={`space-y-2.5 ${className}`}>
      {[...PARTS].reverse().map((p) => {
        const n = counts[p.key];
        const of = totals?.[p.key] ?? 4;
        const later = ghost?.[p.key];
        return (
          <li key={p.key}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-display text-[1.02rem] font-bold text-ink">{p.name}</span>
              <span className="font-mono text-xs text-sub">
                {n} of {of}
                {later !== undefined && later > n ? ` → ${later}` : ""}
              </span>
            </div>
            <div className="mt-1 flex gap-1" aria-hidden>
              {Array.from({ length: of }, (_, i) => i).map((i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${
                    i < n ? "bg-accent" : later !== undefined && i < later ? "bg-accent/35" : "bg-ink/15"
                  }`}
                />
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
