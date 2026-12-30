import Link from "next/link";
import { ActionPlanView } from "@/components/site/ActionPlan";
import { DIG_ASK, DIG_COPY, SOURCES, STALLS, TEMPLATE, TRIED, buildActionPlan, readDig, type SourceKey } from "@/lib/action-plan";
import { requireAdmin } from "@/lib/auth";
import type { Part } from "@/lib/board";
import { db } from "@/lib/db";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

const PART_LABEL: Record<Part, string> = { AWARENESS: "Awareness", MEETINGS: "Meetings", MONEY: "Money", WORK: "The work (no paying customers yet)" };
const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

// The script: every question the site asks after the result, every block of
// the plan it sends, and a preview of the plan for any set of answers. It is
// read-only: the words live in lib/action-plan.ts, and what shows here is
// exactly what a visitor gets.
export default async function ScriptPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const door = pick(sp.door) === "starting" ? "starting" : "running";
  const notes = door === "starting" ? SITE.first.notes : SITE.notes;
  const noteId = notes.find((n) => n.id === pick(sp.note))?.id ?? notes[0].id;
  const note = door === "running" ? SITE.notes.find((n) => n.id === noteId) : undefined;
  const part: Part = note?.problem ?? "WORK";
  const answers = note && !note.answer && "options" in SITE.problems[note.problem] ? (SITE.problems[note.problem] as { options: { key: string; label: string }[] }).options : [];
  const answer = note?.answer ?? answers.find((a) => a.key === pick(sp.answer))?.key ?? answers[0]?.key ?? "";
  const trade = SITE.trades.find((t) => t.key === pick(sp.trade))?.key ?? SITE.trades[0].key;
  const source = (Object.keys(SOURCES) as SourceKey[]).find((k) => k === pick(sp.source)) ?? "know";
  const stall = STALLS[part].find((o) => o.key === pick(sp.stall))?.key ?? STALLS[part][0].key;
  const tried = TRIED.find((o) => o.key === pick(sp.tried))?.key ?? "post";
  const dig = readDig({ door, note: noteId, answer, trade, source, stall, tried });
  const plan = dig && buildActionPlan(dig);

  const sent = await db.lead.count({ where: { kind: "PLAN" } }).catch(() => 0);
  const emailReady = !!process.env.RESEND_API_KEY && !!process.env.AUTH_EMAIL_FROM;
  const select = "input !py-2 text-sm";

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-5 py-10 sm:px-6">
      <div>
        <p className="eyebrow">The script</p>
        <h1 className="mt-1 font-display text-4xl font-black tracking-tight text-ink">What the site asks, and what it sends back.</h1>
        <p className="mt-3 max-w-2xl text-sub">
          After the result screen, a visitor answers three more questions. Their answers build a small action plan. That plan is what they give an email for. Every word of it is on this page.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <span className="chip">{sent} {sent === 1 ? "plan" : "plans"} sent so far</span>
          <span className={`chip ${emailReady ? "" : "!border-warn/50 !text-warn"}`}>{emailReady ? "Emails go out by themselves" : "Emails aren't going out yet: the plan opens on their screen, and you send the link from their lead"}</span>
          <Link href="/admin/leads" className="chip transition hover:border-accent/60">
            See who asked →
          </Link>
        </div>
      </div>

      <section>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">1. The three questions</h2>
        <p className="mt-1 text-sm text-sub">Each one shows its reason on screen, so answering feels like being listened to, not like filling in a form.</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {(["source", "stall", "tried"] as const).map((k, i) => (
            <div key={k} className="card p-4">
              <p className="font-mono text-xs text-accent">Question {i + 1}</p>
              <p className="mt-1 font-display text-lg font-extrabold leading-snug text-ink">{DIG_ASK.running[k].ask}</p>
              <p className="mt-1 text-sm text-sub">{DIG_ASK.running[k].why}</p>
              <p className="mt-3 text-xs text-faint">
                No paying customers yet: “{DIG_ASK.starting[k].ask}”
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-ink">
                {k === "source" && (Object.keys(SOURCES) as SourceKey[]).map((s) => <li key={s}>· {SOURCES[s].label}</li>)}
                {k === "tried" && TRIED.map((t) => <li key={t.key}>· {t.label}</li>)}
                {k === "stall" &&
                  (Object.keys(STALLS) as Part[]).map((p) => (
                    <li key={p}>
                      <span className="text-xs font-semibold uppercase tracking-wider text-faint">{PART_LABEL[p]}</span>
                      {STALLS[p].map((o) => (
                        <span key={o.key} className="block">
                          · {o.label}
                        </span>
                      ))}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-sub">
          Then: “{DIG_COPY.readyTitle}” They see what we heard, where it&apos;s stuck, and the three move titles. The exact words are held back. The ask is “{DIG_COPY.where}” ({DIG_COPY.name}, {DIG_COPY.email}, phone optional). Under it: “{DIG_COPY.fine}”
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">2. The template</h2>
        <p className="mt-1 text-sm text-sub">The plan has nine blocks, always in this order. What fills each one, and why it&apos;s there.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-faint">
              <tr>
                <th className="py-2 pr-4">Block</th>
                <th className="py-2 pr-4">What it says</th>
                <th className="py-2 pr-4">Where the words come from</th>
                <th className="py-2">Why it&apos;s there</th>
              </tr>
            </thead>
            <tbody>
              {TEMPLATE.map((t) => (
                <tr key={t.block} className="border-t border-line align-top">
                  <td className="py-2.5 pr-4 font-semibold text-ink">{t.block}</td>
                  <td className="py-2.5 pr-4 text-sub">{t.what}</td>
                  <td className="py-2.5 pr-4 text-sub">{t.from}</td>
                  <td className="py-2.5 text-sub">{t.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="try">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">3. Try it: the plan for any answers</h2>
        <p className="mt-1 text-sm text-sub">Pick what a visitor might tap. Below is the exact plan they would get.</p>
        <form method="get" action="/admin/script#try" className="card mt-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-semibold text-faint">
            Who
            <select name="door" defaultValue={door} className={select}>
              <option value="running">Has paying customers</option>
              <option value="starting">No paying customers yet</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-faint">
            The note they tapped
            <select name="note" defaultValue={noteId} className={select}>
              {notes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.text}
                </option>
              ))}
            </select>
          </label>
          {answers.length > 0 && (
            <label className="text-xs font-semibold text-faint">
              Their first answer
              <select name="answer" defaultValue={answer} className={select}>
                {answers.map((a) => (
                  <option key={a.key} value={a.key}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="text-xs font-semibold text-faint">
            Kind of work
            <select name="trade" defaultValue={trade} className={select}>
              {SITE.trades.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-faint">
            Where customers come from
            <select name="source" defaultValue={source} className={select}>
              {(Object.keys(SOURCES) as SourceKey[]).map((s) => (
                <option key={s} value={s}>
                  {SOURCES[s].label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-faint">
            Where it gets stuck ({PART_LABEL[part]})
            <select name="stall" defaultValue={stall} className={select}>
              {STALLS[part].map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-faint">
            What they tried
            <select name="tried" defaultValue={tried} className={select}>
              {TRIED.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button className="btn btn-primary w-full justify-center">Show this plan</button>
          </div>
          <p className="text-xs text-faint sm:col-span-2 lg:col-span-4">Changed the note or who? Press the button once so the next lists match.</p>
        </form>
        <div className="mx-auto mt-6 max-w-3xl">{plan ? <ActionPlanView plan={plan} first="Sam" preview /> : <p className="card p-5 text-sub">Press “Show this plan”.</p>}</div>
      </section>

      <section className="card p-5">
        <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">Why it&apos;s built this way</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-sub">
          <li>
            <span className="font-semibold text-ink">The problem is named for free. The doing is what the email unlocks.</span> A label is everywhere. A plan with their words in it isn&apos;t.
          </li>
          <li>
            <span className="font-semibold text-ink">They build it, so they want it.</span> People value what they helped make, as long as it gets finished (Norton, Mochon &amp; Ariely, 2012).
          </li>
          <li>
            <span className="font-semibold text-ink">The ask comes when something is waiting.</span> A plan that&apos;s ready but unopened is a gap people want to close (Loewenstein, 1994).
          </li>
          <li>
            <span className="font-semibold text-ink">The plan asks when.</span> Deciding the day and place makes doing it much more likely (Gollwitzer &amp; Sheeran, 2006).
          </li>
          <li>
            <span className="font-semibold text-ink">It opens on screen right away.</span> Holding a result hostage loses a lot of people who finished. Showing it earns the trust the call needs.
          </li>
        </ul>
        <p className="mt-3 text-xs text-faint">The full notes, with what is proven and what is only vendor marketing: docs/research/2026-12-30-lead-flow.md in the project.</p>
      </section>
    </div>
  );
}
