// The drawings a clip can show. Each is one small SVG, drawn in marker lines
// with the site's own colours (app/globals.css → .clip-art), and animated
// with CSS only, so a paused clip or reduced motion simply shows it finished.

import type { Art } from "@/lib/clips";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

function Pile() {
  const bits: [number, number, number, number][] = [
    [40, 34, 62, -14],
    [118, 22, 54, 9],
    [196, 40, 66, -6],
    [70, 92, 58, 12],
    [150, 84, 70, -10],
    [232, 100, 52, 16],
    [104, 130, 48, -18],
  ];
  return (
    <>
      {bits.map(([x, y, w, r], i) => (
        <g key={i} transform={`rotate(${r} ${x + w / 2} ${y + 14})`}>
          <g className="pop" style={d(i * 0.12)}>
            <g className="wob" style={d(i * 0.3)}>
              <rect className="paper" x={x} y={y} width={w} height={30} rx={4} />
              <path className="on-paper" d={`M${x + 8} ${y + 11} h${w - 20} M${x + 8} ${y + 20} h${w - 32}`} />
            </g>
          </g>
        </g>
      ))}
      <text x="270" y="60" fontSize="34" className="hot-t pop" style={d(1)}>
        ?
      </text>
    </>
  );
}

function Tap() {
  return (
    <>
      <g opacity="0.45">
        <rect className="paper" x="24" y="30" width="74" height="34" rx="4" transform="rotate(-8 61 47)" />
        <rect className="paper" x="30" y="118" width="70" height="34" rx="4" transform="rotate(7 65 135)" />
      </g>
      <g className="pop">
        <rect className="paper" x="20" y="72" width="96" height="40" rx="5" />
        <path className="on-paper" d="M32 87 h66 M32 99 h44" />
      </g>
      <circle className="ink hot draw" pathLength={1} cx="68" cy="92" r="44" style={d(0.5)} />
      <path className="ink draw" pathLength={1} d="M126 92 C 150 78, 168 78, 186 90 M176 80 l11 10 l-13 8" style={d(1.1)} />
      <g className="pop" style={d(1.7)}>
        <rect className="paper" x="196" y="50" width="104" height="84" rx="6" transform="rotate(-2 248 92)" />
        <rect className="fill-warm" x="226" y="42" width="44" height="12" opacity="0.8" transform="rotate(-4 248 48)" />
        <text className="hand" x="212" y="84" fontSize="20">
          Move one
        </text>
        <path className="on-paper" d="M212 98 h70 M212 110 h52" />
      </g>
    </>
  );
}

function Page() {
  const q: [number, number][] = [
    [84, 34],
    [164, 34],
    [84, 96],
    [164, 96],
  ];
  return (
    <>
      <g className="pop">
        <rect className="paper" x="70" y="14" width="180" height="152" rx="7" transform="rotate(-1.5 160 90)" />
      </g>
      {q.map(([x, y], i) => (
        <g key={i}>
          <rect className="on-paper draw" pathLength={1} x={x} y={y} width="72" height="54" rx="5" style={d(0.4 + i * 0.25)} opacity="0.5" />
          <path
            className="on-paper draw"
            pathLength={1}
            d={`M${x + 8} ${y + 16} h54 M${x + 8} ${y + 28} h40 M${x + 8} ${y + 40} h48`}
            style={d(1.4 + i * 0.55)}
            stroke={i === 0 ? "var(--accent)" : undefined}
          />
        </g>
      ))}
    </>
  );
}

function Raise() {
  // the same job three ways: what it costs, what you keep
  return (
    <>
      <path className="ink" d="M24 150 h272" opacity="0.4" />
      {/* cost */}
      <g className="pop">
        <rect className="fill-ink" x="40" y="70" width="52" height="80" rx="4" opacity="0.35" />
        <text x="66" y="62" fontSize="17" textAnchor="middle">
          $80
        </text>
        <text x="66" y="168" fontSize="11" textAnchor="middle" opacity="0.7">
          it costs
        </text>
      </g>
      {/* $100 */}
      <g className="pop" style={d(0.9)}>
        <rect className="fill-ink" x="134" y="70" width="52" height="80" rx="4" opacity="0.35" />
        <rect className="fill-hot" x="134" y="50" width="52" height="20" rx="4" />
        <text x="160" y="42" fontSize="17" textAnchor="middle">
          $100
        </text>
        <text x="160" y="168" fontSize="11" textAnchor="middle" opacity="0.7">
          keep $20
        </text>
      </g>
      {/* $120 */}
      <g className="pop" style={d(2.4)}>
        <rect className="fill-ink" x="228" y="70" width="52" height="80" rx="4" opacity="0.35" />
        <rect className="fill-hot" x="228" y="30" width="52" height="40" rx="4" />
        <text x="254" y="22" fontSize="17" textAnchor="middle" className="hot-t">
          $120
        </text>
        <text x="254" y="168" fontSize="11" textAnchor="middle" className="hot-t">
          keep $40
        </text>
      </g>
      <path className="ink hot draw" pathLength={1} d="M192 46 C 204 34, 212 30, 222 30 M214 24 l9 6 l-9 7" style={d(3)} />
    </>
  );
}

function Send() {
  return (
    <>
      <rect className="ink draw" pathLength={1} x="112" y="12" width="96" height="156" rx="14" />
      <path className="ink" d="M146 24 h28" opacity="0.5" />
      <g className="pop" style={d(0.8)}>
        <rect className="paper" x="124" y="44" width="62" height="30" rx="9" />
        <path className="on-paper" d="M134 55 h40 M134 64 h26" />
      </g>
      <g className="pop" style={d(1.7)}>
        <rect className="fill-hot" x="136" y="86" width="60" height="38" rx="10" />
        <path className="on-paper" d="M146 99 h38 M146 110 h26" stroke="var(--accent-ink)" />
      </g>
      <path className="ink hot draw" pathLength={1} d="M226 96 l14 14 l28 -34" style={d(2.6)} strokeWidth="5" />
      <text x="247" y="136" fontSize="13" textAnchor="middle" className="pop" style={d(3)}>
        sent
      </text>
    </>
  );
}

function Weeks() {
  const names = ["work", "money", "meetings", "aware", "launch", "launch"];
  return (
    <>
      {names.map((n, i) => {
        const x = 16 + i * 49;
        return (
          <g key={i}>
            <rect
              className={`ink draw ${i > 3 ? "hot" : ""}`}
              pathLength={1}
              x={x}
              y="56"
              width="42"
              height="46"
              rx="6"
              style={d(i * 0.18)}
            />
            <path className="ink hot draw" pathLength={1} d={`M${x + 11} 80 l8 8 l14 -18`} style={d(1.3 + i * 0.45)} strokeWidth="4" />
            <text x={x + 21} y="46" fontSize="13" textAnchor="middle" opacity="0.75">
              {i + 1}
            </text>
            <text x={x + 21} y="120" fontSize="9.5" textAnchor="middle" opacity="0.75">
              {n}
            </text>
          </g>
        );
      })}
      <path className="ink hot draw" pathLength={1} d="M212 132 h92" style={d(3.6)} />
      <text x="258" y="150" fontSize="11" textAnchor="middle" className="hot-t pop" style={d(3.8)}>
        two-week launch
      </text>
    </>
  );
}

function Roads() {
  return (
    <>
      <circle className="fill-ink" cx="36" cy="112" r="7" />
      <text x="36" y="138" fontSize="11" textAnchor="middle" opacity="0.75">
        today
      </text>
      {/* nothing changes: round and round */}
      <path
        className="ink draw"
        pathLength={1}
        d="M44 114 C 90 124, 120 150, 150 140 S 170 108, 146 112 S 150 152, 200 144 S 250 138, 292 142"
        strokeDasharray="0.02 0.02"
        opacity="0.55"
        style={d(0.3)}
      />
      <text x="286" y="162" fontSize="11" textAnchor="end" opacity="0.7" className="pop" style={d(1.4)}>
        same weeks
      </text>
      {/* one move a week: six steps up */}
      <path
        className="ink hot draw"
        pathLength={1}
        d="M44 108 h30 v-13 h30 v-13 h30 v-13 h30 v-13 h30 v-13 h30 v-13 h44"
        strokeWidth="4"
        style={d(1.6)}
      />
      <g className="pop" style={d(2.7)}>
        <path className="fill-hot" d="M284 12 l5 11 l12 1.5 l-9 8.5 l2.5 12 l-10.5 -6 l-10.5 6 l2.5 -12 l-9 -8.5 l12 -1.5 z" />
      </g>
      <text x="150" y="40" fontSize="12" textAnchor="middle" className="hot-t pop" style={d(2.2)}>
        one move a week
      </text>
    </>
  );
}

function Rocket() {
  return (
    <>
      <path className="ink" d="M40 160 h240" opacity="0.4" />
      <g className="rise">
        <path className="paper" d="M160 34 C 182 58, 186 96, 180 128 H140 C 134 96, 138 58, 160 34 Z" />
        <circle className="fill-hot" cx="160" cy="82" r="10" />
        <path className="fill-warm" d="M140 112 l-18 26 h20 z M180 112 l18 26 h-20 z" />
        <path className="fill-hot wob" d="M148 130 h24 l-12 30 z" />
      </g>
    </>
  );
}

const ART: Record<Art, () => React.ReactNode> = { pile: Pile, tap: Tap, page: Page, raise: Raise, send: Send, weeks: Weeks, roads: Roads, rocket: Rocket };

export function ClipArt({ art }: { art: Art }) {
  const Draw = ART[art];
  return (
    <svg className="clip-art" viewBox="0 0 320 180" role="img" aria-hidden>
      <Draw />
    </svg>
  );
}
