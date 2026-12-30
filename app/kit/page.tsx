import type { Metadata } from "next";
import Link from "next/link";
import { SampleWeek } from "@/components/board/SampleWeek";
import { WeekLoop } from "@/components/board/WeekLoop";
import { TalkNow } from "@/components/call/TalkNow";
import { Experience } from "@/components/mess/Experience";
import { Tear } from "@/components/mess/Tear";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { callerOf, getSettings } from "@/lib/settings";
import { SITE, cleanTag } from "@/lib/site";

export const metadata: Metadata = { title: SITE.kit.meta.title, description: SITE.kit.meta.description };

const section = "mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24";
const h2 = "mt-3 max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink";

// The plan without the calls. Closed, the stage takes a number for the day it
// opens. Open (a price and a payment link saved in Mission Control → Settings),
// the same stage shows the price and the Buy button. Everything under it is
// the same either way: what you get, a real week to try, and fair questions.
export default async function KitPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const settings = await getSettings();
  const kit = settings.kit;
  const { gets, not, faq, close, open } = SITE.kit;

  return (
    <>
      <main>
        <Experience nav={<SiteNav overlay cta={false} />} start="kit" caller={callerOf(settings)} offer={kit} tag={cleanTag(q.from)} />
        <Tear />

        {/* what you get */}
        <section className="border-b border-line bg-paper">
          <div className={section}>
            <p className="eyebrow">{gets.eyebrow}</p>
            <h2 className={h2}>{gets.title}</h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {gets.items.map((g, i) => (
                <li key={g.name} className="loop-step card p-6" style={{ "--i": i } as React.CSSProperties}>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink">{g.name}</h3>
                  <p className="mt-2 leading-relaxed text-sub">{g.line}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* try a week */}
        <section className="border-b border-line bg-card2/50">
          <div className={section}>
            <SampleWeek />
          </div>
        </section>

        {/* how a week goes, on your own */}
        <section className="border-b border-line bg-paper">
          <div className={section}>
            <WeekLoop solo />
          </div>
        </section>

        {/* what it doesn't include, and fair questions */}
        <section className="border-b border-line bg-card2/50">
          <div className={`${section} grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16`}>
            <div>
              <p className="eyebrow">{not.title}</p>
              <ul className="mt-5 space-y-2 font-display text-[clamp(1.5rem,5.6vw,2.4rem)] font-extrabold leading-[1.1] tracking-tight text-sub">
                {not.items.map((t) => (
                  <li key={t}>
                    <span className="line-through decoration-accent decoration-[3px]">{t}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[1.05rem] leading-relaxed text-ink">
                {not.after}{" "}
                <Link href="/start" className="font-semibold underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                  {open.talkCta} <span aria-hidden>→</span>
                </Link>
              </p>
            </div>
            <div>
              <h2 className="font-display text-[clamp(1.9rem,6.4vw,3rem)] font-extrabold leading-[1.04] tracking-tight text-ink">{faq.title}</h2>
              <div className="mt-6 divide-y divide-line border-y border-line">
                {faq.items.map((f) => (
                  <details key={f.q} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[1.15rem] font-bold text-ink">
                      {f.q}
                      <span aria-hidden className="text-accent transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-2 max-w-2xl leading-relaxed text-sub">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* the ask */}
        <section className="bg-accent text-accent-ink">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16 sm:px-8 sm:py-20 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-[clamp(2.6rem,11vw,5.4rem)] font-extrabold leading-[0.92] tracking-tight">{close.title}</h2>
              {kit.open && (
                <p className="mt-4 text-xl font-medium">
                  {kit.yearly ? open.yearly : open.once}
                  {kit.refundDays > 0 ? ` ${open.refund(kit.refundDays)}` : ""}
                  {kit.note ? ` ${kit.note}` : ""}
                </p>
              )}
            </div>
            {kit.open ? (
              <a href={kit.payUrl} className="btn btn-big shrink-0 justify-center bg-accent-ink text-accent hover:-translate-y-0.5">
                {open.buy(kit.price)} <span aria-hidden>→</span>
              </a>
            ) : (
              <a href="#top" className="btn btn-big shrink-0 justify-center bg-accent-ink text-accent hover:-translate-y-0.5">
                {close.closed} <span aria-hidden>↑</span>
              </a>
            )}
          </div>
        </section>
      </main>
      <TalkNow door="kit" />
      <SiteFooter />
    </>
  );
}
