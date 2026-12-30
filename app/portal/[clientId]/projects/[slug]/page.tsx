/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Curriculum } from "@/components/Curriculum";
import { TaskCard } from "@/components/TaskCard";
import { Thread } from "@/components/Thread";
import { ProjectPulse } from "@/components/ProjectPulse";
import { PlanView } from "@/components/plan/PlanView";
import { ConnectCard } from "@/components/plan/ConnectCard";
import { connectorAddress } from "@/lib/connector";
import { getSettings } from "@/lib/settings";
import { planState } from "@/lib/plan";
import { requireUser } from "@/lib/auth";
import { isSample } from "@/lib/sample";
import { fmtDate } from "@/lib/meta";
import { getLessonProgress, viewItem, loadProject } from "@/lib/progress";

export const dynamic = "force-dynamic";

export default async function PortalProject({
  params,
}: {
  params: Promise<{ clientId: string; slug: string }>;
}) {
  const { clientId, slug } = await params;
  const project = await loadProject(slug);
  // only this client's own projects render here (layout enforces who can be clientId)
  if (!project || project.business.clientId !== clientId) notFound();
  const viewer = await requireUser(); // the session user: the client, or the admin viewing as them
  const done = await getLessonProgress(clientId);
  const sections = project.sections.map((s) => ({ ...s, items: s.items.map((it) => viewItem(it, done)) }));
  const watchFor = (t: (typeof project.tasks)[number]) =>
    t.lessons.map((tl) => ({ lessonId: tl.lessonId, title: tl.lesson.title, done: done.has(tl.lessonId) }));

  // A plan project leads with the board. Its weekly moves live there, so they
  // stay out of the plain to-do lists and the folder view below.
  const plan = planState(project.plan, sections, project.tasks);
  if (plan) {
    // on the sample client the owner sees (and taps) what a member would
    const sample = isSample(project.business.client.user.email);
    const coach = viewer.role === "ADMIN" && !sample;
    // "Use it inside Claude": the member's own, once the owner has switched it on (the sample can always try it)
    const member = project.business.client;
    const canConnect = !plan.needsIntake && (sample ? viewer.role === "ADMIN" : viewer.role === "CLIENT" && (await getSettings()).connector);
    const first = project.business.client.user.name.split(" ")[0];
    const extraTasks = project.tasks.filter((t) => !t.pieceKey);
    const extraSections = sections.filter((s) => !s.pieceKey);
    // on their own: no thread, unless the coach has already written in it
    const showThread = plan.plan.mode === "COACHED" || project.messages.length > 0;
    return (
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-10 sm:px-6 sm:py-12">
        <div>
          <Link href={`/portal/${clientId}`} className="text-sm text-faint hover:text-sub">
            ← Your portal
          </Link>
          <h1 className="mt-2 font-display text-3xl font-black text-ink">{project.business.name}</h1>
          <p className="text-sm text-faint">{project.title}</p>
        </div>

        <PlanView projectId={project.id} state={plan} coach={coach} clientId={clientId} first={first} />

        {/* A first week is three things: the move, their line, done for today.
            Until one piece is in place the other tools wait behind one line. */}
        {(() => {
          const tools = (
            <>
        {/* everything they've made, in one place */}
        {!plan.needsIntake && (
          <Link href={`/portal/${clientId}/projects/${slug}/work`} className="card card-hover flex flex-wrap items-center gap-x-4 gap-y-2 p-5">
            <div className="min-w-0 flex-1">
              <p className="eyebrow">Your work so far</p>
              <p className="mt-1 font-display text-xl font-extrabold tracking-tight text-ink">Everything you&apos;ve made, in one place.</p>
              <p className="mt-1 text-sm text-sub">What you turned in, what was said back, what went out, and your notes. This is your business being built.</p>
            </div>
            <span className="btn btn-ghost text-sm">Open →</span>
          </Link>
        )}

        {/* the builders: tools that work on one part of the business */}
        {!plan.needsIntake && (
          <Link href={`/portal/${clientId}/projects/${slug}/awareness`} className="card card-hover flex flex-wrap items-center gap-x-4 gap-y-2 p-5">
            <div className="min-w-0 flex-1">
              <p className="eyebrow">Builder · Awareness</p>
              <p className="mt-1 font-display text-xl font-extrabold tracking-tight text-ink">Turn what customers ask into things to put out.</p>
              <p className="mt-1 text-sm text-sub">
                {plan.plan.aware.asks.length
                  ? `${plan.plan.aware.asks.length} question${plan.plan.aware.asks.length === 1 ? "" : "s"} in · ${plan.plan.aware.picks.length} picked · ${Object.keys(plan.plan.aware.out).length} out`
                  : "Not posting more. Answering what they already ask: online, in person, and to people you already have."}
              </p>
            </div>
            <span className="btn btn-ghost text-sm">
              Open <span aria-hidden>→</span>
            </span>
          </Link>
        )}

        {!plan.needsIntake && (
          <p className="text-sm text-sub">
            Hit a word you don&apos;t know?{" "}
            <Link href="/words" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
              Business words, in plain words →
            </Link>
          </p>
        )}

        {canConnect && <ConnectCard clientId={clientId} has={!!member.connectorHash} since={member.connectorAt ? fmtDate(member.connectorAt) : null} address={connectorAddress()} />}
            </>
          );
          // `had` is what they ticked as already in place: it isn't a win made here
          return plan.count - plan.had === 0 && !coach && !plan.needsIntake ? (
            <details className="group rounded-2xl border border-dashed border-line px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-sub hover:text-ink [&::-webkit-details-marker]:hidden">
                <span>
                  More tools <span className="font-normal text-faint">· they&apos;ll make more sense after your first win</span>
                </span>
                <span className="text-accent transition group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <div className="mt-5 space-y-6">{tools}</div>
            </details>
          ) : (
            tools
          );
        })()}

        {extraTasks.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-2xl font-extrabold tracking-tight text-ink">Also on the list</h2>
            <div className="space-y-3">
              {extraTasks.map((t) => (
                <TaskCard key={t.id} task={t} perspective="CLIENT" watch={watchFor(t)} clientId={clientId} />
              ))}
            </div>
          </section>
        )}

        {extraSections.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-2xl font-extrabold tracking-tight text-ink">More from your coach</h2>
            <Curriculum sections={extraSections} completable clientId={clientId} />
          </section>
        )}

        {showThread ? (
          <section className="card p-5">
            <h2 className="mb-4 font-display text-2xl font-extrabold tracking-tight text-ink">Your coach</h2>
            <Thread projectId={project.id} messages={project.messages} viewerId={viewer.id} />
          </section>
        ) : (
          <p className="text-sm text-faint">
            On your own, you check your work against the list, and a person reads what you turn in. Want someone working through it with you each week?{" "}
            <Link href="/start" className="font-semibold text-sub underline decoration-accent decoration-2 underline-offset-4 hover:text-ink">
              Talk to us about coaching
            </Link>
          </p>
        )}
      </div>
    );
  }

  const yourTasks = project.tasks.filter((t) => t.assignedTo === "CLIENT");
  const michaelsTasks = project.tasks.filter((t) => t.assignedTo === "ADMIN");

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div>
        <Link href={`/portal/${clientId}`} className="text-sm text-faint hover:text-sub">
          ← Your portal
        </Link>
        <div className="mt-2 flex items-center gap-4">
          {project.business.logoUrl && <img src={project.business.logoUrl} alt="" className="h-14 w-14 rounded-2xl" />}
          <div>
            <h1 className="font-display text-3xl font-black text-ink">{project.title}</h1>
            <p className="text-sm text-faint">
              {project.business.name} · due {fmtDate(project.dueDate)}
            </p>
          </div>
        </div>
        {project.description && <p className="mt-3 max-w-3xl text-sub">{project.description}</p>}
      </div>

      <ProjectPulse tasks={project.tasks} items={sections.flatMap((s) => s.items)} />

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-lg font-bold text-ink">📋 Your to-dos ({yourTasks.length})</h2>
            <div className="space-y-3">
              {yourTasks.map((t) => (
                <TaskCard key={t.id} task={t} perspective="CLIENT" watch={watchFor(t)} clientId={clientId} />
              ))}
              {yourTasks.length === 0 && <p className="text-sm text-faint">Nothing on your plate right now.</p>}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-bold text-ink">🚀 What Michael owes you ({michaelsTasks.length})</h2>
            <div className="space-y-3">
              {michaelsTasks.map((t) => (
                <TaskCard key={t.id} task={t} perspective="CLIENT" watch={watchFor(t)} clientId={clientId} />
              ))}
              {michaelsTasks.length === 0 && <p className="text-sm text-faint">Nothing pending from Michael.</p>}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="mb-4 text-lg font-bold text-ink">💬 Thread with Michael</h2>
          <Thread projectId={project.id} messages={project.messages} viewerId={viewer.id} />
        </section>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">📚 Project content</h2>
        <p className="mb-4 text-sm text-faint">Work through these in order and mark each one complete. Course videos marked 🔗 synced count everywhere: watch one once and it&apos;s checked off in your course and every project.</p>
        <Curriculum sections={sections} completable clientId={clientId} />
      </section>
    </div>
  );
}
