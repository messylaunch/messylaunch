import Link from "next/link";
import { notFound } from "next/navigation";
import { awareAdd, awareOut, awarePick, awareRemove } from "@/lib/actions";
import { ASK_LEN, ASK_MAX, FRAMES, NOTE_LEN, askStarters, ideasFor, waysFor } from "@/lib/aware";
import { tradeOrOther } from "@/lib/board";
import { fmtDate } from "@/lib/meta";
import { readPlan } from "@/lib/plan";
import { loadProject } from "@/lib/progress";

export const dynamic = "force-dynamic";

// The awareness builder: what customers ask → ideas, strongest first → the
// ones they'll do → a few ways to put each out → what went out. Every tap is a
// plain form, so it works without scripts. The layout above this page has
// already checked who may see this client.
export default async function AwarenessBuilder({ params }: { params: Promise<{ clientId: string; slug: string }> }) {
  const { clientId, slug } = await params;
  const project = await loadProject(slug);
  if (!project || project.business.clientId !== clientId) notFound();
  const plan = readPlan(project.plan);
  if (!plan) notFound();

  const trade = tradeOrOther(plan.trade);
  const { aware } = plan;
  const ideas = ideasFor(aware, trade);
  const mine = ideas.filter((i) => aware.picks.includes(i.id));
  const rest = ideas.filter((i) => !aware.picks.includes(i.id));
  const top = rest.filter((i) => i.rank === "top");
  const strong = rest.filter((i) => i.rank === "strong");
  const more = rest.filter((i) => i.rank === "more");
  const outCount = mine.filter((i) => aware.out[i.id]).length;
  const starters = askStarters(trade).filter((q) => !aware.asks.includes(q));
  const back = `/portal/${clientId}/projects/${slug}`;
  const hidden = <input type="hidden" name="projectId" value={project.id} />;
  const stage = !aware.asks.length ? 1 : !mine.length ? 2 : outCount < mine.length ? 3 : 4;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-5 py-10 sm:px-6 sm:py-12">
      <div>
        <Link href={back} className="text-sm text-faint hover:text-sub">
          ← Your plan
        </Link>
        <p className="eyebrow mt-4">Awareness builder</p>
        <h1 className="mt-1 font-display text-[clamp(2rem,7vw,3rem)] font-black leading-[1.02] tracking-tight text-ink">The right people think of you. That&apos;s all it is.</h1>
        <p className="mt-3 max-w-xl text-sub">
          {`You don't need to learn content. Your ${trade.who} already tell you what to say: it's whatever they keep asking. Start there.`}
        </p>
        {/* where they are: four stops */}
        <ol className="mt-5 grid grid-cols-4 gap-1.5 text-center text-[0.7rem] font-semibold uppercase tracking-wider">
          {["Dump", "Ideas", "Make", "Out"].map((s, i) => (
            <li key={s} className={`rounded-lg border px-1 py-2 ${i + 1 === stage ? "border-accent bg-accent/10 text-ink" : i + 1 < stage ? "border-ok/50 text-ok" : "border-line text-faint"}`}>
              {i + 1}. {s}
            </li>
          ))}
        </ol>
      </div>

      {/* 1 · the dump */}
      <section className="card p-5 sm:p-6">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">1. What do they keep asking you?</h2>
        <p className="mt-1 text-sm text-sub">
          Think of the last few {trade.who}. What did they ask before they said yes? Put the one you hear most first. Up to {ASK_MAX}.
        </p>
        {aware.asks.length > 0 && (
          <ul className="mt-4 space-y-2">
            {aware.asks.map((q, i) => (
              <li key={q} className="flex items-center gap-3 rounded-xl border border-line bg-card2/60 px-3 py-2">
                <span className="font-mono text-xs text-accent">{i + 1}</span>
                <span className="min-w-0 flex-1 text-ink">{q}</span>
                <form action={awareRemove}>
                  {hidden}
                  <input type="hidden" name="ask" value={q} />
                  <button className="text-xs font-semibold text-faint underline underline-offset-4 hover:text-err" aria-label={`Remove: ${q}`}>
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
        {aware.asks.length < ASK_MAX && (
          <>
            <form action={awareAdd} className="mt-4 flex flex-col gap-2 sm:flex-row">
              {hidden}
              <input name="ask" required maxLength={ASK_LEN} autoComplete="off" className="input flex-1" placeholder="The way they say it" aria-label="A question your customers ask" />
              <button className="btn btn-primary justify-center">Add it</button>
            </form>
            {starters.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="self-center text-xs text-faint">Or tap one:</span>
                {starters.map((q) => (
                  <form key={q} action={awareAdd}>
                    {hidden}
                    <input type="hidden" name="ask" value={q} />
                    <button className="chip transition hover:border-accent/60">{q}</button>
                  </form>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* 2 · ideas */}
      {ideas.length > 0 && (
        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            {`2. ${ideas.length} ideas. Pick the ones you'd really do.`}
          </h2>
          <p className="mt-1 text-sm text-sub">Each question gives five. The strongest are first, with why. Three is plenty to start.</p>
          {top.length > 0 && <IdeaList title="Strongest" ideas={top} hidden={hidden} why />}
          {strong.length > 0 && (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-semibold text-sub hover:text-ink">Also strong ({strong.length})</summary>
              <IdeaList ideas={strong} hidden={hidden} />
            </details>
          )}
          {more.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-semibold text-sub hover:text-ink">The rest ({more.length})</summary>
              <IdeaList ideas={more} hidden={hidden} />
            </details>
          )}
        </section>
      )}

      {/* 3 + 4 · make it, and say it went out */}
      {mine.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">3. Make it. Then say it went out.</h2>
            <p className="mt-1 text-sm text-sub">
              {outCount} of {mine.length} out. One idea can go out four ways. Posting is only one of them.
            </p>
          </div>
          {mine.map((idea) => {
            const done = aware.out[idea.id];
            return (
              <div key={idea.id} className={`card p-5 ${done ? "!border-ok/50" : ""}`}>
                <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-accent">{FRAMES[idea.frame].name}</p>
                <p className="mt-1 font-display text-xl font-extrabold leading-tight text-ink">{idea.text}</p>
                <ul className="mt-3 space-y-2">
                  {waysFor(idea, trade).map((w) => (
                    <li key={w.name} className="text-sm leading-relaxed text-sub">
                      <span className="font-semibold text-ink">{w.name}.</span> {w.how}
                    </li>
                  ))}
                </ul>
                {done ? (
                  <form action={awareOut} className="mt-4 flex flex-wrap items-center gap-3">
                    {hidden}
                    <input type="hidden" name="idea" value={idea.id} />
                    <input type="hidden" name="undo" value="1" />
                    <p className="text-sm font-semibold text-ok">
                      ✓ Out · {fmtDate(done.on)}
                      {done.note ? ` · ${done.note}` : ""}
                    </p>
                    <button className="text-xs font-semibold text-faint underline underline-offset-4 hover:text-ink">Take it back</button>
                  </form>
                ) : (
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <form action={awareOut} className="flex flex-1 flex-col gap-2 sm:flex-row">
                      {hidden}
                      <input type="hidden" name="idea" value={idea.id} />
                      <input name="note" maxLength={NOTE_LEN} autoComplete="off" className="input flex-1" placeholder="Where it went: a link, or a few words" aria-label="Where it went" />
                      <button className="btn btn-primary justify-center">It went out ✓</button>
                    </form>
                    <form action={awarePick}>
                      {hidden}
                      <input type="hidden" name="idea" value={idea.id} />
                      <button className="text-xs font-semibold text-faint underline underline-offset-4 hover:text-ink">Not this one</button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
          <p className="text-sm text-faint">This gets the right people thinking of you. How many answer is up to your market, and nobody can promise you that.</p>
        </section>
      )}
    </div>
  );
}

function IdeaList({ title, ideas, hidden, why = false }: { title?: string; ideas: ReturnType<typeof ideasFor>; hidden: React.ReactNode; why?: boolean }) {
  return (
    <div className="mt-4">
      {title && <p className="eyebrow mb-2">{title}</p>}
      <ul className="space-y-2">
        {ideas.map((idea) => (
          <li key={idea.id} className="rounded-xl border border-line bg-card2/60 p-3">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-faint">{FRAMES[idea.frame].name}</p>
                <p className="mt-0.5 font-semibold leading-snug text-ink">{idea.text}</p>
                {why && <p className="mt-1 text-sm leading-snug text-sub">{idea.why}</p>}
              </div>
              <form action={awarePick}>
                {hidden}
                <input type="hidden" name="idea" value={idea.id} />
                <button className="btn btn-ghost !px-3 !py-1.5 text-sm">I&apos;d do this</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
