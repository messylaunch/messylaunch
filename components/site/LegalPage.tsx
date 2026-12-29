import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { LEGAL_UPDATED, type LegalSection } from "@/lib/legal";

// One layout for the privacy page and the terms: plain text, easy to read.
export function LegalPage({ doc, other }: { doc: { title: string; lead: string; sections: LegalSection[] }; other: { href: string; label: string } }) {
  return (
    <>
      <SiteNav />
      <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <p className="eyebrow">Last updated {LEGAL_UPDATED}</p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,8vw,3.6rem)] font-extrabold leading-[1.02] tracking-tight text-ink">{doc.title}</h1>
        <p className="mt-4 text-xl text-sub">{doc.lead}</p>
        <div className="mt-10 space-y-10">
          {doc.sections.map((s) => (
            <section key={s.title}>
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{s.title}</h2>
              {s.body.map((p) => (
                <p key={p} className="mt-3 text-[1.05rem] leading-relaxed text-sub">
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[1.05rem] leading-relaxed text-sub marker:text-accent">
                  {s.list.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
        <p className="mt-12 border-t border-line pt-6 text-sm text-sub">
          <Link href={other.href} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
            {other.label}
          </Link>
          <span className="mx-3 text-faint">·</span>
          <Link href="/" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
            Back home
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
