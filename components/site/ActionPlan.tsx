import Link from "next/link";
import { REPLY_LEN, SOURCES, WHEN_DAYS, dayLong, type ActionPlan, type SourceKey } from "@/lib/action-plan";
import { planReply, planWhen } from "@/lib/plan-actions";
import type { KitOffer } from "@/lib/settings";
import { SITE } from "@/lib/site";

const DOORS: SourceKey[] = ["know", "person", "online"];

// The small action plan, drawn. The same component is what a visitor gets at
// /plan/… and what the owner previews in Mission Control → The script, so
// there is one place the words can differ: lib/action-plan.ts.
// `mine` is set on the visitor's own page: their plan key, the day they picked
// and what they answered. Without it (the owner's preview) nothing can be sent.
type Mine = { planKey: string; when: string | null; reply: string | null };

export function ActionPlanView({ plan, first, kit, coachPrice, preview = false, mine }: { plan: ActionPlan; first: string; kit?: KitOffer; coachPrice?: string; preview?: boolean; mine?: Mine }) {
  const Title = preview ? "h2" : "h1"; // one h1 a page: in Mission Control the page has its own
  const selling = !!kit && kit.open && !!kit.price && kit.payUrl.startsWith("https://");
  return (
    <article className="space-y-6">
      <header className="sheet">
        <p className="sheet-tag">
          For {first} · {plan.trade.label}
        </p>
        <Title className="mt-1.5 font-display text-[clamp(2rem,8vw,3.2rem)] font-extrabold leading-[1.02] tracking-tight">Your small action plan</Title>
        <p className="mt-2 max-w-xl opacity-80">Built from what you told us. It isn&apos;t the whole thing. It&apos;s the first three moves, small enough to do this week.</p>
      </header>

      <section className="card p-5 sm:p-6">
        <p className="eyebrow">What we heard</p>
        <ul className="mt-3 space-y-1.5">
          {plan.heard.map((h) => (
            <li key={h} className="flex gap-3 text-[1.05rem] leading-snug text-ink">
              <span className="text-accent" aria-hidden>
                ✓
              </span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-5 sm:p-6">
        <p className="eyebrow">Where it&apos;s really stuck · {plan.partName}</p>
        <h2 className="mt-2 font-display text-[clamp(1.6rem,6vw,2.3rem)] font-extrabold leading-[1.05] tracking-tight text-ink">{plan.stuck.title}</h2>
        <p className="mt-3 text-[1.08rem] leading-relaxed text-sub">{plan.stuck.line}</p>
        <ul className="frame mt-5">
          {SITE.frame.parts.map((p) => {
            const gap = p.key === plan.part;
            const have = p.key === "WORK" && !gap;
            return (
              <li key={p.key} data-gap={gap || undefined} data-have={have || undefined}>
                <span className="block font-display text-base font-extrabold">{p.name}</span>
                <span className="mt-0.5 block text-xs">{gap ? SITE.frame.gap : have ? SITE.frame.have : p.line}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="font-display text-[clamp(1.6rem,6vw,2.2rem)] font-extrabold tracking-tight text-ink">Three small moves</h2>
        <ol className="mt-4 space-y-4">
          {plan.steps.map((s, i) => (
            <li key={s.title} className="move-card">
              <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] opacity-70">
                Move {i + 1} · about {s.mins} minutes
              </p>
              <p className="mt-2 font-display text-[clamp(1.4rem,5.6vw,1.9rem)] font-extrabold leading-[1.08] tracking-tight">{s.title}</p>
              <p className="mt-2.5 leading-relaxed">{s.how}</p>
              {s.say && (
                <p className="mt-3 border-l-4 border-current/40 pl-3 text-[1.05rem] font-semibold leading-snug">
                  <span className="block font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] opacity-70">The words</span>
                  {s.say}
                </p>
              )}
            </li>
          ))}
        </ol>
        <div className="mt-4 rounded-xl border border-accent/40 bg-accent/10 p-4">
          <p className="eyebrow">When will you do move one?</p>
          <p className="mt-1 leading-relaxed text-ink">{plan.when}</p>
          {mine && (
            <form action={planWhen} className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="key" value={mine.planKey} />
              {WHEN_DAYS.map((d) => (
                <button key={d.key} name="day" value={d.key} aria-pressed={mine.when === d.key} className="day">
                  {d.label}
                </button>
              ))}
            </form>
          )}
          {mine?.when && (
            <p className="mt-3 font-display text-lg font-extrabold leading-snug text-ink">
              {dayLong(mine.when)} it is. Set a reminder on your phone right now, before you scroll.
            </p>
          )}
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <p className="eyebrow">Your three doors</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">{plan.gap.title}</h2>
        <p className="mt-2 leading-relaxed text-sub">{plan.gap.line}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {DOORS.map((d) => {
            const mine = plan.gap.have === d;
            return (
              <li key={d} className={`rounded-xl border p-3 ${mine ? "border-ok/50 bg-ok/10" : "border-dashed border-line"}`}>
                <span className="block font-display text-base font-extrabold text-ink">{SOURCES[d].label}</span>
                <span className="mt-0.5 block text-xs text-sub">{SOURCES[d].sub}</span>
                <span className={`mt-2 block text-xs font-semibold ${mine ? "text-ok" : "text-accent"}`}>{mine ? "Your door today" : plan.gap.have ? "Not open yet" : "Find out"}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card p-5 sm:p-6">
        <p className="eyebrow">One-minute lesson</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">{plan.lesson.title}</h2>
        <ol className="mt-3 space-y-2">
          {plan.lesson.says.map((s, i) => (
            <li key={i} className="flex gap-3 leading-snug text-sub">
              <span className="mt-0.5 font-mono text-xs font-semibold text-accent">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>

      {plan.triedNote && (
        <section className="card p-5 sm:p-6">
          <p className="eyebrow">About what you already tried</p>
          <p className="mt-2 text-[1.05rem] leading-relaxed text-sub">{plan.triedNote}</p>
        </section>
      )}

      <section className="sheet" style={{ transform: "rotate(-0.4deg)" }}>
        <p className="sheet-tag">One question back</p>
        <p className="sheet-hand mt-2 text-[1.7rem] leading-tight">{plan.question}</p>
        {mine?.reply ? (
          <>
            <p className="sheet-q mt-3 whitespace-pre-line break-words">{mine.reply}</p>
            <p className="mt-2 text-sm opacity-80">Sent. A person reads this, and your answer decides what move four is.</p>
          </>
        ) : mine ? (
          <form action={planReply} className="mt-3">
            <input type="hidden" name="key" value={mine.planKey} />
            <textarea name="reply" required rows={3} maxLength={REPLY_LEN} className="sheet-input" placeholder="One or two lines is plenty." aria-label="Your answer" />
            <button className="btn btn-primary mt-2 text-sm">Send my answer</button>
            <p className="mt-2 text-sm opacity-80">A person reads it. Your answer decides what move four is.</p>
          </form>
        ) : (
          <p className="mt-3 text-sm opacity-80">They answer right here on the page. You&apos;re told, and it shows on their lead.</p>
        )}
      </section>

      <section className="card p-5 sm:p-6">
        <p className="eyebrow">How Messy Launch works</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">{SITE.frame.title}</h2>
        <p className="mt-2 leading-relaxed text-sub">{SITE.frame.line}</p>
        <p className="mt-3 leading-relaxed text-sub">
          What you just read is how every step goes: we find where yours is stuck, teach one idea, and give you one small thing to do. Then the next one. Four steps, then a launch, at your pace.
        </p>
        {!preview && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href="/kit" className="btn btn-primary">
              {selling ? `Get the whole plan · ${kit!.price}` : "See the whole plan"} <span aria-hidden>→</span>
            </Link>
            <Link href="/start" className="btn btn-ghost">
              Do it with a coach{coachPrice ? ` · ${coachPrice}` : ""}
            </Link>
          </div>
        )}
        {kit?.kickoff && !selling && <p className="mt-3 text-sm text-sub">{SITE.offer.kickoff(kit.kickoff)}</p>}
        <p className="mt-4 text-sm text-faint">No promises about what you&apos;ll earn. Only the next small step, and help taking it.</p>
      </section>
    </article>
  );
}
