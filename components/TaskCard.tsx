import Link from "next/link";
import { reviewTask, submitTask, reopenTask, toggleLessonComplete } from "@/lib/actions";
import { TASK_STATUS, fmtDate, isOverdue } from "@/lib/meta";

export type TaskLike = {
  id: string;
  title: string;
  details: string | null;
  assignedTo: string;
  status: string;
  dueDate: Date | null;
  submissionNote: string | null;
  reviewNote?: string | null;
};

// "Watch first" course videos picked for a task. `done` comes from the
// client's lesson progress, so a video watched anywhere shows checked here.
export type WatchItem = { lessonId: string; title: string; done: boolean };

const field =
  "w-full rounded-lg border border-line bg-card2 px-3 py-1.5 text-sm placeholder:text-faint focus:border-accent focus:outline-none";

// perspective: who is looking at this card — "ADMIN" (you) or "CLIENT".
// You submit tasks assigned to you; the other side reviews what you submitted.
export function TaskCard({
  task,
  perspective,
  watch = [],
  clientId,
}: {
  task: TaskLike;
  perspective: "ADMIN" | "CLIENT";
  watch?: WatchItem[];
  clientId?: string;
}) {
  const watched = watch.filter((w) => w.done).length;
  const mine = task.assignedTo === perspective;
  const canSubmit = mine && (task.status === "OPEN" || task.status === "CHANGES_REQUESTED");
  const canReview = !mine && task.status === "SUBMITTED";
  const status = TASK_STATUS[task.status] ?? TASK_STATUS.OPEN;
  const overdue = task.status === "OPEN" && isOverdue(task.dueDate);

  return (
    <div className="rounded-xl border border-line bg-card p-4 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
            task.assignedTo === "CLIENT"
              ? "bg-pop/15 text-pop border-pop/30"
              : "bg-accent/15 text-accent border-accent/30"
          }`}
        >
          {task.assignedTo === "CLIENT" ? "Client owes" : "Michael owes"}
        </span>
        <span className={`text-xs px-2 py-0.5 rounded-full border ${status.color}`}>{status.label}</span>
        <span className={`ml-auto text-xs ${overdue ? "text-err font-semibold" : "text-faint"}`}>
          {overdue ? "⚠ overdue — " : "due "}
          {fmtDate(task.dueDate)}
        </span>
      </div>
      <p className="font-medium text-ink">{task.title}</p>
      {task.details && <p className="text-sm text-sub">{task.details}</p>}
      {watch.length > 0 && (
        <div className="rounded-lg border border-dashed border-line bg-card2/60 px-3 py-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-faint">
            📺 Watch first · {watched}/{watch.length}
          </p>
          <ul className="mt-1.5 space-y-1">
            {watch.map((w) => (
              <li key={w.lessonId} className="flex items-center gap-2 text-sm">
                {clientId ? (
                  <form action={toggleLessonComplete}>
                    <input type="hidden" name="lessonId" value={w.lessonId} />
                    <input type="hidden" name="clientId" value={clientId} />
                    <button
                      aria-label={w.done ? `Mark ${w.title} as not watched` : `Mark ${w.title} as watched`}
                      className={`grid h-5 w-5 place-items-center rounded border text-xs ${
                        w.done ? "border-ok bg-ok/20 text-ok" : "border-line text-transparent hover:border-ok/60"
                      }`}
                    >
                      ✓
                    </button>
                  </form>
                ) : (
                  <span className={w.done ? "text-ok" : "text-faint"}>{w.done ? "✓" : "○"}</span>
                )}
                {clientId && perspective === "CLIENT" ? (
                  <Link
                    href={`/portal/${clientId}/lessons/${w.lessonId}`}
                    className={`hover:underline ${w.done ? "text-faint line-through" : "text-ink"}`}
                  >
                    {w.title}
                  </Link>
                ) : (
                  <span className={w.done ? "text-faint line-through" : "text-ink"}>{w.title}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {task.submissionNote && (
        <p className="text-sm rounded-lg bg-card2 border border-line px-3 py-2 text-sub">
          <span className="text-faint">Turned in:</span> {task.submissionNote}
        </p>
      )}

      {task.reviewNote && (
        <div className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-ink">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-accent">
            {task.assignedTo === "CLIENT" ? "Feedback" : "Their note"}
          </p>
          <p className="mt-1 whitespace-pre-line">{task.reviewNote}</p>
        </div>
      )}

      {canSubmit && (
        <form action={submitTask} className="flex gap-2 pt-1">
          <input type="hidden" name="taskId" value={task.id} />
          <input
            name="submissionNote"
            placeholder="What are you turning in? (note or link)"
            className="flex-1 rounded-lg border border-line bg-card2 px-3 py-1.5 text-sm placeholder:text-faint focus:border-accent focus:outline-none"
          />
          <button className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-accent-ink hover:brightness-110">
            Submit
          </button>
        </form>
      )}

      {canReview && (
        <form action={reviewTask} className="space-y-2 pt-1">
          <input type="hidden" name="taskId" value={task.id} />
          {perspective === "ADMIN" ? (
            // the coach's review: three short lines beat one long paragraph
            <div className="grid gap-2 sm:grid-cols-3">
              <input name="worked" maxLength={600} placeholder="What worked" aria-label="What worked" className={field} />
              <input name="fix" maxLength={600} placeholder="One thing to fix" aria-label="One thing to fix" className={field} />
              <input name="call" maxLength={600} placeholder="The call: good to use?" aria-label="The call" className={field} />
            </div>
          ) : (
            <input name="reviewNote" maxLength={600} placeholder="Anything to add? (optional)" aria-label="A note" className={field} />
          )}
          <div className="flex gap-2">
            <button
              name="decision"
              value="APPROVED"
              className="rounded-lg border border-ok/40 bg-ok/15 px-3 py-1.5 text-sm font-semibold text-ok transition hover:bg-ok/25"
            >
              ✓ {perspective === "ADMIN" ? "It's in place" : "Approve"}
            </button>
            <button
              name="decision"
              value="CHANGES_REQUESTED"
              className="rounded-lg border border-err/40 bg-err/10 px-3 py-1.5 text-sm font-semibold text-err hover:bg-err/20"
            >
              {perspective === "ADMIN" ? "One more pass" : "Request changes"}
            </button>
          </div>
        </form>
      )}

      {mine && task.status === "CHANGES_REQUESTED" && (
        <form action={reopenTask}>
          <input type="hidden" name="taskId" value={task.id} />
          <button className="text-xs text-sub underline hover:text-ink">Mark as back in progress</button>
        </form>
      )}
    </div>
  );
}
