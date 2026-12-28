import Link from "next/link";
import { Experience } from "@/components/mess/Experience";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { SITE } from "@/lib/site";

// the three we help with sit a little crooked; the one you have sits straight
const LEAN = ["-rotate-1", "rotate-[0.8deg]", "-rotate-[0.6deg]"];

// the ragged bottom edge of the stage
const TEAR =
  "M0 26V13l28 4 22-9 31 7 26-10 34 9 29-6 24 8 37-11 27 9 33-5 25 8 30-10 36 7 23-6 31 9 28-8 34 6 26-9 29 10 35-7 24 5 32-9 27 8 30-6 33 9 25-10 36 8 28-5 23 7 34-9 29 6 31-8 26 9 35-6 24 7 30-10 33 8 27-5 29 6V26Z";

// Home. The stage at the top is the whole pitch: land in the mess, tap what's
// loudest, get one move, get on a call. Everything under it is for people who
// scroll before they tap, and it is deliberately short.
export default function Home() {
  return (
    <>
      <main>
        <Experience nav={<SiteNav overlay />} />
        <svg className="mess-tear" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden>
          <path d={TEAR} fill="currentColor" />
        </svg>

        {/* the four things */}
        <section id="how" className="scroll-mt-4 border-b border-line bg-paper">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <p className="eyebrow">{SITE.four.eyebrow}</p>
            <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">
              {SITE.four.title}
            </h2>
            <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
              {SITE.four.parts.map((p, i) => {
                const have = p.key === "WORK";
                return (
                  <li
                    key={p.key}
                    className={`flex items-center gap-4 rounded-2xl border-2 p-4 lg:block lg:p-6 ${
                      have ? "border-accent bg-accent/10" : `border-line bg-card ${LEAN[i % LEAN.length]}`
                    }`}
                  >
                    <span
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-full font-display text-xl font-extrabold ${
                        have ? "bg-accent text-accent-ink" : "bg-ink text-paper"
                      }`}
                      aria-hidden
                    >
                      {have ? "✓" : i + 1}
                    </span>
                    <div className="lg:mt-5">
                      <p
                        className={`font-mono text-[0.68rem] font-semibold uppercase tracking-[0.18em] ${
                          have ? "text-accent" : "text-sub"
                        }`}
                      >
                        {p.tag}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink">{p.name}</h3>
                      <p className="mt-0.5 text-sub">{p.line}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-8 flex items-start gap-4">
              {/* the arrow runs right to left: we start from the work and build back */}
              <svg
                viewBox="0 0 120 40"
                className="mt-1 hidden h-10 w-28 shrink-0 text-accent sm:block"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M114 10 C 86 34, 46 34, 10 20" />
                <path d="M24 10 L 9 20 L 26 30" />
              </svg>
              <p className="max-w-2xl font-display text-[clamp(1.3rem,4.6vw,1.9rem)] font-bold leading-snug text-ink">
                {SITE.four.after}
              </p>
            </div>
          </div>
        </section>

        {/* how it runs */}
        <section className="border-b border-line bg-card2/50">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <h2 className="max-w-3xl font-display text-[clamp(2rem,7.4vw,3.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">
              {SITE.how.title}
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {SITE.how.cards.map((c, i) => (
                <div key={c.name} className="card p-6">
                  <p className="font-display text-5xl font-extrabold leading-none text-accent" aria-hidden>
                    {i + 1}
                  </p>
                  <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink">{c.name}</h3>
                  <p className="mt-2 leading-relaxed text-sub">{c.line}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* what it isn't */}
        <section className="border-b border-line bg-paper">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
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
              <h2 className="font-display text-[clamp(2.8rem,12vw,6rem)] font-extrabold leading-[0.92] tracking-tight">
                {SITE.close.title}
              </h2>
              <p className="mt-4 text-xl font-medium">{SITE.close.line}</p>
            </div>
            <Link
              href="/start"
              className="btn btn-big shrink-0 justify-center bg-accent-ink text-accent hover:-translate-y-0.5"
            >
              {SITE.close.cta} <span aria-hidden>→</span>
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
