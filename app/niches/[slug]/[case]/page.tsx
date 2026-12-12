import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublicShell, SampleFlag } from "@/components/PublicShell";
import { Reveal } from "@/components/Reveal";
import { Underline, Arrow, Note, Check } from "@/components/Sketch";
import { PassCta } from "@/components/LaunchPass";
import { NICHES, getCase, SPRINTS, TONE_VAR } from "@/lib/content";

export function generateStaticParams() {
  return NICHES.flatMap((n) => n.cases.map((c) => ({ slug: n.slug, case: c.slug })));
}

type Params = { params: Promise<{ slug: string; case: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, case: c } = await params;
  const found = getCase(slug, c);
  return found ? { title: `${found.cs.name} · example Messy Launch`, description: found.cs.kind } : {};
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug, case: c } = await params;
  const found = getCase(slug, c);
  if (!found) notFound();
  const { niche: n, cs } = found;
  const tone = TONE_VAR[n.tone];
  const other = n.cases.find((x) => x.slug !== cs.slug);

  return (
    <PublicShell>
      <section className="paper-ruled">
        <div className="mx-auto max-w-5xl px-6 pb-14 pt-12">
          <Reveal>
            <Link href={`/niches/${n.slug}`} className="hand text-xl text-faint hover:text-ink">
              ← {n.emoji} {n.name}
            </Link>
            <div className="mt-4">
              <SampleFlag>Illustrative example launch</SampleFlag>
            </div>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-tight tracking-tight">
              <span className="relative inline-block">
                {cs.name}
                <Underline className="absolute -bottom-2 left-0 h-4 w-full" color={tone} />
              </span>
            </h1>
            <p className="mt-4 text-xl text-sub">{cs.kind}</p>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
            <Reveal>
              <div className="sketch h-full p-7" style={{ "--sk": tone } as React.CSSProperties}>
                <p className="hand text-2xl text-faint">where they started</p>
                <p className="mt-2 text-lg leading-relaxed">{cs.startingPoint}</p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="sketch h-full p-7 [--sk:var(--err)]">
                <p className="hand text-2xl text-err">the messy part</p>
                <ul className="mt-2 space-y-2 text-sm text-sub">
                  {cs.messy.map((m) => (
                    <li key={m}>✗ {m}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- week by week ---------- */}
      <section className="border-y-2 border-dashed border-line bg-card/50">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <Reveal>
            <p className="eyebrow">The launch plan</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight">What the 8 weeks look like</h2>
          </Reveal>
          <ol className="relative mt-10 space-y-8 border-l-[3px] border-dashed border-ink/40 pl-8">
            {SPRINTS.map((s, i) => (
              <li key={s.no} className="relative">
                <Reveal delay={i * 80}>
                  <span
                    className="absolute -left-[3.05rem] top-0 grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink bg-card text-xl"
                    style={{ boxShadow: `3px 3px 0 0 ${tone}` }}
                  >
                    {s.doodle}
                  </span>
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.25em] text-faint">{s.weeks}</p>
                  <p className="font-display text-2xl font-extrabold">{s.title}</p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                    {cs.plan[s.no].map((b) => (
                      <li key={b} className="rounded-xl border-2 border-line bg-card p-3 text-sm text-sub">
                        {b}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- build / their job / videos ---------- */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          <Reveal>
            <div className="sketch h-full p-6 [--sk:var(--accent)]">
              <p className="hand text-2xl text-accent">what we build</p>
              <ul className="mt-3 space-y-2 text-sm">
                {cs.build.map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0" /> {b}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="sketch h-full p-6 [--sk:var(--blue)]">
              <p className="hand text-2xl text-blue">their homework</p>
              <ul className="mt-3 space-y-2 text-sm text-sub">
                {cs.theirJob.map((b) => (
                  <li key={b}>☐ {b}</li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={200}>
            <div className="sketch h-full p-6 [--sk:var(--pop)]">
              <p className="hand text-2xl text-pop">only the videos they need</p>
              <p className="mt-1 text-xs text-faint">from the full course, picked for this launch:</p>
              <ul className="mt-3 space-y-2 text-sm text-sub">
                {cs.watch.map((b) => (
                  <li key={b}>▶ {b}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="mt-10 flex flex-wrap items-center gap-4 rounded-2xl border-2 border-dashed border-ink/40 bg-card p-6">
            <p className="font-display text-lg font-extrabold">What we&apos;d keep score on:</p>
            {cs.measure.map((m) => (
              <span key={m} className="chip !text-sm">
                📈 {m}
              </span>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="paper-ruled border-t-2 border-dashed border-line">
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <Reveal>
            <div className="relative inline-block">
              <Note className="rotate-[2deg]">This could be your plan. We just swap in YOUR business! ✏️</Note>
              <Arrow className="absolute -bottom-14 left-1/2 hidden h-14 w-24 sm:block" />
            </div>
            <div className="mt-16 flex flex-wrap justify-center gap-3">
              <PassCta />
              <Link href={`/go/${n.slug}`} className="btn btn-ghost">
                Apply for {n.short}
              </Link>
            </div>
            {other && (
              <p className="mt-8 text-sm text-faint">
                Next example:{" "}
                <Link href={`/niches/${n.slug}/${other.slug}`} className="font-semibold text-accent underline">
                  {other.name}
                </Link>
              </p>
            )}
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
