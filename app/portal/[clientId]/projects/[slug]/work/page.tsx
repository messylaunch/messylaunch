import Link from "next/link";
import { notFound } from "next/navigation";
import { PARTS, findPiece, tradeOrOther } from "@/lib/board";
import { ideasFor } from "@/lib/aware";
import { fmtDate } from "@/lib/meta";
import { LOOK_MARK, readPlan } from "@/lib/plan";
import { loadProject } from "@/lib/progress";

export const dynamic = "force-dynamic";

// Your work so far: everything a member has made on their plan, by step. It
// only reads what the plan already keeps. The layout above this page has
// already checked who may see this client.
export default async function WorkSoFar({ params }: { params: Promise<{ clientId: string; slug: string }> }) {
  const { clientId, slug } = await params;
  const project = await loadProject(slug);
  if (!project || project.business.clientId !== clientId) notFound();
  const plan = readPlan(project.plan);
  if (!plan) notFound();

  const trade = tradeOrOther(plan.trade);
  const back = `/portal/${clientId}/projects/${slug}`;
  const made = project.tasks
    .filter((t) => t.pieceKey && t.submissionNote)
    .map((t) => ({ t, piece: findPiece(t.pieceKey) }))
    .filter((x) => x.piece);
  const out = ideasFor(plan.aware, trade).filter((i) => plan.aware.out[i.id]);
  const line = plan.profile.line?.t;
  const log = [...plan.log].reverse().slice(0, 12);
  const inPlace = made.filter((m) => m.t.status === "APPROVED").length;
  const nothing = !made.length && !out.length && !log.length && !line;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-5 py-10 sm:px-6 sm:py-12">
      <div>
        <Link href={back} className="text-sm text-faint hover:text-sub">
          ← Your plan
        </Link>
        <p className="eyebrow mt-4">Your work so far</p>
        <h1 className="mt-1 font-display text-4xl font-black leading-[1.02] tracking-tight text-ink">What you&apos;ve made.</h1>
        <p className="mt-2 max-w-xl text-sub">
          Not lessons you read. Things that now exist in your business. {inPlace > 0 ? `${inPlace} in place so far.` : "It starts with the first one."}
        </p>
      </div>

      {nothing && (
        <div className="card p-6">
          <p className="font-display text-xl font-bold text-ink">Nothing here yet. That&apos;s normal on day one.</p>
          <p className="mt-1 text-sub">Do this step&apos;s move and turn it in. It shows up here, and it stays.</p>
          <Link href={back} className="btn btn-primary mt-4 text-sm">
            Go to this step&apos;s move →
          </Link>
        </div>
      )}

      {line && (
        <section className="sheet">
          <p className="sheet-tag">Your line</p>
          <p className="sheet-hand mt-1 text-[1.7rem]">{line}</p>
        </section>
      )}

      {PARTS.map((part) => {
        const mine = made.filter((m) => m.piece!.part === part.key);
        if (!mine.length) return null;
        return (
          <section key={part.key}>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{part.name}</h2>
            <div className="mt-3 space-y-3">
              {mine.map(({ t, piece }) => {
                const [board, person] = (t.reviewNote ?? "").split(`\n\n${LOOK_MARK}`);
                return (
                  <article key={t.id} className="card p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-lg font-bold leading-tight text-ink">{piece!.name}</p>
                      <span className={`chip ${t.status === "APPROVED" ? "border-ok/40 bg-ok/10 text-ok" : "border-warn/40 bg-warn/10 text-warn"}`}>
                        {t.status === "APPROVED" ? "In place" : t.status === "SUBMITTED" ? "Turned in" : "One more pass"} · {fmtDate(t.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-line break-words rounded-xl border border-line bg-paper px-3 py-2 text-[0.95rem] text-ink">{t.submissionNote}</p>
                    {person && (
                      <div className="mt-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3">
                        <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-accent">A person read this</p>
                        <p className="mt-1 whitespace-pre-line text-[0.98rem] leading-relaxed text-ink">{person.trim()}</p>
                      </div>
                    )}
                    {board?.trim() && <p className="mt-2 whitespace-pre-line text-sm text-sub">{board.trim()}</p>}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {out.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">What went out</h2>
          <ul className="mt-3 space-y-2">
            {out.map((i) => (
              <li key={i.id} className="card p-4">
                <p className="font-semibold text-ink">{i.text}</p>
                <p className="mt-0.5 text-sm text-sub">
                  {fmtDate(new Date(plan.aware.out[i.id].on))}
                  {plan.aware.out[i.id].note ? ` · ${plan.aware.out[i.id].note}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {log.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Your notes, day by day</h2>
          <ul className="mt-3 space-y-2">
            {log.map((n) => (
              <li key={n.on} className="rounded-xl border border-line px-4 py-3">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-faint">{fmtDate(new Date(n.on))}</p>
                {n.did && <p className="mt-1 text-ink">{n.did}</p>}
                {n.next && <p className="mt-0.5 text-sm text-sub">Next: {n.next}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
