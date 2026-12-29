import Link from "next/link";
import { ExamplePlans } from "@/components/board/ExamplePlans";
import { WalkAround } from "@/components/board/WalkAround";
import { Ways } from "@/components/board/Ways";
import { WeekLoop } from "@/components/board/WeekLoop";
import { TalkNow } from "@/components/call/TalkNow";
import { Experience } from "@/components/mess/Experience";
import { Tear } from "@/components/mess/Tear";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { EXAMPLES, viewExample } from "@/lib/board";
import { callerOf, getSettings } from "@/lib/settings";
import { OFFER, SITE, cleanTag } from "@/lib/site";

const section = "mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24";

// Home. The stage at the top is the whole pitch: land in the mess, tap what's
// loudest, get one move, get on a call. Under it, for people who look before
// they talk: the board to walk around, how a week goes, example plans, and
// the two ways to do it.
//
// A link can open the stage on one note (/?note=m1) and carry a tag saying
// where it was posted (&from=ig-how-much), so a post and the page say the
// same thing.
export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const settings = await getSettings();
  const examples = EXAMPLES.map((e) => viewExample(e, OFFER.weeks));

  return (
    <>
      <main>
        <Experience
          nav={<SiteNav overlay />}
          caller={callerOf(settings)}
          offer={settings.kit}
          initialNote={one("note").slice(0, 8)}
          tag={cleanTag(one("from"))}
        />
        <Tear />

        {/* walk around it: the four parts, as sixteen pieces to tick */}
        <section id="how" className="scroll-mt-4 border-b border-line bg-paper">
          <div className={section}>
            <p className="eyebrow">{SITE.walk.eyebrow}</p>
            <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">
              {SITE.walk.title}
            </h2>
            <p className="mt-4 max-w-3xl text-[1.08rem] leading-relaxed text-sub">{SITE.walk.sub}</p>
            <p className="mt-3 max-w-3xl font-display text-[1.25rem] font-bold leading-snug text-ink">{SITE.four.after}</p>
            <WalkAround kitOpen={settings.kit.open} />
          </div>
        </section>

        {/* how a week goes */}
        <section className="border-b border-line bg-card2/50">
          <div className={section}>
            <WeekLoop />
          </div>
        </section>

        {/* example plans */}
        <section className="border-b border-line bg-paper">
          <div className={section}>
            <ExamplePlans examples={examples} />
          </div>
        </section>

        {/* two ways to do it */}
        <section className="border-b border-line bg-card2/50">
          <div className={section}>
            <Ways kit={settings.kit} coachPrice={settings.coachPrice} />
          </div>
        </section>

        {/* what it isn't */}
        <section className="border-b border-line bg-paper">
          <div className={section}>
            <p className="eyebrow">{SITE.isnt.title}</p>
            <ul className="mt-5 space-y-2 font-display text-[clamp(1.55rem,6.2vw,3rem)] font-extrabold leading-[1.1] tracking-tight text-sub">
              {SITE.isnt.items.map((t) => (
                <li key={t}>
                  <span className="line-through decoration-accent decoration-[3px]">{t}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-3xl font-display text-[clamp(1.9rem,7vw,3.4rem)] font-extrabold leading-[1.04] tracking-tight text-ink">
              {SITE.isnt.after}
            </p>
          </div>
        </section>

        {/* the ask */}
        <section className="bg-accent text-accent-ink">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16 sm:px-8 sm:py-20 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-[clamp(2.8rem,12vw,6rem)] font-extrabold leading-[0.92] tracking-tight">{SITE.close.title}</h2>
              <p className="mt-4 text-xl font-medium">{SITE.close.line}</p>
            </div>
            <Link href="/start" className="btn btn-big shrink-0 justify-center bg-accent-ink text-accent hover:-translate-y-0.5">
              {SITE.close.cta} <span aria-hidden>→</span>
            </Link>
          </div>
        </section>
      </main>
      <TalkNow />
      <SiteFooter />
    </>
  );
}
