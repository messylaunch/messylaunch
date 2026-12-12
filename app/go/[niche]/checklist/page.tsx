import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { Reveal } from "@/components/Reveal";
import { FunnelForm } from "@/components/FunnelForm";
import { Underline, Squiggle } from "@/components/Sketch";
import { LogoMark } from "@/components/Logo";
import { NICHES, getNiche, TONE_VAR, nicheArt } from "@/lib/content";

// Lead-magnet funnel: free niche checklist in exchange for an email.
// Share links like /go/food-trucks/checklist.

export function generateStaticParams() {
  return NICHES.map((n) => ({ niche: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ niche: string }> }): Promise<Metadata> {
  const { niche } = await params;
  const n = getNiche(niche);
  return n ? { title: `${n.funnel.magnet} · Messy Launch`, description: n.funnel.magnetPromise } : {};
}

export default async function ChecklistFunnel({ params }: { params: Promise<{ niche: string }> }) {
  const { niche } = await params;
  const n = getNiche(niche);
  if (!n) notFound();
  const tone = TONE_VAR[n.tone];
  const art = nicheArt(n.slug);

  return (
    <PublicShell nav={false}>
      <div className="paper-ruled min-h-screen" style={{ "--mk": tone, "--sk": tone } as React.CSSProperties}>
        <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold">
            <LogoMark size={32} /> Messy Launch
          </Link>
          <span className="hand text-xl text-faint">free for {n.name.toLowerCase()} {n.emoji}</span>
        </header>

        <section className="mx-auto grid max-w-5xl gap-12 px-6 pb-20 pt-6 lg:grid-cols-2">
          <Reveal>
            <p className="inline-block -rotate-2 rounded-md bg-card px-3 py-1 font-mono text-xs uppercase tracking-[0.25em] text-faint shadow-sm">
              Free checklist
            </p>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-[1.05] tracking-tight">
              <span className="marker">{n.funnel.magnet}</span>
            </h1>
            <p className="mt-6 text-xl leading-relaxed text-sub">{n.funnel.magnetPromise}</p>
            <Squiggle className="mt-6 h-6 w-40" color={tone} />
            <ol className="mt-6 space-y-2 text-lg">
              {n.funnel.checklist.slice(0, 3).map((c, i) => (
                <li key={c} className="flex gap-3">
                  <span className="hand text-2xl" style={{ color: tone }}>
                    {i + 1}.
                  </span>
                  {c}
                </li>
              ))}
              <li className="flex gap-3 text-faint">
                <span className="hand text-2xl">+{n.funnel.checklist.length - 3}</span>
                <span className="select-none blur-[3px]">more steps that fill your calendar</span>
              </li>
            </ol>
            {art && (
              <div className="sketch tilt-r relative mt-10 hidden max-w-sm overflow-hidden p-2 lg:block">
                <Image src={art} alt={`${n.name} sketch`} width={800} height={600} className="rounded-xl" />
              </div>
            )}
          </Reveal>
          <Reveal delay={150}>
            <div className="lg:sticky lg:top-8">
              <h2 className="mb-4 font-display text-2xl font-extrabold">
                <span className="relative inline-block">
                  Get all {n.funnel.checklist.length} steps
                  <Underline className="absolute -bottom-2 left-0 h-3 w-full" color={tone} />
                </span>
              </h2>
              <FunnelForm mode="checklist" niche={n.slug} nicheName={n.name} checklist={n.funnel.checklist} />
            </div>
          </Reveal>
        </section>
      </div>
    </PublicShell>
  );
}
