// "Done for today?": two lines at the end of a working day. What they did, and
// the next small thing. Tomorrow the plan hands the second line back to them.

import { logDay } from "@/lib/actions";
import type { DayNote } from "@/lib/plan";

const day = (on: string) => new Date(`${on}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

export function DayLog({ projectId, log, coach, first }: { projectId: string; log: DayNote[]; coach: boolean; first: string }) {
  const today = new Date().toISOString().slice(0, 10);
  const mine = log.find((n) => n.on === today);
  const last = [...log].reverse().find((n) => n.on !== today);

  // the coach reads; only the person doing the work writes
  if (coach) {
    if (!log.length) return null;
    return (
      <section className="card p-5 sm:p-6">
        <p className="eyebrow">{first}&apos;s check-ins</p>
        <ul className="mt-3 space-y-2 text-sm">
          {[...log].reverse().slice(0, 5).map((n) => (
            <li key={n.on} className="grid gap-x-3 sm:grid-cols-[6.5rem_1fr]">
              <span className="font-mono text-xs text-faint">{day(n.on)}</span>
              <span className="text-sub">
                {n.did && <span className="text-ink">{n.did}</span>}
                {n.did && n.next ? " · " : ""}
                {n.next && <>Next: {n.next}</>}
              </span>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <p className="eyebrow">Done for today?</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink">Thirty seconds. Two lines.</h2>
        </div>
        {log.length > 0 && (
          <p className="font-mono text-xs text-sub">
            {log.length} {log.length === 1 ? "day" : "days"} checked in
          </p>
        )}
      </div>

      {last?.next && !mine && (
        <p className="mt-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-ink">
          <span className="text-sub">Last time ({day(last.on)}) you said next: </span>
          <strong>{last.next}</strong>
        </p>
      )}
      {mine && <p className="mt-3 text-sm font-semibold text-ok">✓ Logged for today. Change it if the day isn&apos;t over.</p>}

      <form action={logDay} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <input type="hidden" name="projectId" value={projectId} />
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">What did you do today?</span>
          <input name="did" maxLength={200} defaultValue={mine?.did ?? ""} autoComplete="off" className="input" placeholder="Sent the message to five people" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">What&apos;s the next small thing?</span>
          <input name="next" maxLength={200} defaultValue={mine?.next ?? ""} autoComplete="off" className="input" placeholder="Answer whoever replies" />
        </label>
        <button className="btn btn-primary justify-center">{mine ? "Update" : "Log it"}</button>
      </form>
    </section>
  );
}
