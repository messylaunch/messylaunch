import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublicShell, SampleFlag } from "@/components/PublicShell";
import { Reveal } from "@/components/Reveal";
import { FunnelForm } from "@/components/FunnelForm";
import { Underline, Arrow, Check, Note, Star } from "@/components/Sketch";
import { LogoMark } from "@/components/Logo";
import { NICHES, getNiche, OFFER, SPRINTS, HIGHLIGHTS, HIGHLIGHTS_ARE_REAL, TONE_VAR, nicheArt } from "@/lib/content";

// Funnel page: "Apply for your Messy Launch" for one niche. No nav, one job.
// Share links like /go/auto-detailing in bios, DMs, and ads.

export function generateStaticParams() {
  return NICHES.map((n) => ({ niche: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ niche: string }> }): Promise<Metadata> {
  const { niche } = await params;
  const n = getNiche(niche);
  return n ? { title: `${n.funnel.applyHeadline} · Messy Launch`, description: n.funnel.applySub } : {};
}

export default async function ApplyFunnel({ params }: { params: Promise<{ niche: string }> }) {
  const { niche } = await params;
  const n = getNiche(niche);
  if (!n) notFound();
  const tone = TONE_VAR[n.tone];
  const art = nicheArt(n.slug);
  const stats = HIGHLIGHTS[n.slug] ?? [];

  return (
    <PublicShell nav={false}>
      <div id="top" className="paper-ruled" style={{ "--mk": tone, "--sk": tone } as React.CSSProperties}>
        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold">
            <LogoMark size={32} /> Messy Launch
          </Link>
          <span className="hand text-xl text-faint">for {n.name.toLowerCase()} {n.emoji}</span>
        </header>

        <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-16 pt-6 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <p className="hand text-2xl text-sub">hey {n.short.toLowerCase()}! 👋</p>
            <h1 className="mt-2 font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              <span className="relative inline-block">
                {n.funnel.applyHeadline}
                <Underline className="absolute -bottom-3 left-0 h-4 w-full" color={tone} />
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-sub">{n.funnel.applySub}</p>

            {art && (
              <div className="sketch tilt-l tape relative mt-8 max-w-md overflow-hidden p-2">
                <Image src={art} alt={`${n.name} sketch`} width={800} height={600} className="rounded-xl" />
              </div>
            )}

            <ul className="mt-8 space-y-3">
              {n.firstWins.map((w, i) => (
                <li key={w} className="flex items-start gap-3 text-lg">
                  <Check className="mt-1 h-6 w-6 shrink-0" color={tone} delay={i * 0.2} />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={150}>
            <div className="lg:sticky lg:top-8">
              <div className="relative">
                <Arrow className="absolute -left-20 top-6 hidden h-16 w-24 -rotate-12 lg:block" color={tone} />
                <FunnelForm mode="apply" niche={n.slug} nicheName={n.name} />
              </div>
              <p className="mt-4 text-center text-sm text-faint">
                {OFFER.price} one time · {OFFER.length} · no income guarantees, just the real work
              </p>
            </div>
          </Reveal>
        </section>
      </div>

      {stats.length > 0 && (
        <section className="border-y-2 border-dashed border-ink/20 bg-card/60">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-3xl font-extrabold">What a launch like this can look like</h2>
              {!HIGHLIGHTS_ARE_REAL && <SampleFlag>Sample numbers</SampleFlag>}
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {stats.map((s, i) => (
                <Reveal key={s.label} delay={i * 100}>
                  <div className={`sketch p-6 ${i % 2 ? "tilt-r" : "tilt-l"}`}>
                    <p className="font-display text-5xl font-extrabold">{s.stat}</p>
                    <p className="mt-2 text-sub">{s.label}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-3xl font-extrabold">Your 8 weeks, in 4 little sprints</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-4">
          {SPRINTS.map((s, i) => (
            <Reveal key={s.no} delay={i * 100}>
              <div className="sketch h-full p-5">
                <p className="text-3xl">{s.doodle}</p>
                <p className="mt-2 font-mono text-xs uppercase tracking-widest text-faint">{s.weeks}</p>
                <p className="mt-1 font-display text-xl font-extrabold">{s.title}</p>
                <p className="mt-2 text-sm text-sub">{s.promise}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-2">
          <div className="sketch p-7">
            <p className="hand text-2xl text-sub">what you get</p>
            <ul className="mt-3 space-y-2">
              {OFFER.includes.map((x) => (
                <li key={x} className="flex gap-2">
                  <Star className="mt-1 h-4 w-4 shrink-0" color={tone} on /> {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <Note className="tilt-r" color={tone}>
              <p className="text-2xl">our promises 🤞</p>
              <ul className="mt-2 space-y-1 text-xl">
                {OFFER.promises.map((p) => (
                  <li key={p}>• {p}</li>
                ))}
              </ul>
            </Note>
          </div>
        </div>

        <div className="mt-14 text-center">
          <a href="#top" className="btn btn-primary">
            Apply for my Messy Launch 🚀
          </a>
          <p className="mt-3 text-sm text-faint">
            Not ready yet?{" "}
            <Link href={`/go/${n.slug}/checklist`} className="underline">
              Grab the free checklist first
            </Link>
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
