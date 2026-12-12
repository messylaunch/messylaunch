import Link from "next/link";
import Image from "next/image";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { Reveal } from "@/components/Reveal";
import { LogoMark, Splat } from "@/components/Logo";
import { Underline, CircleMark, Arrow, Squiggle, Star, Note } from "@/components/Sketch";
import { LaunchPassCard, Day0Checklist, PersonalMap, PassCta, StepMarker } from "@/components/LaunchPass";
import { PortalPeek } from "@/components/PortalPeek";
import { NICHES, OFFER, TONE_VAR, nicheArt, HERO_ART } from "@/lib/content";

// The public home page: a sketchbook you're already inside of.
// Static on purpose — no database needed to render the marketing site.
// (The old scroll-film hero still lives in components/FilmHero.tsx.)

export default function Home() {
  return (
    <div data-theme="light" className="bg-paper text-ink">
      <SiteNav />
      <Day0Checklist />

      <main className="relative overflow-x-clip">
        {/* ---------------- hero: welcome, you're in ---------------- */}
        <section className="paper-ruled relative">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-14 lg:grid-cols-[1.05fr_0.95fr]">
            <Reveal>
              <p className="hand text-2xl text-blue">psst… you&apos;re already in! 👋</p>
              <h1 className="mt-2 font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
                Welcome to your{" "}
                <span className="relative inline-block">
                  <span className="relative z-10 text-accent">Messy Launch</span>
                  <Underline className="absolute -bottom-3 left-0 h-5 w-full" delay={0.6} width={5} />
                </span>
                .
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-sub">
                You don&apos;t need everything figured out to start! You need{" "}
                <span className="marker">one customer, one offer, and a plan for this week.</span> We take you through
                the messy phase of your business in 2 months, and you learn to run the whole thing yourself.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <PassCta />
                <Link href="/inside" className="btn btn-ghost">
                  Peek inside the portal 👀
                </Link>
              </div>
              <div className="relative mt-10 hidden sm:block">
                <Arrow className="absolute -top-4 left-[52%] h-16 w-28 rotate-[-8deg]" delay={1.1} />
                <p className="hand ml-[66%] text-xl leading-tight text-sub">
                  fill out your pass →<br />watch this page turn into <em>your</em> plan
                </p>
              </div>
            </Reveal>
            <Reveal delay={150}>
              <div className="relative">
                <span className="absolute -right-4 -top-12 z-10 opacity-90">
                  <LogoMark size={88} />
                </span>
                <LaunchPassCard />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------- your 8-week map ---------------- */}
        <section className="border-y-2 border-dashed border-line bg-card/50">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <Reveal>
              <p className="eyebrow">Step 2 of your Day 0</p>
              <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight">
                Your 8-week map{" "}
                <span className="relative inline-block whitespace-nowrap">
                  (drawn just for you)
                  <CircleMark
                    className="absolute -inset-x-4 -inset-y-3 h-[calc(100%+1.5rem)] w-[calc(100%+2rem)]"
                    color="var(--blue)"
                    delay={0.5}
                  />
                </span>
              </h2>
              <StepMarker id="map" />
              <div className="mt-8">
                <PersonalMap />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------- peek inside the portal ---------------- */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <p className="eyebrow">Step 3 · your home base</p>
              <h2 className="mt-3 font-display text-4xl font-extrabold leading-tight tracking-tight">
                Watch a video once. <span className="marker [--mk:var(--blue)]">It counts everywhere.</span>
              </h2>
              <p className="mt-5 leading-relaxed text-sub">
                Every client gets a portal with the full Messy Launch course AND their own project. Here&apos;s the fun
                part: we don&apos;t make you binge the whole course. Each week your to-dos come with just the 2 or 3
                videos you actually need right now.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  "Your tasks tell you which videos to watch first, nothing extra",
                  "Watch it inside a task and it's checked off in the course too",
                  "Your progress fills up across every project, automatically",
                  "Want to go deeper later? The full course is always right there",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="hand text-xl leading-none text-ok">✓</span>
                    <span className="text-sub">{t}</span>
                  </li>
                ))}
              </ul>
              <Link href="/inside" className="btn btn-primary mt-8">
                Try the portal demo ✨
              </Link>
            </Reveal>
            <Reveal delay={120}>
              <StepMarker id="portal" />
              <PortalPeek />
            </Reveal>
          </div>
        </section>

        {/* ---------------- pick your world ---------------- */}
        <section className="relative border-y-2 border-dashed border-line bg-card/40">
          <div className="grid-bg absolute inset-0 opacity-50" />
          <div className="relative mx-auto max-w-6xl px-6 py-20">
            <Reveal>
              <p className="eyebrow">Step 4 · find a business like yours</p>
              <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight">Pick your world!</h2>
              <p className="mt-3 max-w-2xl text-sub">
                Every niche has its own playbook, example case studies, and the exact things we&apos;d build. Tap
                yours and see what your Messy Launch could look like.
              </p>
            </Reveal>
            <StepMarker id="proof" />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {NICHES.map((n, i) => (
                <Reveal key={n.slug} delay={(i % 3) * 90}>
                  <Link
                    href={`/niches/${n.slug}`}
                    className={`sketch block h-full p-6 ${i % 2 ? "tilt-r" : "tilt-l"}`}
                    style={{ "--sk": TONE_VAR[n.tone] } as React.CSSProperties}
                  >
                    {nicheArt(n.slug) && (
                      <div className="-mx-2 -mt-2 mb-4 overflow-hidden rounded-xl border-2 border-ink/15">
                        <Image src={nicheArt(n.slug)!} alt="" width={640} height={480} className="aspect-[16/10] w-full object-cover" />
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <span className="animate-wiggle text-4xl" style={{ animationDelay: `${i * 0.3}s` }}>
                        {n.emoji}
                      </span>
                      <h3 className="font-display text-xl font-extrabold leading-tight">{n.name}</h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-sub">{n.hook}</p>
                    <p className="hand mt-4 text-xl text-accent">{n.cases.length} example launches →</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- how we work ---------------- */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <Reveal>
            <p className="eyebrow">The house rules</p>
            <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight">How a Messy Launch works</h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                n: "01",
                t: "One customer first",
                b: "We don't try to reach everybody. We find your ONE person, win them, and then do it again. Scale comes after it works!",
                c: "var(--accent)",
              },
              {
                n: "02",
                t: "Organic before ads",
                b: "Your network, your content, your community. Ads only come in to get you into the right rooms, never to cover up a messy offer.",
                c: "var(--blue)",
              },
              {
                n: "03",
                t: "You hold the controls",
                b: "We build it WITH you, not for you. By week 8 you can run your pages, follow-up, and weekly rhythm all by yourself.",
                c: "var(--ok)",
              },
            ].map((x, i) => (
              <Reveal key={x.n} delay={i * 110}>
                <div className="sketch h-full p-7" style={{ "--sk": x.c } as React.CSSProperties}>
                  <p className="hand text-5xl" style={{ color: x.c }}>
                    {x.n}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-extrabold">{x.t}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-sub">{x.b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------------- the offer ---------------- */}
        <section className="mx-auto max-w-5xl px-6 pb-24">
          <Reveal>
            <div className="sketch tape overflow-hidden !p-0 [--sk:var(--accent)]">
              <div className="grid md:grid-cols-[1.2fr_0.8fr]">
                <div className="p-8 sm:p-12">
                  <p className="eyebrow">The offer</p>
                  <h2 className="mt-3 font-display text-4xl font-extrabold leading-tight tracking-tight">
                    Your Messy Launch, <span className="text-accent">done with you.</span>
                  </h2>
                  <ul className="mt-7 space-y-3">
                    {OFFER.includes.map((li) => (
                      <li key={li} className="flex gap-3 text-sub">
                        <span className="hand text-2xl leading-none text-accent">✓</span>
                        <span>{li}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <PassCta />
                    <span className="hand text-xl text-faint">a real human replies within a day!</span>
                  </div>
                </div>
                <div className="relative flex flex-col justify-center gap-5 border-t-2 border-dashed border-ink/50 bg-card2/50 p-8 md:border-l-2 md:border-t-0">
                  <span className="absolute right-4 top-4 opacity-60">
                    <Splat size={60} color="var(--blue)" />
                  </span>
                  <div>
                    <p className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-faint">{OFFER.length}</p>
                    <p className="font-display text-6xl font-extrabold">{OFFER.price}</p>
                    <p className="text-sm text-sub">one time. no contracts, no surprise fees.</p>
                  </div>
                  <Squiggle className="h-5 w-40" color="var(--accent)" />
                  <ul className="space-y-2 text-sm text-sub">
                    {OFFER.promises.map((p) => (
                      <li key={p}>• {p}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ---------------- final ---------------- */}
        <section className="paper-ruled relative border-t-2 border-dashed border-line">
          <div className="relative mx-auto max-w-3xl px-6 py-24 text-center">
            <Star className="absolute left-6 top-10 h-12 w-12" on />
            <Star className="absolute bottom-12 right-10 h-9 w-9" color="var(--blue)" on />
            <Reveal>
              <div className="sketch tilt-l tape relative mx-auto mb-10 w-56 overflow-hidden p-2 sm:w-64">
                <Image src={HERO_ART} alt="A messy desk turning into a paper rocket launch" width={512} height={512} className="rounded-xl" />
              </div>
              <h2 className="font-display text-5xl font-extrabold leading-tight tracking-tight">
                Start with what you know.
                <br />
                <span className="text-accent">Build what you need.</span>
                <br />
                Learn from what happens.
              </h2>
              <div className="mt-8 flex justify-center">
                <Note className="rotate-[-2deg]">5 quick questions. No pitch deck. No pressure. Promise! 🤞</Note>
              </div>
              <div className="mt-8">
                <PassCta className="btn btn-primary !px-8 !py-4 !text-base" />
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
