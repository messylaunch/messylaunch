// Mission Control: "See what a member sees". Makes one sample client at a
// moment in the six weeks and opens their plan, to tap through as they would.

import Link from "next/link";
import { makeSample, removeSample } from "@/lib/actions";
import { MOMENTS, findSample } from "@/lib/sample";
import { SITE } from "@/lib/site";

export async function SampleCard({ first }: { first: boolean }) {
  const sample = await findSample();
  return (
    <section className={`card p-5 sm:p-6 ${first ? "!border-accent/50" : ""}`}>
      <p className="eyebrow">See what a member sees</p>
      <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink">Open a sample plan and tap through it.</h2>
      <p className="mt-1 max-w-2xl text-sub">
        Pick a kind of work and a moment. You get the real thing a member gets: the questions, their page, the list of plays, this week&apos;s move. It&apos;s
        marked as a sample and never counts as a client.
      </p>

      {sample && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card2 px-4 py-3">
          <p className="mr-auto text-sm text-sub">
            A sample is open: <strong className="text-ink">{sample.work.replace(/^Sample: /, "")}</strong>
          </p>
          <Link href={`/portal/${sample.clientId}/projects/${sample.slug}`} className="btn btn-primary">
            Open it →
          </Link>
          <form action={removeSample}>
            <button className="btn btn-ghost">Remove it</button>
          </form>
        </div>
      )}

      <form action={makeSample} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">Kind of work</span>
          <select name="trade" className="input" defaultValue={SITE.trades[0].key}>
            {SITE.trades.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">Who</span>
          <select name="door" className="input" defaultValue="running">
            <option value="running">Has customers</option>
            <option value="starting">Not paid for it yet</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">Moment</span>
          <select name="moment" className="input" defaultValue="pick">
            {MOMENTS.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label} · {m.line}
              </option>
            ))}
          </select>
        </label>
        <button className={`btn ${sample ? "btn-ghost" : "btn-primary"}`}>{sample ? "Make a new one" : "Show me →"}</button>
      </form>
    </section>
  );
}
