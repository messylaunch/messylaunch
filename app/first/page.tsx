import type { Metadata } from "next";
import Link from "next/link";
import { ExamplePlans } from "@/components/board/ExamplePlans";
import { TalkNow } from "@/components/call/TalkNow";
import { Experience } from "@/components/mess/Experience";
import { Tear } from "@/components/mess/Tear";
import { ExampleFold, HowItGoes, SwipeThrough } from "@/components/site/HowItGoes";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { STARTER_EXAMPLES, viewExample } from "@/lib/board";
import { callerOf, getSettings } from "@/lib/settings";
import { SITE, cleanTag } from "@/lib/site";

export const metadata: Metadata = { title: SITE.first.meta.title, description: SITE.first.meta.description };

const section = "mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24";

// The same front door with the switch already on "Not paid for it yet": good
// at something (or knows a lot about something), asked for help at least
// once. A link to send to that reader. One thing, one price, one person asked.
export default async function FirstPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const settings = await getSettings();
  const examples = STARTER_EXAMPLES.map((e) => viewExample(e, 4));
  const { later, notYet } = SITE.first;

  return (
    <>
      <main>
        <Experience
          nav={<SiteNav overlay cta={false} />}
          door="first"
          caller={callerOf(settings)}
          offer={settings.kit}
          initialNote={one("note").slice(0, 8)}
          tag={cleanTag(one("from"))}
        />
        <Tear />

        {/* how it goes: one short clip, three steps, two roads */}
        <section id="how" className="scroll-mt-4 border-b border-line bg-paper">
          <div className={section}>
            <SwipeThrough />
            <div className="mt-16 sm:mt-24">
              <HowItGoes />
            </div>
          </div>
        </section>

        {/* a community, a course, a product: real, and in this order */}
        <section className="border-b border-line bg-card2/50">
          <div className={section}>
            <p className="eyebrow">{later.eyebrow}</p>
            <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">
              {later.title}
            </h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {later.steps.map((s, i) => (
                <li key={s.name} className="loop-step card p-6" style={{ "--i": i } as React.CSSProperties}>
                  <p className="font-display text-5xl font-extrabold leading-none text-accent" aria-hidden>
                    {i + 1}
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink">{s.name}</h3>
                  <p className="mt-1.5 leading-relaxed text-sub">{s.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* what the first weeks could look like, for anyone who wants to see one first */}
        <section className="border-b border-line bg-paper">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <ExampleFold>
              <ExamplePlans examples={examples} title={SITE.first.examplesTitle} />
            </ExampleFold>
          </div>
        </section>

        {/* the line we hold */}
        <section className="border-b border-line bg-card2/50">
          <div className={section}>
            <p className="eyebrow">{notYet.title}</p>
            <p className="mt-4 max-w-3xl font-display text-[clamp(1.5rem,5.4vw,2.4rem)] font-bold leading-[1.15] tracking-tight text-ink">
              {notYet.line}
            </p>
          </div>
        </section>

        {/* the ask */}
        <section className="bg-accent text-accent-ink">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16 sm:px-8 sm:py-20 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-[clamp(2.4rem,10vw,5rem)] font-extrabold leading-[0.94] tracking-tight">{SITE.kit.close.title}</h2>
              <p className="mt-4 max-w-xl text-xl font-medium">{SITE.first.what}</p>
              <p className="mt-4 text-[1rem] font-medium">
                {SITE.first.home.text}{" "}
                <Link href="/" className="font-bold underline decoration-2 underline-offset-4">
                  {SITE.first.home.cta} <span aria-hidden>→</span>
                </Link>
              </p>
            </div>
            <Link href="/kit" className="btn btn-big shrink-0 justify-center bg-accent-ink text-accent hover:-translate-y-0.5">
              {settings.kit.open ? SITE.first.ctaOpen : SITE.first.cta} <span aria-hidden>→</span>
            </Link>
          </div>
        </section>
      </main>
      <TalkNow door="first" />
      <SiteFooter />
    </>
  );
}
