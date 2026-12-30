import Link from "next/link";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { TaskCard } from "@/components/TaskCard";
import { daysSince, fmtDate, isOverdue } from "@/lib/meta";
import { LOOK_MARK, planState, readPlan, weekLabel, weekOf } from "@/lib/plan";
import { findPiece } from "@/lib/board";
import { lookNote } from "@/lib/actions";
import { SampleCard } from "@/components/admin/SampleCard";
import { OpenCard } from "@/components/admin/OpenCard";
import { getSettings } from "@/lib/settings";
import { isSample } from "@/lib/sample";

export const dynamic = "force-dynamic";

// One line per client on the plan: what they need from you right now.
// Sorted so the ones waiting on YOU come first, then the quiet ones.
type Need = { rank: number; tone: string; what: string; detail: string };

export default async function AdminDashboard() {
  const [planProjects, needsReview, myOpenTasks, waitingOnClients, activeProjects, recentMessages] = await Promise.all([
    db.project.findMany({
      where: { status: "ACTIVE", NOT: { plan: { equals: Prisma.DbNull } } },
      include: { tasks: true, sections: true, business: { include: { client: { include: { user: true } } } } },
    }),
    // things clients submitted that you need to approve
    db.task.findMany({
      where: { assignedTo: "CLIENT", status: "SUBMITTED" },
      include: { project: { include: { business: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    // things you owe
    db.task.findMany({
      where: { assignedTo: "ADMIN", status: { in: ["OPEN", "CHANGES_REQUESTED"] } },
      include: { project: { include: { business: true } } },
      orderBy: { dueDate: "asc" },
    }),
    // things clients owe you
    db.task.findMany({
      where: { assignedTo: "CLIENT", status: { in: ["OPEN", "CHANGES_REQUESTED"] } },
      include: { project: { include: { business: true } } },
      orderBy: { dueDate: "asc" },
    }),
    db.project.count({ where: { status: "ACTIVE" } }),
    db.message.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { author: true, project: { include: { business: true } } },
    }),
  ]);

  const onPlan = planProjects
    .flatMap((p) => {
      const state = planState(p.plan, p.sections.map((s) => ({ ...s, items: [] })), p.tasks);
      if (!state) return [];
      const cur = state.current;
      const idle = daysSince(Math.max(p.createdAt.getTime(), ...p.tasks.map((t) => t.updatedAt.getTime())));
      let need: Need;
      if (cur?.task.status === "SUBMITTED") {
        need = { rank: 0, tone: "text-warn", what: `Review: ${cur.piece.name}`, detail: "Turned in. Waiting on you." };
      } else if (!state.needsIntake && !cur && state.plan.mode === "COACHED") {
        const start = state.list.find((r) => r.start);
        need = state.lessonsLeft
          ? { rank: 3, tone: "text-sub", what: "This week's questions aren't answered yet", detail: "Four taps on their side. Or do them together on a call." }
          : { rank: 1, tone: "text-accent", what: "No play picked for this week", detail: start ? `They can pick, or you can assign. Start here: ${start.piece.name}` : "The board is full." };
      } else if (state.needsIntake) {
        need = { rank: idle >= 3 ? 2 : 4, tone: idle >= 3 ? "text-err" : "text-sub", what: "Hasn't started yet", detail: idle >= 3 ? `Quiet for ${idle} days. Do the start card with them on a call.` : "Just added." };
      } else if (cur && isOverdue(cur.task.dueDate)) {
        need = { rank: 2, tone: "text-err", what: `Late: ${cur.piece.name}`, detail: `Was due ${fmtDate(cur.task.dueDate)}. A nudge: “Do step one and turn in what you have.”` };
      } else if (cur) {
        need = { rank: 5, tone: "text-ok", what: `Building: ${cur.piece.name}`, detail: `${weekLabel(cur.piece, cur.week)} · due ${fmtDate(cur.task.dueDate)}` };
      } else {
        need = { rank: 6, tone: "text-sub", what: "Picking their next piece", detail: "On their own." };
      }
      return [{ p, state, need }];
    })
    .sort((a, b) => a.need.rank - b.need.rank);
  // a plan's weekly move is shown in the list above, so it stays out of the task lists
  const reviewTasks = needsReview.filter((t) => !t.pieceKey);
  const waiting = waitingOnClients.filter((t) => !t.pieceKey);

  // work that members on their own checked themselves, that no person has answered yet
  const toRead = planProjects
    .filter((p) => readPlan(p.plan)?.mode === "SOLO" && !isSample(p.business.client.user.email))
    .flatMap((p) =>
      p.tasks
        .filter((t) => t.status === "APPROVED" && t.submissionNote && t.pieceKey && daysSince(t.updatedAt.getTime()) <= 30 && !(t.reviewNote ?? "").includes(LOOK_MARK))
        .map((t) => ({ t, p })),
    )
    .sort((a, b) => b.t.updatedAt.getTime() - a.t.updatedAt.getTime())
    .slice(0, 8);

  const settings = await getSettings();
  const anyReal = planProjects.some((p) => !isSample(p.business.client.user.email));

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <div>
        <h1 className="font-display text-3xl font-black text-ink">Mission Control 🎛️</h1>
        <p className="mt-1 text-sub">Everything that needs your attention, across every project.</p>
      </div>

      {/* can someone buy today? */}
      <OpenCard settings={settings} />

      {/* nobody real on a plan yet: lead with "see what a member sees" */}
      {!anyReal && <SampleCard first />}

      {toRead.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-ink">📥 Made on their own. Read it and say one thing.</h2>
          <p className="mb-3 mt-1 text-sm text-sub">They checked this themselves, so it already counts. One line from a person is the part they can&apos;t get anywhere else.</p>
          <div className="space-y-3">
            {toRead.map(({ t, p }) => (
              <div key={t.id} className="card p-5">
                <p className="font-display text-lg font-bold leading-tight text-ink">
                  {p.business.client.user.name} <span className="font-sans text-sm font-normal text-faint">· {findPiece(t.pieceKey)?.name ?? t.title} · {fmtDate(t.updatedAt)}</span>
                </p>
                <p className="mt-2 whitespace-pre-line break-words rounded-xl border border-line bg-paper px-3 py-2 text-[0.95rem] text-ink">{t.submissionNote}</p>
                <form action={lookNote} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
                  <input type="hidden" name="taskId" value={t.id} />
                  <textarea name="note" required rows={2} maxLength={800} className="input flex-1" placeholder="What worked. The one thing to fix." aria-label={`A note for ${p.business.client.user.name}`} />
                  <button className="btn btn-primary text-sm">Send it</button>
                </form>
              </div>
            ))}
          </div>
        </section>
      )}

      {onPlan.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-ink">🚀 Who needs you this week</h2>
          <div className="space-y-2">
            {onPlan.map(({ p, state, need }) => (
              <Link
                key={p.id}
                href={`/admin/projects/${p.slug}`}
                className="card card-hover grid gap-x-4 gap-y-1 px-5 py-4 sm:grid-cols-[minmax(0,13rem)_1fr_auto] sm:items-center"
              >
                <div>
                  <p className="font-display text-lg font-bold leading-tight text-ink">{p.business.client.user.name}</p>
                  <p className="truncate text-xs text-faint">{p.business.name}</p>
                </div>
                <div>
                  <p className={`font-semibold ${need.tone}`}>{need.what}</p>
                  <p className="text-sm text-sub">{need.detail}</p>
                </div>
                <p className="font-mono text-xs text-sub sm:text-right">
                  {state.needsIntake ? "not started" : `${state.count} of ${state.total} · ${weekOf(state).toLowerCase()}`}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Needs your review", value: needsReview.length, tone: "text-warn" },
          { label: "You owe", value: myOpenTasks.length, tone: "text-accent" },
          { label: "Active projects", value: activeProjects, tone: "text-ok" },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <p className={`font-display text-3xl font-black ${s.tone}`}>{s.value}</p>
            <p className="mt-1 text-sm text-sub">{s.label}</p>
          </div>
        ))}
      </div>

      {reviewTasks.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-ink">📥 Submitted — review these</h2>
          <div className="space-y-3">
            {reviewTasks.map((t) => (
              <div key={t.id}>
                <Link
                  href={`/admin/projects/${t.project.slug}`}
                  className="mb-1 block text-xs text-faint hover:text-accent"
                >
                  {t.project.business.name} · {t.project.title}
                </Link>
                <TaskCard task={t} perspective="ADMIN" />
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">🔧 Your task list</h2>
        {myOpenTasks.length === 0 && <p className="text-sm text-faint">Nothing on your plate. Rare air. 🎉</p>}
        <div className="space-y-3">
          {myOpenTasks.map((t) => (
            <div key={t.id}>
              <Link
                href={`/admin/projects/${t.project.slug}`}
                className="mb-1 block text-xs text-faint hover:text-accent"
              >
                {t.project.business.name} · {t.project.title}
              </Link>
              <TaskCard task={t} perspective="ADMIN" />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">⏳ Waiting on clients</h2>
        <div className="overflow-hidden rounded-xl border border-line">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-line">
              {waiting.map((t) => (
                <tr key={t.id} className="bg-card hover:bg-card2">
                  <td className="px-4 py-3 text-ink">{t.title}</td>
                  <td className="px-4 py-3 text-faint">
                    <Link href={`/admin/projects/${t.project.slug}`} className="hover:text-accent">
                      {t.project.business.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right text-faint">due {fmtDate(t.dueDate)}</td>
                </tr>
              ))}
              {waiting.length === 0 && (
                <tr>
                  <td className="px-4 py-3 text-faint">Clients are all caught up.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">💬 Latest in the threads</h2>
        <div className="space-y-2">
          {recentMessages.map((m) => (
            <Link
              key={m.id}
              href={`/admin/projects/${m.project.slug}`}
              className="block rounded-xl border border-line bg-card px-4 py-3 text-sm hover:border-accent/40"
            >
              <span className="font-semibold text-ink">{m.author.name}</span>
              <span className="text-faint"> in {m.project.business.name} · {m.project.title}: </span>
              <span className="text-sub">{m.body.slice(0, 90)}{m.body.length > 90 ? "…" : ""}</span>
            </Link>
          ))}
        </div>
      </section>

      {anyReal && <SampleCard first={false} />}
    </div>
  );
}
