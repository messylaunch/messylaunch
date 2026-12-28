import { db } from "@/lib/db";
import { setLeadStatus } from "@/lib/actions";
import { fmtDate } from "@/lib/meta";
import { CALL, PROBLEM_LABEL } from "@/lib/site";

export const dynamic = "force-dynamic";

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

function Fact({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`rounded-xl border border-line bg-card2/60 p-3 ${wide ? "sm:col-span-2" : ""}`}>
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-faint">{label}</p>
      <p className="mt-1 text-ink">{children}</p>
    </div>
  );
}

export default async function LeadsPage() {
  const leads = await db.lead.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-black text-ink">Call requests 📞</h1>
      <p className="mt-1 text-sub">
        Everyone who asked for a call or a text on the site. The site tells them they&apos;ll hear back within {CALL.replyWithin}.
      </p>

      <div className="mt-8 space-y-4">
        {leads.length === 0 && (
          <p className="text-sm text-faint">Nothing yet — requests land here the moment someone sends the form.</p>
        )}
        {leads.map((lead) => {
          const status = STATUS_META[lead.status] ?? STATUS_META.NEW;
          const old = lead.stage in OLD_STAGE;
          const wantsText = !old && (lead.description ?? "").includes("Reach by text");
          return (
            <div key={lead.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <p className="font-display text-lg font-bold text-ink">{old ? lead.businessName : lead.name}</p>
                  <p className="text-sm text-faint">
                    {old && <>{lead.name} · </>}
                    {lead.phone && (
                      <>
                        <a className="underline hover:text-accent" href={`${wantsText ? "sms" : "tel"}:${lead.phone}`}>
                          {lead.phone}
                        </a>
                        {wantsText && <> (wants a text first)</>}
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
                <span className={`ml-auto rounded-full border px-2.5 py-0.5 text-xs ${status.color}`}>{status.label}</span>
                <span className="text-xs text-faint">{fmtDate(lead.createdAt)}</span>
              </div>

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
                    <Fact label="Loudest problem">{lead.messy ? (PROBLEM_LABEL[lead.messy] ?? lead.messy) : "Didn't pick one"}</Fact>
                    <Fact label="The work">{lead.businessName}</Fact>
                    {lead.description && <Fact label="What they told the site" wide>{lead.description}</Fact>}
                    {lead.goal && <Fact label="First move the site gave them" wide>{lead.goal}</Fact>}
                  </>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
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
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
