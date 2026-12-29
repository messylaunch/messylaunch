// A client's plan, as both sides see it: where things stand, this week's
// piece, what to pick next, the whole board, and (for the coach) the controls.
// Everything here is derived by planState() in lib/plan.ts.

import { Curriculum, type CurriculumItem } from "@/components/Curriculum";
import { PartList, RocketGauge } from "@/components/board/RocketGauge";
import { pickMove, reviewTask, selfCheck, setPlanMode, submitTask, swapMove, toggleItemComplete, toggleSkip } from "@/lib/actions";
import { FULL, LOUD, PARTS, PART_NAME, PIECES, partCounts, piecesOf, rankAll } from "@/lib/board";
import { fmtDate, isOverdue } from "@/lib/meta";
import { weekLabel, weekOf, type PieceStatus, type PlanState, type PlanWeek } from "@/lib/plan";
import { OFFER, SITE } from "@/lib/site";
import { Intake } from "./Intake";
import { QuickHelp } from "./QuickHelp";

type Task = {
  id: string;
  title: string;
  details: string | null;
  status: string;
  dueDate: Date | null;
  submissionNote: string | null;
  reviewNote: string | null;
  pieceKey: string | null;
  createdAt: Date;
};
type State = PlanState<Task, CurriculumItem>;
type Week = PlanWeek<Task, CurriculumItem>;
type Shared = { projectId: string; state: State; coach: boolean; first: string };

const STATUS_WORD: Record<PieceStatus, string> = {
  had: "already had",
  built: "built here",
  now: "this week",
  review: "turned in",
  open: "not yet",
  skip: "not for this one",
};

const label = "font-mono text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-faint";
const area = "input !py-3 !text-base";

export function PlanView({ projectId, state, coach, clientId, first }: Shared & { clientId: string }) {
  const solo = state.plan.mode === "SOLO";
  const counts = partCounts(state.placed);
  // per part, how many pieces fit this business (some get taken off the board)
  const totals = partCounts(PIECES.filter((p) => state.status[p.key] !== "skip").map((p) => p.key));
  const builtHere = state.count - state.had;
  const shared = { projectId, state, coach, first };
  const plan = state.plan;

  const init = {
    trade: plan.trade,
    paid: plan.intakeAt ? (plan.door === "running" ? "yes" : plan.have.includes("yes") ? "some" : "no") : "",
    loud: plan.loud ?? "",
    full: plan.full ?? "",
    found: plan.found ?? "",
    fear: plan.fear ?? null,
    have: plan.have,
    skip: plan.skip,
    said: plan.said,
    whyNow: plan.whyNow,
  };

  return (
    <div className="space-y-8">
      {/* where things stand */}
      <section className="card grid gap-6 p-5 sm:grid-cols-[9.5rem_1fr] sm:items-center sm:gap-8 sm:p-7">
        <RocketGauge counts={counts} totals={totals} lit={state.launched} className="mx-auto h-52 w-auto sm:h-60" title={`${state.count} of ${state.total} pieces in place`} />
        <div>
          <p className="eyebrow">
            {state.needsIntake ? "Before week one" : weekOf(state)} · {solo ? OFFER.solo.name : OFFER.coach.name}
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.9rem,6vw,2.8rem)] font-extrabold leading-[1.02] tracking-tight text-ink">
            {state.needsIntake ? "Sixteen pieces. Some are already there." : `${state.count} of ${state.total} in place.`}
          </h2>
          <p className="mt-2 text-sub">
            {state.needsIntake
              ? "Four parts, four pieces each. One piece a week: pick it, do the small steps, turn it in, get it looked at."
              : builtHere > 0
                ? `${coach ? first : "You"} started with ${state.had}. ${builtHere} built here so far.`
                : `${coach ? first : "You"} started with ${state.had}. The rest get built one a week.`}
          </p>
          {!state.needsIntake && <PartList counts={counts} totals={totals} className="mt-5 max-w-sm" />}
        </div>
      </section>

      {/* what's happening now */}
      {state.needsIntake ? (
        <Intake projectId={projectId} init={init} coach={coach} first={first} />
      ) : state.current ? (
        <ThisWeek {...shared} w={state.current} solo={solo} clientId={clientId} />
      ) : (
        <PickNext {...shared} solo={solo} />
      )}

      {/* stuck */}
      {!state.needsIntake && (
        <QuickHelp
          projectId={projectId}
          toCoach={!coach && !solo}
          example={state.current ? `e.g. ${state.current.piece.blank(state.trade)}` : "e.g. I don't know which one to pick"}
        />
      )}

      {/* the board */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">The board</h2>
          <p className="text-sm text-faint">Built from the bottom up: the work first, awareness last.</p>
        </div>
        <div className="mt-4 space-y-5">
          {[...PARTS].reverse().map((part) => (
            <div key={part.key}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display text-lg font-bold text-ink">
                  {part.name} <span className="ml-1 text-sm font-normal text-sub">{part.line}</span>
                </p>
                <p className="font-mono text-xs text-sub">
                  {counts[part.key]} of {totals[part.key]}
                </p>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
                {piecesOf(part.key).map((p) => {
                  const st = state.status[p.key];
                  return (
                    <div key={p.key} className={`piece ${st === "skip" ? "opacity-45" : ""}`} data-status={st}>
                      <span>
                        {(st === "had" || st === "built") && <span aria-hidden>✓ </span>}
                        {p.name}
                      </span>
                      <small>{STATUS_WORD[st]}</small>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* what's been built */}
      {state.weeks.some((w) => w.task.status === "APPROVED") && (
        <section>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Built so far</h2>
          <p className="mt-1 text-sm text-faint">Every script and message {coach ? "they've" : "you've"} turned in, in one place.</p>
          <div className="mt-4 space-y-3">
            {state.weeks
              .filter((w) => w.task.status === "APPROVED")
              .reverse()
              .map((w) => (
                <details key={w.task.id} className="folder card overflow-hidden !rounded-2xl">
                  <summary className="flex cursor-pointer select-none items-center gap-3 px-5 py-4 transition hover:bg-card2/60">
                    <span className="caret text-accent" aria-hidden>
                      ▸
                    </span>
                    <span className="font-display font-semibold text-ink">
                      {weekLabel(w.piece, w.week)} · {w.piece.name}
                    </span>
                    <span className="chip ml-auto !border-ok/40 !text-ok">✓ in place</span>
                  </summary>
                  <div className="space-y-3 border-t border-line px-5 py-4 text-sm">
                    <p className="text-sub">{w.piece.done}</p>
                    {w.task.submissionNote && (
                      <div>
                        <p className={label}>Turned in</p>
                        <p className="mt-1 whitespace-pre-line break-words text-ink">{w.task.submissionNote}</p>
                      </div>
                    )}
                    {w.task.reviewNote && <Feedback note={w.task.reviewNote} />}
                  </div>
                </details>
              ))}
          </div>
        </section>
      )}

      {/* how this works */}
      {state.map && (
        <section>
          <h2 className="mb-3 font-display text-2xl font-extrabold tracking-tight text-ink">How this works</h2>
          <Curriculum sections={[state.map]} completable clientId={clientId} />
        </section>
      )}

      {coach && <CoachPanel {...shared} solo={solo} init={init} />}
    </div>
  );
}

function Feedback({ note, again = false }: { note: string; again?: boolean }) {
  return (
    <div className={`rounded-2xl border px-4 py-3 ${again ? "border-warn/40 bg-warn/10" : "border-accent/40 bg-accent/10"}`}>
      <p className={`font-mono text-[0.62rem] uppercase tracking-[0.2em] ${again ? "text-warn" : "text-accent"}`}>{again ? "One more pass" : "Feedback"}</p>
      <p className="mt-1.5 whitespace-pre-line text-[0.98rem] leading-relaxed text-ink">{note}</p>
    </div>
  );
}

function Checklist({ items, title }: { items: string[]; title: string }) {
  return (
    <div>
      <p className={label}>{title}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((c) => (
          <li key={c} className="flex gap-2 text-[0.93rem] leading-snug text-sub">
            <span className="text-accent" aria-hidden>
              ◦
            </span>
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------- this week

function ThisWeek({ projectId, state, coach, first, w, solo, clientId }: Shared & { w: Week; solo: boolean; clientId: string }) {
  const { piece, task, section } = w;
  const steps = section?.items.filter((i) => i.type === "ASSIGNMENT" && !i.lessonId) ?? [];
  // anything else in the week's folder: course videos the coach pulled in
  const extras = section?.items.filter((i) => (i.type !== "ASSIGNMENT" && i.type !== "LESSON") || i.lessonId) ?? [];
  const done = steps.filter((s) => s.completedAt).length;
  const body = (task.details ?? piece.move(state.trade).body).split("\n\nTurn in: ")[0];
  const submitted = task.status === "SUBMITTED";
  const again = task.status === "CHANGES_REQUESTED";
  const late = !submitted && isOverdue(task.dueDate);

  return (
    <section className="card overflow-hidden !border-accent/50">
      <div className="space-y-6 p-5 sm:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">
              {weekLabel(piece, w.week)} · {PART_NAME[piece.part]}
            </p>
            <span className={`chip ml-auto ${late ? "!border-err/40 !text-err" : ""}`}>
              {submitted ? "turned in" : late ? `was due ${fmtDate(task.dueDate)}` : `due ${fmtDate(task.dueDate)}`}
            </span>
          </div>
          <h2 className="mt-2 font-display text-[clamp(1.9rem,6vw,2.7rem)] font-extrabold leading-[1.02] tracking-tight text-ink">{piece.name}</h2>
          <p className="mt-2 text-sub">
            <span className="font-semibold text-ink">In place when:</span> {piece.done}
          </p>
        </div>

        <div className="move-card">
          <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] opacity-70">This week&apos;s move · about {piece.mins} minutes</p>
          <p className="mt-2 font-display text-[clamp(1.4rem,5vw,1.9rem)] font-extrabold leading-[1.08] tracking-tight">{task.title}</p>
          <p className="mt-2.5 text-[1rem] leading-relaxed">{body}</p>
        </div>

        {state.plan.door === "starting" && piece.first && (
          <p className="rounded-2xl border border-warn/40 bg-warn/10 px-4 py-3 text-[0.93rem] leading-relaxed text-ink">{piece.first}</p>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div>
              <p className={label}>Why it works</p>
              <ul className="mt-2 space-y-2">
                {piece.why.map((line) => (
                  <li key={line} className="text-[0.98rem] leading-snug text-ink">
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className={label}>
                Small steps · {done}/{steps.length}
              </p>
              <ol className="mt-2 space-y-1.5">
                {steps.map((s, i) => (
                  <li key={s.id}>
                    <form action={toggleItemComplete}>
                      <input type="hidden" name="itemId" value={s.id} />
                      <button
                        className="flex w-full items-start gap-3 rounded-xl border border-line bg-card2/60 px-3 py-2.5 text-left text-[0.95rem] leading-snug transition hover:border-accent/60"
                        aria-pressed={!!s.completedAt}
                      >
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border text-xs font-bold ${
                            s.completedAt ? "border-ok bg-ok/20 text-ok" : "border-line text-faint"
                          }`}
                          aria-hidden
                        >
                          {s.completedAt ? "✓" : i + 1}
                        </span>
                        <span className={s.completedAt ? "text-faint line-through" : "text-ink"}>{s.title}</span>
                      </button>
                    </form>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-sm text-faint">Short on time? Do step one with a 15-minute timer and turn in what you have.</p>
            </div>

            {extras.length > 0 && section && (
              <div>
                <p className={`${label} mb-2`}>Watch first</p>
                <Curriculum sections={[{ ...section, title: "From your coach", items: extras }]} completable clientId={clientId} />
              </div>
            )}
          </div>

          {/* turn in · get it looked at */}
          <div className="space-y-4 rounded-2xl border border-line bg-card2/50 p-4 sm:p-5">
            <div>
              <p className={label}>Turn in</p>
              <p className="mt-1 font-display text-lg font-bold leading-snug text-ink">{piece.proof}</p>
            </div>

            {task.reviewNote && again && <Feedback note={task.reviewNote} again />}

            {task.submissionNote && (submitted || coach) && (
              <div>
                <p className={label}>{coach ? `${first} turned in` : "You turned in"}</p>
                <p className="mt-1 whitespace-pre-line break-words rounded-xl border border-line bg-card px-3 py-2 text-[0.95rem] text-ink">{task.submissionNote}</p>
              </div>
            )}

            {/* the client's side */}
            {!coach && !submitted && !solo && (
              <form action={submitTask} className="space-y-3">
                <input type="hidden" name="taskId" value={task.id} />
                <textarea
                  name="submissionNote"
                  required
                  rows={4}
                  maxLength={2000}
                  defaultValue={again ? (task.submissionNote ?? "") : ""}
                  placeholder="Paste the link, the words you used, or what happened. A link to a screenshot works too."
                  aria-label="What are you turning in?"
                  className={area}
                />
                <button className="btn btn-primary w-full justify-center">{again ? "Turn it in again" : "Turn it in"} →</button>
                <p className="text-sm text-faint">Your coach writes back with what worked, one thing to fix, and the call.</p>
              </form>
            )}
            {!coach && submitted && (
              <p className="rounded-xl border border-ok/40 bg-ok/10 px-3 py-2.5 text-[0.95rem] font-medium text-ink">
                ✓ Turned in. Your coach writes back with what worked, one thing to fix, and the call.
              </p>
            )}
            {!coach && solo && (
              <form action={selfCheck} className="space-y-3">
                <input type="hidden" name="taskId" value={task.id} />
                <p className={label}>Check it like a coach would</p>
                <label className="flex items-start gap-3 text-[0.95rem] font-semibold leading-snug text-ink">
                  <input type="checkbox" name="left" value="yes" className="mt-1 h-4 w-4 accent-[var(--accent)]" />
                  It left my phone: sent, posted, pinned or said out loud.
                </label>
                {piece.check.map((c, i) => (
                  <label key={c} className="flex items-start gap-3 text-[0.95rem] leading-snug text-ink">
                    <input type="checkbox" name="ok" value={i} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
                    {c}
                  </label>
                ))}
                <textarea
                  name="submissionNote"
                  rows={3}
                  maxLength={2000}
                  defaultValue={task.submissionNote ?? ""}
                  placeholder="Show it: the link, the words, or the number."
                  aria-label="Show it"
                  required
                  className={area}
                />
                <button className="btn btn-primary w-full justify-center">Check it in →</button>
                {task.submissionNote ? (
                  <p role="status" className="text-sm font-medium text-warn">Saved, not in place yet. Tick each line once it&apos;s true, then check it in again.</p>
                ) : (
                  <p className="text-sm text-faint">It counts once every line is ticked and you&apos;ve shown it.</p>
                )}
              </form>
            )}

            {/* the coach's side */}
            {coach && submitted && (
              <form action={reviewTask} className="space-y-3">
                <input type="hidden" name="taskId" value={task.id} />
                <Checklist title="What to look for" items={piece.check} />
                <input name="worked" maxLength={600} placeholder="What works (quote them)" aria-label="What works" className="input" />
                <input name="fix" maxLength={600} placeholder="One change (or leave blank)" aria-label="One change" className="input" />
                <input name="call" maxLength={600} placeholder={`The call: “Go with it. ${piece.okay.split(".")[0]}.”`} aria-label="The call" className="input" />
                <div className="flex flex-wrap gap-2">
                  <button name="decision" value="APPROVED" className="btn !py-2 border border-ok/50 bg-ok/15 text-sm text-ok hover:bg-ok/25">
                    ✓ It&apos;s in place
                  </button>
                  <button name="decision" value="CHANGES_REQUESTED" className="btn !py-2 border border-warn/50 bg-warn/10 text-sm text-warn hover:bg-warn/20">
                    One more pass
                  </button>
                </div>
                <p className="text-xs text-faint">A line they can say back to themselves: {piece.okay}</p>
              </form>
            )}
            {coach && !submitted && (
              <>
                <p className="text-[0.95rem] text-sub">
                  {solo ? `${first} checks this one in on their own.` : again ? `Waiting on ${first}'s second pass.` : `Waiting on ${first} to turn it in.`}
                </p>
                <Checklist title="What to look for" items={piece.check} />
                {task.status === "OPEN" && !task.submissionNote && (
                  <form action={swapMove}>
                    <input type="hidden" name="projectId" value={projectId} />
                    <button className="text-sm font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 hover:text-ink">
                      Wrong piece for this week? Take it back and pick another
                    </button>
                  </form>
                )}
              </>
            )}
            {!coach && !submitted && !solo && <Checklist title="What we look for" items={piece.check} />}
          </div>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------- pick the next

function PickNext({ projectId, state, coach, first, solo }: Shared & { solo: boolean }) {
  const last = [...state.weeks].reverse().find((w) => w.task.status === "APPROVED");
  const open = PIECES.filter((p) => state.status[p.key] === "open");
  const built = state.weeks.filter((w) => w.task.status === "APPROVED");

  return (
    <section className="space-y-5">
      {last && (
        <div className="card !border-ok/40 p-5 sm:p-6">
          <p className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-ok">✓ In place</p>
          <p className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink">{last.piece.name}</p>
          {last.task.reviewNote && <p className="mt-2 whitespace-pre-line text-[0.98rem] leading-relaxed text-sub">{last.task.reviewNote}</p>}
        </div>
      )}

      {state.lookBack && (
        <div className="card !border-accent/50 p-5 sm:p-7">
          <p className="eyebrow">{state.round} weeks in · look back</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
            {state.had} in place then. {state.count} now.
          </h2>
          <p className="mt-2 text-sub">
            Built here: {built.map((w) => w.piece.name).join(" · ")}. Every script is saved under “Built so far.” Take a week to use what&apos;s
            built, or pick the next one.
          </p>
          {coach && !solo && (
            <p className="mt-3 rounded-xl border border-line bg-card2/60 px-3 py-2 text-sm text-ink">
              The ask for this week: “Can I show your before-and-after board?” That&apos;s where real proof for the site comes from.
            </p>
          )}
        </div>
      )}

      <div>
        <h2 className="font-display text-[clamp(1.7rem,5.6vw,2.4rem)] font-extrabold leading-[1.04] tracking-tight text-ink">
          {coach ? `${first}'s next move.` : last ? "Pick the next one." : "Pick your first move."}
        </h2>
        <p className="mt-1 text-sub">{coach ? `${first} can pick from these two, or you can assign any piece below.` : "Two choices. Either one is a good week."}</p>
      </div>

      {state.next.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {state.next.map((s) => (
            <form key={s.piece.key} action={pickMove} className="card card-hover flex flex-col p-5 sm:p-6">
              <input type="hidden" name="projectId" value={projectId} />
              <input type="hidden" name="pieceKey" value={s.piece.key} />
              <p className="eyebrow">
                {s.tag === "quick" ? "Quick win" : "Next in line"} · {PART_NAME[s.piece.part]}
              </p>
              <p className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">{s.piece.name}</p>
              <p className="mt-2 text-[0.98rem] leading-snug text-ink">{s.because}</p>
              <p className="mt-2 text-sm leading-snug text-sub">
                <span className="font-semibold">In place when:</span> {s.piece.done}
              </p>
              <button className="btn btn-primary mt-5 justify-center self-start">Build this one →</button>
            </form>
          ))}
        </div>
      ) : (
        <p className="card p-5 text-ink">Every piece is in place. That&apos;s the whole board.</p>
      )}

      {coach && open.length > 0 && (
        <form action={pickMove} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="projectId" value={projectId} />
          <label className="text-sm font-semibold text-sub" htmlFor="assign-piece">
            Or assign:
          </label>
          <select id="assign-piece" name="pieceKey" className="input !w-auto">
            {open.map((p) => (
              <option key={p.key} value={p.key}>
                {PART_NAME[p.part]} · {p.name}
              </option>
            ))}
          </select>
          <button className="btn btn-ghost !py-2 text-sm">Assign it</button>
        </form>
      )}
    </section>
  );
}

// ------------------------------------------------------------ Mission Control

function CoachPanel({ projectId, state, first, solo, init }: Shared & { solo: boolean; init: React.ComponentProps<typeof Intake>["init"] }) {
  const plan = state.plan;
  const order = rankAll(plan, new Set([...state.placed, ...(state.current ? [state.current.piece.key] : [])]), state.count - state.had);
  const word = (list: { key: string; label: string }[], key?: string) => list.find((x) => x.key === key)?.label;
  const facts: [string, string | undefined][] = [
    ["The work", state.trade.label],
    ["Paid for it", plan.door === "running" ? "Yes, it's a business" : plan.have.includes("yes") ? "Sometimes" : "Not yet"],
    ["Loudest", word(LOUD, plan.loud)],
    ["How full", word(FULL, plan.full)],
    ["Found by", word(SITE.problems.AWARENESS.options, plan.found)],
    ["Saying the price", plan.fear ? `${plan.fear} of 10` : undefined],
    ["In their words", plan.said || undefined],
    ["Worth it if", plan.whyNow || undefined],
  ];

  return (
    <section className="card space-y-6 border-dashed p-5 sm:p-7">
      <div>
        <p className="eyebrow">Mission Control · only you see this</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">Coach&apos;s panel</h2>
      </div>

      {plan.intakeAt && (
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {facts
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt className={label}>{k}</dt>
                <dd className="mt-0.5 text-[0.95rem] text-ink">{v}</dd>
              </div>
            ))}
        </dl>
      )}

      {order.length > 0 && (
        <div>
          <p className={label}>The order from here</p>
          <ol className="mt-2 flex flex-wrap gap-2">
            {order.slice(0, 8).map((s, i) => (
              <li key={s.piece.key} className="chip !text-ink">
                <span className="text-faint">{i + 1}</span> {s.piece.name}
              </li>
            ))}
          </ol>
        </div>
      )}

      <div>
        <p className={label}>Doesn&apos;t fit {first}&apos;s business? Take it off the board</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PIECES.filter((p) => state.status[p.key] === "open" || state.status[p.key] === "skip").map((p) => (
            <form key={p.key} action={toggleSkip}>
              <input type="hidden" name="projectId" value={projectId} />
              <input type="hidden" name="pieceKey" value={p.key} />
              <button className={`chip transition hover:border-accent ${state.status[p.key] === "skip" ? "!text-faint line-through" : "!text-ink"}`}>
                {p.name}
              </button>
            </form>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-faint">Crossed out means off the board for this client. Tap again to put it back.</p>
      </div>

      <form action={setPlanMode} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="projectId" value={projectId} />
        <p className="mr-1 text-sm font-semibold text-sub">Reviews:</p>
        <button name="mode" value="COACHED" className="pick !w-auto" aria-pressed={!solo}>
          {OFFER.coach.name} (you review each move)
        </button>
        <button name="mode" value="SOLO" className="pick !w-auto" aria-pressed={solo}>
          {OFFER.solo.name} (they check their own)
        </button>
      </form>

      {plan.intakeAt && (
        <details className="folder">
          <summary className="cursor-pointer select-none text-sm font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 hover:text-ink">
            Change their answers
          </summary>
          <div className="mt-4">
            <Intake projectId={projectId} init={init} coach first={first} />
          </div>
        </details>
      )}
    </section>
  );
}
