// The four AI helpers, drawn: a scrap-of-paper face each, told apart by one
// thing they wear. Token colours only, so they sit in both themes.

import type { Part } from "@/lib/board";

const TILT: Record<Part, number> = { WORK: -4, MONEY: 3, MEETINGS: -2, AWARENESS: 5 };

export function Face({ who, size = 44 }: { who: Part; size?: number }) {
  const ink = "var(--scrap-ink)";
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className="shrink-0">
      <g transform={`rotate(${TILT[who]} 24 26)`}>
        <rect x="7" y="10" width="34" height="32" rx="9" fill="var(--scrap)" stroke={ink} strokeWidth="2" />
        <circle cx="18.5" cy="25" r="2.1" fill={ink} />
        <circle cx="29.5" cy="25" r="2.1" fill={ink} />
        <path d="M18.5 33 q5.5 4.5 11 0" stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* Bench: a work cap */}
        {who === "WORK" && (
          <>
            <path d="M7 17 v-1 a17 9 0 0 1 34 0 v1 z" fill="var(--accent)" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
            <path d="M31 17 h13" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
        {/* Till: round glasses */}
        {who === "MONEY" && (
          <>
            <circle cx="18.5" cy="25" r="5.2" fill="none" stroke="var(--accent)" strokeWidth="2.2" />
            <circle cx="29.5" cy="25" r="5.2" fill="none" stroke="var(--accent)" strokeWidth="2.2" />
            <path d="M23.7 25 h0.6" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M20 14 h8" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {/* Desk: a headset */}
        {who === "MEETINGS" && (
          <>
            <path d="M9 24 v-4 a15 13 0 0 1 30 0 v4" fill="none" stroke="var(--blue)" strokeWidth="2.6" strokeLinecap="round" />
            <rect x="4.5" y="22" width="6" height="9" rx="2.5" fill="var(--blue)" stroke={ink} strokeWidth="1.6" />
            <path d="M7.5 31 q1 8 11 6.5" fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
        {/* Scout: a flag on a stick */}
        {who === "AWARENESS" && (
          <>
            <path d="M35 11 v-9" stroke={ink} strokeWidth="2" strokeLinecap="round" />
            <path d="M35 2 l9 3.2 -9 3.2 z" fill="var(--accent)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M14 20 l5 1.5 M34 20 l-5 1.5" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}
