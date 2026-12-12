import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublicShell, SampleFlag } from "@/components/PublicShell";
import { Reveal } from "@/components/Reveal";
import { CaseCard } from "@/components/CaseCard";
import { Underline, CircleMark, Note } from "@/components/Sketch";
import { LaunchPassCard, PassCta } from "@/components/LaunchPass";
import { NICHES, getNiche, SPRINTS, HIGHLIGHTS, HIGHLIGHTS_ARE_REAL, TONE_VAR, nicheArt } from "@/lib/content";

export function generateStaticParams() {
  return NICHES.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const n = getNiche(slug);
  return n ? { title: `${n.name} · Messy Launch`, description: n.hook } : {};
}

export default async function NichePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = getNiche(slug);
  if (!n) notFound();
  const tone = TONE_VAR[n.tone];
  const highlights = HIGHLIGHTS[n.slug] ?? [];

  return (
    <PublicShell>
      {/* ---------- profile header ---------- */}
      <section className="paper-ruled" style={{ "--mk": tone } as React.CSSProperties}>
        <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-16 pt-12 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <Link href="/niches" className="hand text-xl text-faint hover:text-ink">
              ← all niches
            </Link>
            <div className="mt-4 flex items-center gap-4">
              <span className="animate-wiggle text-6xl">{n.emoji}</span>
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-faint">Niche profile</p>
            </div>
            <h1 className="mt-3 font-display text-5xl font-extrabold leading-[1.05] tracking-tight">
              <span className="relative inline-block">
                {n.name}
                <Underline className="absolute -bottom-2 left-0 h-4 w-full" color={tone} />
              </span>
            </h1>
            <p className="mt-6 text-2xl font-semibold leading-snug">{n.hook}</p>
            <p className="mt-4 max-w-xl leading-relaxed text-sub">
              <span className="font-semibold text-ink">Who this is for:</span> {n.who}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/go/${n.slug}`} className="btn btn-primary">
                Apply for my Messy Launch 🚀
              </Link>
              <Link href={`/go/${n.slug}/checklist`} className="btn btn-ghost">
                Free checklist ✏️
              </Link>
            </div>
          </Reveal>
          <Reveal delay={150}>
            {nicheArt(n.slug) && (
              <div className="sketch tilt-r tape relative mb-8 overflow-hidden p-2">
                <Image src={nicheArt(n.slug)!} alt={`${n.name} sketch`} width={800} height={600} priority className="rounded-xl" />
              </div>
            )}
            <LaunchPassCard defaultNiche={n.slug} />
          </Reveal>
        </div>
      </section>

      {/* ---------- what it can look like (sample numbers) ---------- */}
      {highlights.length > 0 && (
        <section className="border-y-2 border-dashed border-line bg-card/60">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <Reveal>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-3xl font-extrabold tracking-tight">What a Messy Launch can look like</h2>
                {!HIGHLIGHTS_ARE_REAL && <SampleFlag>Sample numbers</SampleFlag>}
              </div>
            </Reveal>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {highlights.map((h, i) => (
                <Reveal key={h.label} delay={i * 110}>
                  <div className="sketch h-full p-6 text-center" style={{ "--sk": tone } as React.CSSProperties}>
                    <p className="relative inline-block font-display text-5xl font-extrabold" style={{ color: tone }}>
                      {h.stat}
                      <CircleMark
                        className="absolute -inset-x-5 -inset-y-3 h-[calc(100%+1.5rem)] w-[calc(100%+2.5rem)]"
                        color="var(--ink)"
                        width={2}
                        delay={0.4 + i * 0.2}
                      />
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-sub">{h.label}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- the messes + first wins ---------- */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-8 md:grid-cols-2">
          <Reveal>
            <div className="sketch h-full p-7 [--sk:var(--err)]">
              <p className="hand text-3xl text-err">the mess 😵‍💫</p>
              <p className="mt-1 text-sm text-faint">What we see all the time in {n.name.toLowerCase()}:</p>
              <ul className="mt-4 space-y-3">
                {n.messy.map((m) => (
                  <li key={m} className="flex gap-3">
                    <span className="hand text-2xl leading-none text-err">✗</span>
                    <span className="text-sub">{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="sketch h-full p-7 [--sk:var(--ok)]">
              <p className="hand text-3xl text-ok">the first wins 🎉</p>
              <p className="mt-1 text-sm text-faint">What we go after in the first few weeks:</p>
              <ul className="mt-4 space-y-3">
                {n.firstWins.map((m) => (
                  <li key={m} className="flex gap-3">
                    <span className="hand text-2xl leading-none text-ok">✓</span>
                    <span className="text-sub">{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- what we build ---------- */}
      <section className="border-y-2 border-dashed border-line bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <Reveal>
            <p className="eyebrow">Your launch kit</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight">What we build together</h2>
          </Reveal>
          <div className="mt-8 flex flex-wrap gap-4">
            {n.build.map((b, i) => (
              <Reveal key={b} delay={i * 70}>
                <span
                  className="sketch inline-block px-5 py-3 font-display font-bold"
                  style={{ "--sk": tone, transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` } as React.CSSProperties}
                >
                  {b}
                </span>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {SPRINTS.map((s, i) => (
              <Reveal key={s.no} delay={i * 90}>
                <div className="h-full rounded-2xl border-2 border-dashed border-ink/40 bg-card p-5">
                  <p className="text-3xl">{s.doodle}</p>
                  <p className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.25em] text-faint">{s.weeks}</p>
                  <p className="font-display text-lg font-extrabold">{s.title}</p>
                  <p className="mt-1 text-sm text-sub">{s.promise}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- case studies ---------- */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <Reveal>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-3xl font-extrabold tracking-tight">Example launches in {n.name}</h2>
            <SampleFlag>Illustrative examples</SampleFlag>
          </div>
          <p className="mt-2 max-w-2xl text-sub">
            Every business is different, so here&apos;s what a Messy Launch could look like for a couple of businesses
            like yours, week by week.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {n.cases.map((cs, i) => (
            <Reveal key={cs.slug} delay={i * 120}>
              <CaseCard niche={n} cs={cs} i={i} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="paper-ruled border-t-2 border-dashed border-line">
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <Reveal>
            <Note className="rotate-[-2deg]">{n.funnel.magnet}: free!</Note>
            <h2 className="mt-6 font-display text-4xl font-extrabold tracking-tight">{n.funnel.applyHeadline}</h2>
            <p className="mx-auto mt-4 max-w-xl text-sub">{n.funnel.applySub}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <PassCta />
              <Link href={`/go/${n.slug}/checklist`} className="btn btn-ghost">
                Get the free checklist
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
