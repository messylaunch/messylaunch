import Link from "next/link";
import { db } from "@/lib/db";
import { setLeadStatus } from "@/lib/actions";
import { ALL_KEYS, tradeOrOther } from "@/lib/board";
import { LESSONS, findDrive, readSaved } from "@/lib/course";
import { dayStamp, fmtDate } from "@/lib/meta";
import { buildActionPlan, dayLong, readDig, readFollow } from "@/lib/action-plan";
import { appBaseUrl } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { CALL, PROBLEM_LABEL } from "@/lib/site";

export const dynamic = "force-dynamic";

// What they tapped, said the way you'd say it back to them.
const PROBLEM_SAID: Record<string, string> = {
  AWARENESS: "not enough people know you're there",
  MEETINGS: "people get interested and then go quiet",
  MONEY: "you're busy but the money doesn't show it",
  WORK: "you're good at it and haven't been paid for it yet",
};

// Where to start the call. Find out why they came before anything else.
const CALL_OPENERS = [
  "What was going on that made you look for this today?",
  "Is that the real thing to work on, or is something else louder?",
  "If that got fixed, what would be different a couple of months from now?",
  "Here's how we work: four things, one small step at a time. Want me to show you where yours is leaking?",
];

// Leads saved by the first version of the site carry one of these stages.
const OLD_STAGE: Record<string, string> = {
  IDEA: "Starting from an idea",
  LAUNCHED_QUIET: "Launched but quiet",
  HAS_CLIENTS: "Has clients, wants profit",
};

const STATUS_META: Record<string, { label: string; color: string }> = {
  NEW: { label: "New", color: "bg-accent/15 text-accent border-accent/30" },
  CONTACTED: { label: "Contacted", color: "bg-info/15 text-info border-info/30" },
  CONVERTED: { label: "Converted 🎉", color: "bg-ok/15 text-ok border-ok/30" },
  PASSED: { label: "Passed", color: "bg-card2 text-sub border-line" },
};

// What they asked for. Older rows have no kind: they were all call requests.
const KIND_META: Record<string, { label: string; color: string; hint: string }> = {
  CALL: { label: "Wants a call", color: "bg-accent/15 text-accent border-accent/30", hint: "" },
  LIST: { label: "On the list", color: "bg-info/15 text-info border-info/30", hint: "Text them the day the plan opens." },
  PLAN: { label: "Asked for their plan", color: "bg-pop/15 text-pop border-pop/30", hint: "They have their small action plan. Send the one question back; their reply is your reason to call." },
  NOW: { label: "Asked to talk now", color: "bg-warn/15 text-warn border-warn/30", hint: "They tried the instant call." },
  PAID: { label: "Says they paid", color: "bg-ok/15 text-ok border-ok/30", hint: "Check your payment account for their name, then make them a client and text them the login link." },
};

const STEPS: { key: string; label: string }[] = [
  { key: "land", label: "Landed" },
  { key: "tap", label: "Tapped a note" },
  { key: "move", label: "Saw the result" },
  { key: "dig", label: "Started the questions" },
  { key: "plan", label: "Plan ready" },
  { key: "page", label: "Started their page" },
  { key: "offer", label: "Finished level one" },
  { key: "board", label: "Used the board" },
  { key: "form", label: "Opened the form" },
  { key: "sent", label: "Sent it" },
  { key: "call", label: "Asked to talk now" },
];
const DOOR_LABEL: Record<string, string> = { main: "Home", first: "Not paid yet", kit: "The plan" };

function Fact({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`rounded-xl border border-line bg-card2/60 p-3 ${wide ? "sm:col-span-2" : ""}`}>
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-faint">{label}</p>
      <p className="mt-1 text-ink">{children}</p>
    </div>
  );
}

export default async function LeadsPage() {
  const since = dayStamp(30);
  const me = (await getSettings()).callerName;
  const base = appBaseUrl();
  const [leads, counts] = await Promise.all([
    db.lead.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
    db.funnelCount.findMany({ where: { day: { gte: since } } }).catch(() => []),
  ]);

  // one row per link tag + page, a column per step
  const rows = new Map<string, { tag: string; door: string; steps: Record<string, number> }>();
  for (const c of counts) {
    const key = `${c.tag}|${c.door}`;
    const row = rows.get(key) ?? { tag: c.tag, door: c.door, steps: {} };
    row.steps[c.step] = (row.steps[c.step] ?? 0) + c.count;
    rows.set(key, row);
  }
  const funnel = [...rows.values()].sort((a, b) => (b.steps.land ?? 0) - (a.steps.land ?? 0)).slice(0, 12);
  const fresh = leads.filter((l) => l.status === "NEW").length;

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-black text-ink">Call requests 📞</h1>
      <p className="mt-1 text-sub">
        Everyone who left a number on the site. The site tells them they&apos;ll hear back within {CALL.replyWithin}.
        {fresh > 0 && <span className="font-semibold text-accent"> {fresh} waiting on you.</span>}
      </p>

      {/* where people came from */}
      <details className="card mt-6 p-5" open={funnel.length > 0 && leads.length < 4}>
        <summary className="cursor-pointer font-display text-lg font-bold text-ink">Where people came from · last 30 days</summary>
        {funnel.length === 0 ? (
          <p className="mt-3 text-sm text-faint">
            No visits counted yet. Put <span className="font-mono text-sub">?from=a-short-name</span> on the end of any link you post (for
            example <span className="font-mono text-sub">messylaunch.com/?note=m1&amp;from=ig-how-much</span>) and each one gets its own row here.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead>
                <tr className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-faint">
                  <th className="py-2 pr-3 font-medium">Link</th>
                  <th className="py-2 pr-3 font-medium">Page</th>
                  {STEPS.map((s) => (
                    <th key={s.key} className="py-2 pr-3 text-right font-medium">
                      {s.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {funnel.map((r) => (
                  <tr key={`${r.tag}|${r.door}`}>
                    <td className="py-2 pr-3 font-mono text-xs text-ink">{r.tag === "direct" ? "no tag" : r.tag}</td>
                    <td className="py-2 pr-3 text-sub">{DOOR_LABEL[r.door] ?? r.door}</td>
                    {STEPS.map((s) => (
                      <td key={s.key} className={`py-2 pr-3 text-right tabular-nums ${r.steps[s.key] ? "text-ink" : "text-faint"}`}>
                        {r.steps[s.key] ?? 0}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-faint">
              Counts of visits, once per visit per step. Nothing here identifies anyone. Tag a link with{" "}
              <span className="font-mono">?from=a-short-name</span> to give it its own row.
            </p>
          </div>
        )}
      </details>

      <div className="mt-6 space-y-4">
        {leads.length === 0 && (
          <p className="text-sm text-faint">Nothing yet — requests land here the moment someone sends the form.</p>
        )}
        {leads.map((lead) => {
          const status = STATUS_META[lead.status] ?? STATUS_META.NEW;
          const old = lead.stage in OLD_STAGE;
          const kind = old ? null : (KIND_META[lead.kind ?? "CALL"] ?? KIND_META.CALL);
          const wantsText = !old && !(lead.description ?? "").includes("Reach by call");
          const have = lead.have ? lead.have.split(",").filter(Boolean) : [];
          // level one on the site: why they're doing it, and the lines of their page
          const saved = readSaved(lead.answers, lead.stage === "STARTING" ? "starting" : "running", tradeOrOther(lead.trade));
          const lines = LESSONS.filter((l) => saved.profile[l.key]);
          const toClient = new URLSearchParams({
            name: lead.name,
            email: lead.email,
            phone: lead.phone ?? "",
            trade: lead.trade ?? "",
            start: lead.kind === "PAID" || lead.kind === "LIST" ? "SOLO" : "COACHED",
            lead: lead.id,
          });
          // what to send them, written from what they tapped on the site
          const firstName = lead.name.split(" ")[0];
          const said = lead.messy ? (PROBLEM_SAID[lead.messy] ?? "") : "";
          const followText = `Hi ${firstName}, it's ${me || "me"} from Messy Launch. You went through the site${lead.businessName ? ` for ${lead.businessName.toLowerCase()}` : ""}${said ? ` and said ${said}` : ""}. Did you get to try the first move? What are you trying to fix first?`;
          // the small action plan they asked for, rebuilt from their answers
          const raw = (lead.answers && typeof lead.answers === "object" && !Array.isArray(lead.answers) ? lead.answers : {}) as Record<string, unknown>;
          const theirDig = readDig(raw.dig);
          const theirPlan = theirDig && typeof raw.planKey === "string" ? buildActionPlan(theirDig) : null;
          const planLink = theirPlan ? `${base}/plan/${lead.id}.${raw.planKey}` : "";
          const follow = readFollow(raw);
          const planText = !theirPlan
            ? ""
            : follow.when
              ? `Hi ${firstName}, it's ${me || "me"} from Messy Launch. You picked ${dayLong(follow.when)} for move one (“${theirPlan.steps[0].title}”). How did it go?`
              : `Hi ${firstName}, it's ${me || "me"} from Messy Launch. Here's the plan we built from what you told us: ${planLink} One question back: ${theirPlan.question}`;
          const smsTo = (lead.phone ?? "").replace(/[^\d+]/g, "");
          return (
            <div key={lead.id} className={`card p-5 ${lead.kind === "PAID" && lead.status === "NEW" ? "!border-ok/60" : ""}`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold text-ink">{old ? lead.businessName : lead.name}</p>
                  <p className="text-sm text-faint">
                    {old && <>{lead.name} · </>}
                    {lead.phone && (
                      <>
                        <a className="underline hover:text-accent" href={`${wantsText ? "sms" : "tel"}:${lead.phone}`}>
                          {lead.phone}
                        </a>
                        {wantsText && lead.kind !== "PAID" && lead.kind !== "NOW" && <> (text first)</>}
                      </>
                    )}
                    {lead.phone && lead.email && <> · </>}
                    {lead.email && (
                      <a className="underline hover:text-accent" href={`mailto:${lead.email}`}>
                        {lead.email}
                      </a>
                    )}
                  </p>
                </div>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  {kind && <span className={`rounded-full border px-2.5 py-0.5 text-xs ${kind.color}`}>{kind.label}</span>}
                  {lead.stage === "STARTING" && <span className="rounded-full border border-line bg-card2 px-2.5 py-0.5 text-xs text-sub">Not paid yet</span>}
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs ${status.color}`}>{status.label}</span>
                  <span className="text-xs text-faint">{fmtDate(lead.createdAt)}</span>
                </div>
              </div>

              {kind?.hint && lead.status === "NEW" && <p className="mt-3 text-sm font-medium text-ink">{kind.hint}</p>}

              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                {old ? (
                  <>
                    <Fact label="Stage">{OLD_STAGE[lead.stage]}</Fact>
                    <Fact label="What's messy">{lead.messy ? lead.messy.split(",").join(" · ") : "—"}</Fact>
                    {lead.description && <Fact label="The business" wide>{lead.description}</Fact>}
                    {lead.goal && <Fact label="The 90-day win" wide>{lead.goal}</Fact>}
                  </>
                ) : (
                  <>
                    <Fact label={lead.stage === "STARTING" ? "First piece" : "Loudest problem"}>
                      {lead.messy ? (PROBLEM_LABEL[lead.messy] ?? lead.messy) : "Didn't pick one"}
                    </Fact>
                    <Fact label="The work">{lead.businessName}</Fact>
                    {lead.description && <Fact label="What they told the site" wide>{lead.description}</Fact>}
                    {lead.goal && <Fact label="First move the site gave them" wide>{lead.goal}</Fact>}
                    {have.length > 0 && (
                      <Fact label="On the board">
                        {have.length} of {ALL_KEYS.length} pieces ticked
                      </Fact>
                    )}
                    {lead.tag && <Fact label="Came in on">{lead.tag}</Fact>}
                    {saved.drive && <Fact label="What they want from this">{findDrive(saved.drive)?.label}</Fact>}
                    {lines.length > 0 && (
                      <Fact label="Their page so far" wide>
                        {lines.map((l) => (
                          <span key={l.key} className="block">
                            <span className="text-faint">{l.label}:</span> {saved.profile[l.key].t}
                          </span>
                        ))}
                      </Fact>
                    )}
                  </>
                )}
              </div>

              {/* something to say: a text to send, and where to start the call */}
              {!old && lead.status !== "CONVERTED" && lead.status !== "PASSED" && (
                <details className="mt-4 rounded-xl border border-line bg-card2/60 p-3">
                  <summary className="cursor-pointer text-sm font-semibold text-ink">What to say to {lead.name.split(" ")[0]}</summary>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-faint">A text to send</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink">{planText || followText}</p>
                  {smsTo && (
                    <a href={`sms:${smsTo}?&body=${encodeURIComponent(planText || followText)}`} className="mt-2 inline-block text-xs font-semibold text-accent underline underline-offset-4">
                      Open it in your messages →
                    </a>
                  )}
                  {follow.when && (
                    <p className="mt-3 text-sm text-ink">
                      <span className="chip border-accent/40 bg-accent/10 text-accent">📅 Doing move one on {dayLong(follow.when)}</span>
                    </p>
                  )}
                  {follow.reply && (
                    <p className="mt-3 rounded-xl border border-ok/40 bg-ok/10 px-3 py-2 text-sm leading-relaxed text-ink">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-ok">They answered your question</span>
                      {follow.reply}
                    </p>
                  )}
                  {theirPlan && (
                    <p className="mt-3 text-sm text-sub">
                      <span className="font-semibold text-ink">Stuck on:</span> {theirPlan.stuck.title}{" "}
                      <a href={planLink} className="font-semibold text-accent underline underline-offset-4">
                        Open their plan →
                      </a>
                    </p>
                  )}
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-faint">On the call, start here</p>
                  <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-ink">
                    {CALL_OPENERS.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ol>
                </details>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {["NEW", "CONTACTED", "CONVERTED", "PASSED"].map((s) => (
                  <form key={s} action={setLeadStatus}>
                    <input type="hidden" name="leadId" value={lead.id} />
                    <input type="hidden" name="status" value={s} />
                    <button
                      disabled={lead.status === s}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-default ${
                        lead.status === s
                          ? STATUS_META[s].color
                          : "border-line text-sub hover:border-accent/50 hover:text-ink"
                      }`}
                    >
                      {STATUS_META[s].label}
                    </button>
                  </form>
                ))}
                {!old &&
                  (lead.clientId ? (
                    <Link href={`/admin/clients/${lead.clientId}`} className="ml-auto text-xs font-semibold text-ok underline underline-offset-4 hover:text-ink">
                      Open their client page →
                    </Link>
                  ) : (
                    <Link
                      href={`/admin/clients/new?${toClient}`}
                      className={`ml-auto rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        lead.kind === "PAID" ? "bg-accent text-accent-ink hover:-translate-y-0.5" : "border border-line text-ink hover:border-accent/50"
                      }`}
                    >
                      Make them a client →
                    </Link>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
