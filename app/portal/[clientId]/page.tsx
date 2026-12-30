/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Avatar } from "@/components/Avatar";
import { PROJECT_STATUS, fmtDate } from "@/lib/meta";
import { getLessonProgress, percent } from "@/lib/progress";
import { RocketGauge } from "@/components/board/RocketGauge";
import { PART_NAME, partCounts } from "@/lib/board";
import { planState, weekLabel, weekOf } from "@/lib/plan";
import { DAY_NAME } from "@/lib/course";

export const dynamic = "force-dynamic";

export default async function ClientPortal({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await params;
  const client = await db.client.findUnique({
    where: { id: clientId },
    include: {
      user: true,
      businesses: { include: { projects: { include: { tasks: true, sections: true } } } },
      enrollments: { include: { course: { include: { modules: { include: { lessons: { select: { id: true } } } } } } } },
    },
  });
  if (!client) notFound();
  const done = await getLessonProgress(clientId);

  const all = client.businesses.flatMap((b) => b.projects.map((p) => ({ ...p, business: b })));
  // plans lead the page; their weekly move is shown there, not in the waiting list
  const plans = all.flatMap((p) => {
    const state = planState(p.plan, p.sections.map((s) => ({ ...s, items: [] })), p.tasks);
    return state ? [{ project: p, state }] : [];
  });
  const projects = all.filter((p) => !plans.some((x) => x.project.id === p.id));
  const owedByMe = all.flatMap((p) =>
    p.tasks.filter((t) => !t.pieceKey && t.assignedTo === "CLIENT" && (t.status === "OPEN" || t.status === "CHANGES_REQUESTED"))
  );

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex items-center gap-4">
        <Avatar src={client.user.avatarUrl} name={client.user.name} size={56} />
        <div>
          <h1 className="font-display text-3xl font-black text-ink">Hey, {client.user.name.split(" ")[0]} 👋</h1>
          <p className="text-sm text-faint">Your Messy Launch home base</p>
        </div>
      </div>

      {plans.map(({ project: p, state }) => {
        const cur = state.current;
        const headline = state.needsIntake
          ? "Start here: three taps."
          : cur
            ? cur.task.status === "SUBMITTED"
              ? `Turned in: ${cur.piece.name}`
              : cur.task.status === "CHANGES_REQUESTED"
                ? `One more pass: ${cur.piece.name}`
                : `Your move: ${cur.piece.name}`
            : state.lessonsLeft && state.stage && state.stage !== "LAUNCH"
              ? `${PART_NAME[state.stage]}: four quick questions.`
              : state.list.length
                ? "Pick your next play."
                : "Every piece is in place.";
        const sub = state.needsIntake
          ? "What you want from this, and the day you'll work on it. Then step one."
          : cur
            ? cur.task.status === "SUBMITTED"
              ? "It's with your coach. You'll hear what worked, one thing to fix, and the call."
              : cur.task.dueDate ? `${weekLabel(cur.piece, cur.week)} · due ${fmtDate(cur.task.dueDate)}` : `${weekLabel(cur.piece, cur.week)} · at your pace`
            : state.lessonsLeft
              ? "Each answer goes onto your page. Then you pick one play."
              : "One to do now. Star the ones you want to get to.";
        // Once they've started, home is their desk: the rocket as the gauge,
        // this week's move as a note, their line pinned beside it, wins stamped below.
        if (!state.needsIntake) {
          const href = `/portal/${client.id}/projects/${p.slug}`;
          const said = state.plan.log[state.plan.log.length - 1]?.next;
          const line = state.plan.profile.line?.t;
          const filled = Object.keys(state.plan.profile).length;
          const wins = state.weeks.filter((w) => w.task.status === "APPROVED");
          return (
            <section key={p.id} className="card mt-8 !border-accent/50 p-5 sm:p-7" aria-label={`${p.business.name}: your plan`}>
              <div className="grid grid-cols-[4.5rem_1fr] items-start gap-5 sm:grid-cols-[7rem_1fr] sm:gap-7">
                <div className="text-center">
                  <RocketGauge counts={partCounts(state.placed)} lit={state.launched} className="mx-auto h-28 w-auto sm:h-40" title={`${state.count} of ${state.total} pieces in place`} />
                  <p className="mt-2 font-mono text-[0.68rem] leading-tight text-sub">
                    {state.count} of {state.total}
                    <br />
                    in place
                  </p>
                </div>
                <div className="grid min-w-0 gap-6 lg:grid-cols-[1.2fr_1fr]">
                  <Link href={href} className="sheet block transition-transform hover:-translate-y-0.5">
                    <p className="sheet-tag">
                      {weekOf(state)}
                      {state.plan.day ? ` · your day: ${DAY_NAME[state.plan.day]}` : ""}
                    </p>
                    <p className="mt-1.5 font-display text-[clamp(1.45rem,5.2vw,2.05rem)] font-extrabold leading-[1.05] tracking-tight">{headline}</p>
                    <p className="mt-1.5 opacity-80">{sub}</p>
                    {state.plan.whyNow && (
                      <p className="mt-3 border-t border-current/15 pt-2 text-sm">
                        <span className="opacity-60">{state.plan.mode === "COACHED" ? "The goal we agreed: " : "What you're here for: "}</span>
                        <span className="font-semibold">{state.plan.whyNow}</span>
                      </p>
                    )}
                    {said && (
                      <p className="sheet-hand mt-3 text-[1.4rem]">
                        <span className="opacity-60">Next, you said: </span>
                        {said}
                      </p>
                    )}
                    <span className="btn btn-primary mt-4 !py-2 text-sm">
                      Open your plan <span aria-hidden>→</span>
                    </span>
                  </Link>
                  <Link href={`${href}#page`} className="sheet block transition-transform hover:-translate-y-0.5" style={{ transform: "rotate(1.1deg)" }}>
                    <p className="sheet-tag">Your page · {state.trade.label}</p>
                    {line ? (
                      <p className="sheet-hand mt-2 text-[1.5rem]">{line}</p>
                    ) : (
                      <p className="mt-2 opacity-75">Your one line goes here, in your own words, after the first four questions.</p>
                    )}
                    <p className="sheet-tag mt-3">{filled} of 16 lines filled in</p>
                  </Link>
                </div>
              </div>
              {wins.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-3 border-t border-line pt-5" aria-label="In place so far">
                  {wins.map((w) => (
                    <li key={w.task.id} className="stamp">
                      <small>In place · {weekLabel(w.piece, w.week).toLowerCase()}</small>
                      {w.piece.name}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        }
        return (
          <Link
            key={p.id}
            href={`/portal/${client.id}/projects/${p.slug}`}
            className="card card-hover mt-8 grid grid-cols-[5.5rem_1fr] items-center gap-5 !border-accent/50 p-5 sm:grid-cols-[7rem_1fr] sm:gap-7 sm:p-7"
          >
            <RocketGauge counts={partCounts(state.placed)} lit={state.launched} className="h-32 w-auto sm:h-40" title={`${state.count} of ${state.total} pieces in place`} />
            <div>
              <p className="eyebrow">
                {p.business.name} · {state.needsIntake ? "your plan" : weekOf(state)}
              </p>
              <p className="mt-2 font-display text-[clamp(1.5rem,5.4vw,2.2rem)] font-extrabold leading-[1.05] tracking-tight text-ink">{headline}</p>
              <p className="mt-1.5 text-sub">{sub}</p>
              <p className="mt-4 flex flex-wrap items-center gap-3">
                <span className="btn btn-primary !py-2 text-sm">
                  {state.needsIntake ? "Start" : "Open your plan"} <span aria-hidden>→</span>
                </span>
                {!state.needsIntake && (
                  <span className="font-mono text-xs text-sub">
                    {state.count} of {state.total} in place
                  </span>
                )}
              </p>
            </div>
          </Link>
        );
      })}

      {owedByMe.length > 0 && (
        <div className="mt-8 rounded-2xl border border-warn/30 bg-warn/5 p-5">
          <p className="font-bold text-warn">🔔 Michael is waiting on {owedByMe.length} thing{owedByMe.length === 1 ? "" : "s"} from you</p>
          <ul className="mt-2 space-y-1 text-sm text-sub">
            {owedByMe.map((t) => (
              <li key={t.id}>
                • {t.title} <span className="text-faint">(due {fmtDate(t.dueDate)})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(projects.length > 0 || plans.length === 0) && (
      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-bold text-ink">🤝 Your projects</h2>
        <div className="space-y-4">
          {projects.map((p) => {
            const status = PROJECT_STATUS[p.status] ?? PROJECT_STATUS.ACTIVE;
            return (
              <Link
                key={p.id}
                href={`/portal/${client.id}/projects/${p.slug}`}
                className="flex items-center gap-4 card card-hover p-5"
              >
                {p.business.logoUrl && <img src={p.business.logoUrl} alt="" className="h-12 w-12 rounded-xl" />}
                <div>
                  <p className="font-bold text-ink">{p.title}</p>
                  <p className="text-xs text-faint">
                    {p.business.name} · due {fmtDate(p.dueDate)}
                  </p>
                </div>
                <span className={`ml-auto rounded-full border px-2.5 py-0.5 text-xs ${status.color}`}>{status.label}</span>
              </Link>
            );
          })}
          {projects.length === 0 && <p className="text-sm text-faint">No projects yet.</p>}
        </div>
      </section>
      )}

      {(client.enrollments.length > 0 || plans.length === 0) && (
      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-bold text-ink">🎓 Your courses</h2>
        <div className="space-y-4">
          {client.enrollments.map((e) => {
            const ids = e.course.modules.flatMap((m) => m.lessons.map((l) => l.id));
            const watched = ids.filter((id) => done.has(id)).length;
            const pct = percent(watched, ids.length);
            return (
            <Link
              key={e.id}
              href={`/portal/${client.id}/courses/${e.course.slug}`}
              className="block card card-hover p-5"
            >
              <p className="font-bold text-ink">{e.course.title}</p>
              <p className="mt-1 text-xs text-faint">
                {e.course.durationWeeks}-week pace · {e.course.modules.length} modules ·{" "}
                {ids.length} lessons · started {new Date(e.startedAt).toLocaleDateString()}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-card2">
                  <div className="h-full rounded-full bg-ok" style={{ width: `${pct}%` }} />
                </div>
                <span className="font-mono text-xs text-sub">
                  {watched}/{ids.length} · {pct}%
                </span>
              </div>
            </Link>
            );
          })}
          {client.enrollments.length === 0 && <p className="text-sm text-faint">No courses yet.</p>}
        </div>
      </section>
      )}
    </div>
  );
}
