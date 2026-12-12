import Link from "next/link";
import type { CaseStudy, Niche } from "@/lib/content";
import { TONE_VAR } from "@/lib/content";

export function CaseCard({ niche, cs, i = 0 }: { niche: Niche; cs: CaseStudy; i?: number }) {
  return (
    <Link
      href={`/niches/${niche.slug}/${cs.slug}`}
      className={`sketch flex h-full flex-col p-6 ${i % 2 ? "tilt-r" : "tilt-l"}`}
      style={{ "--sk": TONE_VAR[niche.tone] } as React.CSSProperties}
    >
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.25em] text-faint">
        {niche.emoji} {niche.name} · example launch
      </p>
      <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight">{cs.name}</h3>
      <p className="mt-1 text-sm text-sub">{cs.kind}</p>
      <p className="mt-4 border-l-4 border-accent/50 pl-3 text-sm italic text-sub">&ldquo;{cs.startingPoint}&rdquo;</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {cs.build.slice(0, 4).map((b) => (
          <span key={b} className="chip">
            {b}
          </span>
        ))}
      </div>
      <p className="hand mt-auto pt-5 text-xl text-accent">see the whole launch plan →</p>
    </Link>
  );
}
