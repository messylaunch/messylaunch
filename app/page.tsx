import Link from "next/link";
import { ExamplePlans } from "@/components/board/ExamplePlans";
import { Ways } from "@/components/board/Ways";
import { TalkNow } from "@/components/call/TalkNow";
import { Experience } from "@/components/mess/Experience";
import { Tear } from "@/components/mess/Tear";
import { ExampleFold, HowItGoes, SwipeThrough, Why } from "@/components/site/HowItGoes";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { EXAMPLES, viewExample } from "@/lib/board";
import { callerOf, getSettings } from "@/lib/settings";
import { OFFER, SITE, cleanTag } from "@/lib/site";

const section = "mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24";

// Home. The stage at the top is the whole pitch: land in the mess, tap what's
// loudest, get one move, put the business on one page, then keep going on
// your own or with a coach. Under it, for people who look before they tap:
// how it goes (one short clip), the two ways to do it, and an example plan
// folded behind one line.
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

        {/* how it goes: one short clip, three steps, two roads */}
        <section id="how" className="scroll-mt-4 border-b border-line bg-paper">
          <div className={section}>
            <SwipeThrough />
            <div className="mt-16 sm:mt-24">
              <HowItGoes />
            </div>
          </div>
        </section>

        {/* why this exists, and who it isn't for */}
        <section className="border-b border-line bg-paper">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
            <Why name={settings.callerName} photoUrl={settings.hasPhoto ? callerOf(settings).photoUrl : ""} />
          </div>
        </section>

        {/* two ways to do it */}
        <section className="border-b border-line bg-card2/50">
          <div className={section}>
            <Ways kit={settings.kit} coachPrice={settings.coachPrice} />
          </div>
        </section>

        {/* an example plan, for anyone who wants to see one first */}
        <section className="border-b border-line bg-paper">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <ExampleFold>
              <ExamplePlans examples={examples} />
            </ExampleFold>
          </div>
        </section>

        {/* the ask */}
        <section className="bg-accent text-accent-ink">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16 sm:px-8 sm:py-20 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-[clamp(2.8rem,12vw,6rem)] font-extrabold leading-[0.92] tracking-tight">{SITE.close.title}</h2>
              <p className="mt-4 text-xl font-medium">{SITE.close.line}</p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-3 md:items-end">
              <a href="#top" className="btn btn-big justify-center bg-accent-ink text-accent hover:-translate-y-0.5">
                {SITE.close.cta} <span aria-hidden>↑</span>
              </a>
              <p className="text-[0.98rem] font-medium">
                {SITE.close.or}{" "}
                <Link href="/start" className="font-bold underline underline-offset-4">
                  {SITE.close.orCta} →
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <TalkNow />
      <SiteFooter />
    </>
  );
}
