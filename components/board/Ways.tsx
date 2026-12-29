import Link from "next/link";
import { SITE } from "@/lib/site";

// The same plan, two ways. Prices come from Mission Control; an empty one
// simply isn't shown.
export function Ways({ kit, coachPrice }: { kit: { open: boolean; price: string }; coachPrice: string }) {
  const { coach, solo } = SITE.ways;
  return (
    <div>
      <p className="eyebrow">{SITE.ways.eyebrow}</p>
      <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">
        {SITE.ways.title}
      </h2>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="card flex flex-col border-2 !border-accent p-6 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-display text-3xl font-extrabold tracking-tight text-ink">{coach.name}</h3>
            {coachPrice && <p className="font-display text-xl font-bold text-accent">{coachPrice}</p>}
          </div>
          <p className="mt-3 leading-relaxed text-sub">{coach.line}</p>
          <ul className="mt-5 space-y-2 text-[0.98rem] text-ink">
            {coach.points.map((p) => (
              <li key={p} className="flex gap-2.5">
                <span className="font-extrabold text-accent" aria-hidden>
                  ✓
                </span>
                {p}
              </li>
            ))}
          </ul>
          <Link href="/start" className="btn btn-primary btn-big mt-7 justify-center sm:self-start">
            {coach.cta} <span aria-hidden>→</span>
          </Link>
        </div>
        <div className="card flex flex-col p-6 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-display text-3xl font-extrabold tracking-tight text-ink">{solo.name}</h3>
            <p className={`font-display text-xl font-bold ${kit.open ? "text-accent" : "text-faint"}`}>{kit.open ? kit.price : solo.closed}</p>
          </div>
          <p className="mt-3 leading-relaxed text-sub">{solo.line}</p>
          <ul className="mt-5 space-y-2 text-[0.98rem] text-ink">
            {solo.points.map((p) => (
              <li key={p} className="flex gap-2.5">
                <span className="font-extrabold text-accent" aria-hidden>
                  ✓
                </span>
                {p}
              </li>
            ))}
          </ul>
          <Link href="/kit" className="btn btn-ghost btn-big mt-7 justify-center sm:self-start">
            {solo.cta} <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
      <p className="mt-6 max-w-3xl text-[1.02rem] leading-relaxed text-sub">{SITE.ways.fine}</p>
    </div>
  );
}
