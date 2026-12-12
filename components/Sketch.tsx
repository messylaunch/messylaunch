// Hand-drawn doodles for the sketchbook look. Every stroke uses pathLength=1 +
// .sk-draw so it draws itself once an ancestor gets `.is-in` (see <Reveal>)
// or when `on` is passed. All decorative: aria-hidden.

type P = { className?: string; color?: string; on?: boolean; delay?: number; width?: number };

const stroke = (color = "var(--accent)", w = 4) => ({
  fill: "none",
  stroke: color,
  strokeWidth: w,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

const cls = (on?: boolean) => `sk-draw${on ? " on" : ""}`;
const dl = (delay?: number) => (delay !== undefined ? ({ "--d": `${delay}s` } as React.CSSProperties) : undefined);

export function Underline({ className = "", color, on, delay, width = 4 }: P) {
  return (
    <svg viewBox="0 0 300 24" preserveAspectRatio="none" className={`pointer-events-none ${className}`} aria-hidden>
      <path
        pathLength={1}
        className={cls(on)}
        style={dl(delay)}
        {...stroke(color, width)}
        d="M4 16 C 60 6, 120 20, 180 11 S 270 8, 296 14"
      />
    </svg>
  );
}

export function CircleMark({ className = "", color, on, delay, width = 3.5 }: P) {
  return (
    <svg viewBox="0 0 200 90" preserveAspectRatio="none" className={`pointer-events-none ${className}`} aria-hidden>
      <path
        pathLength={1}
        className={cls(on)}
        style={dl(delay)}
        {...stroke(color, width)}
        d="M150 10 C 110 0, 30 4, 12 34 C -4 62, 60 86, 120 82 C 180 78, 202 50, 186 28 C 172 10, 120 8, 92 12"
      />
    </svg>
  );
}

export function Arrow({ className = "", color = "var(--ink)", on, delay, width = 3 }: P) {
  return (
    <svg viewBox="0 0 120 80" className={`pointer-events-none ${className}`} aria-hidden>
      <path pathLength={1} className={cls(on)} style={dl(delay)} {...stroke(color, width)} d="M6 10 C 30 60, 70 70, 108 52" />
      <path
        pathLength={1}
        className={cls(on)}
        style={dl((delay ?? 0.15) + 0.8)}
        {...stroke(color, width)}
        d="M92 42 L 110 52 L 94 66"
      />
    </svg>
  );
}

export function Squiggle({ className = "", color, on, delay, width = 3 }: P) {
  return (
    <svg viewBox="0 0 200 30" className={`pointer-events-none ${className}`} aria-hidden>
      <path
        pathLength={1}
        className={cls(on)}
        style={dl(delay)}
        {...stroke(color, width)}
        d="M4 15 Q 16 2, 28 15 T 52 15 T 76 15 T 100 15 T 124 15 T 148 15 T 172 15 T 196 15"
      />
    </svg>
  );
}

export function Star({ className = "", color = "var(--accent2)", on, delay, width = 3 }: P) {
  return (
    <svg viewBox="0 0 60 60" className={`pointer-events-none ${className}`} aria-hidden>
      <path
        pathLength={1}
        className={cls(on)}
        style={dl(delay)}
        {...stroke(color, width)}
        d="M30 4 L 36 22 L 56 23 L 40 35 L 46 54 L 30 43 L 14 54 L 20 35 L 4 23 L 24 22 Z"
      />
    </svg>
  );
}

export function Check({ className = "", color = "var(--ok)", on, delay, width = 5 }: P) {
  return (
    <svg viewBox="0 0 40 40" className={`pointer-events-none ${className}`} aria-hidden>
      <path pathLength={1} className={cls(on)} style={dl(delay)} {...stroke(color, width)} d="M6 22 L 16 32 L 35 7" />
    </svg>
  );
}

// A hand-lettered sticky note.
export function Note({
  children,
  className = "",
  color = "var(--accent2)",
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
}) {
  return (
    <div
      className={`hand relative inline-block px-4 py-3 text-xl leading-tight text-[#2b2113] shadow-[3px_4px_0_0_rgba(0,0,0,0.12)] ${className}`}
      style={{ background: `color-mix(in oklab, ${color} 55%, #fff8e6)` }}
    >
      {children}
    </div>
  );
}
