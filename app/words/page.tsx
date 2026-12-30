import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import type { Part } from "@/lib/board";
import { SITE } from "@/lib/site";
import { ALL_WORDS, PART_NAME, WORDS, WORDS_INTRO } from "@/lib/words";

export const metadata: Metadata = { title: `${WORDS_INTRO.title} · ${SITE.name}`, description: WORDS_INTRO.lead };

const ORDER: Part[] = ["WORK", "MONEY", "MEETINGS", "AWARENESS"];

// The library. Plain HTML: every word opens without scripts, and a link like
// /words#deposit opens straight to it.
export default function WordsPage() {
  return (
    <>
      <SiteNav />
      <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <p className="eyebrow">The library · {ALL_WORDS.length} words</p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,8vw,3.6rem)] font-extrabold leading-[1.02] tracking-tight text-ink">{WORDS_INTRO.title}</h1>
        <p className="mt-4 text-xl text-sub">{WORDS_INTRO.lead}</p>

        <nav aria-label="Jump to a part" className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ORDER.map((p, i) => (
            <a key={p} href={`#${p.toLowerCase()}`} className="card card-hover block p-3">
              <span className="font-mono text-xs text-accent">{i + 1}</span>
              <span className="mt-0.5 block font-display text-lg font-extrabold text-ink">{PART_NAME[p].name}</span>
              <span className="block text-xs text-faint">{WORDS[p].length} words</span>
            </a>
          ))}
        </nav>

        {ORDER.map((p) => (
          <section key={p} id={p.toLowerCase()} className="mt-12 scroll-mt-24">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">{PART_NAME[p].name}</h2>
            <p className="mt-1 text-sub">{PART_NAME[p].line}</p>
            <div className="mt-5 space-y-2.5">
              {WORDS[p].map((w) => (
                <details key={w.key} id={w.key} className="card scroll-mt-24 p-0 open:border-accent/50">
                  <summary className="flex cursor-pointer flex-wrap items-baseline gap-x-3 gap-y-1 p-4">
                    <span className="font-display text-xl font-extrabold text-ink">{w.word}</span>
                    {w.aka && <span className="text-sm text-faint">also: {w.aka}</span>}
                  </summary>
                  <div className="space-y-3 px-4 pb-5">
                    <p className="text-[1.08rem] leading-relaxed text-ink">{w.means}</p>
                    <p className="leading-relaxed text-sub">
                      <span className="font-semibold text-ink">Why you&apos;d care. </span>
                      {w.why}
                    </p>
                    <p className="rounded-xl border border-accent/40 bg-accent/10 p-3 leading-relaxed text-ink">
                      <span className="eyebrow block">Do this today</span>
                      {w.doIt}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}

        <p className="mt-12 border-t border-line pt-6 text-sm text-sub">
          {WORDS_INTRO.note}{" "}
          <Link href="/" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
            Find what&apos;s messy in yours →
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
