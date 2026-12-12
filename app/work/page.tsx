import Link from "next/link";
import type { Metadata } from "next";
import { PublicShell, SampleFlag } from "@/components/PublicShell";
import { Reveal } from "@/components/Reveal";
import { CaseCard } from "@/components/CaseCard";
import { Underline } from "@/components/Sketch";
import { NICHES } from "@/lib/content";

export const metadata: Metadata = {
  title: "Case studies · Messy Launch",
  description: "Example Messy Launches for every kind of business we work with.",
};

export default function WorkPage() {
  return (
    <PublicShell>
      <section className="paper-ruled">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <Reveal>
            <p className="hand text-2xl text-blue">real plans for real kinds of businesses 📓</p>
            <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight">
              <span className="relative inline-block">
                Case studies
                <Underline className="absolute -bottom-2 left-0 h-4 w-full" />
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-sub">
              Week-by-week examples of what a Messy Launch looks like, from detailers to dealerships. Jump to your
              world below.
            </p>
            <div className="mt-4">
              <SampleFlag>Illustrative examples while real launches get written up</SampleFlag>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {NICHES.map((n) => (
                <a key={n.slug} href={`#${n.slug}`} className="chip !text-sm hover:border-ink/60">
                  {n.emoji} {n.short}
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-16 px-6 py-16">
        {NICHES.map((n) => (
          <section key={n.slug} id={n.slug} className="scroll-mt-24">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className="font-display text-3xl font-extrabold">
                  {n.emoji} {n.name}
                </h2>
                <Link href={`/niches/${n.slug}`} className="hand text-xl text-accent">
                  see the {n.short.toLowerCase()} profile →
                </Link>
              </div>
            </Reveal>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {n.cases.map((cs, i) => (
                <Reveal key={cs.slug} delay={i * 100}>
                  <CaseCard niche={n} cs={cs} i={i} />
                </Reveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </PublicShell>
  );
}
