import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { Reveal } from "@/components/Reveal";
import { Underline } from "@/components/Sketch";
import { NICHES, TONE_VAR, nicheArt } from "@/lib/content";

export const metadata: Metadata = {
  title: "Niches · Messy Launch",
  description: "Pick your world and see what a Messy Launch looks like for a business like yours.",
};

export default function NichesPage() {
  return (
    <PublicShell>
      <section className="paper-ruled">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <Reveal>
            <p className="hand text-2xl text-blue">every business is messy in its own special way ✨</p>
            <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight">
              Pick your{" "}
              <span className="relative inline-block">
                world
                <Underline className="absolute -bottom-2 left-0 h-4 w-full" />
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-sub">
              Each niche gets its own profile: the messes we see all the time, the first wins we chase, what we
              build, and example launches you can poke around in.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {NICHES.map((n, i) => (
              <Reveal key={n.slug} delay={(i % 3) * 90}>
                <Link
                  href={`/niches/${n.slug}`}
                  className={`sketch block h-full p-6 ${i % 2 ? "tilt-r" : "tilt-l"}`}
                  style={{ "--sk": TONE_VAR[n.tone] } as React.CSSProperties}
                >
                  {nicheArt(n.slug) ? (
                    <div className="relative -mx-2 -mt-2 mb-4 overflow-hidden rounded-xl border-2 border-ink/15">
                      <Image src={nicheArt(n.slug)!} alt="" width={640} height={480} className="aspect-[4/3] w-full object-cover" />
                      <span className="absolute bottom-2 left-2 rounded-full bg-card px-2 py-0.5 text-2xl shadow">{n.emoji}</span>
                    </div>
                  ) : (
                    <span className="text-5xl">{n.emoji}</span>
                  )}
                  <h2 className="mt-3 font-display text-2xl font-extrabold">{n.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-sub">{n.who}</p>
                  <ul className="mt-4 space-y-1 text-sm">
                    {n.cases.map((c) => (
                      <li key={c.slug} className="hand text-lg text-accent">
                        ✎ {c.name}
                      </li>
                    ))}
                  </ul>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
