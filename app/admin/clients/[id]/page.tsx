/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Avatar } from "@/components/Avatar";
import { PROJECT_STATUS, fmtDate } from "@/lib/meta";
import { LoginLink } from "@/components/LoginLink";
import { startPlan } from "@/lib/actions";
import { INVITE_TOKEN_DAYS } from "@/lib/auth";
import { planState, planSummary } from "@/lib/plan";
import { OFFER, findTrade } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function ClientDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const { created } = await searchParams;
  const client = await db.client.findUnique({
    where: { id },
    include: {
      user: true,
      businesses: { include: { niche: true, projects: { include: { tasks: true, sections: true } } } },
      enrollments: { include: { course: true } },
    },
  });
  if (!client) notFound();
  const first = client.user.name.split(" ")[0];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <Link href="/admin/clients" className="text-sm text-faint hover:text-sub">
          ← Clients
        </Link>
        <div className="mt-3 flex items-center gap-4">
          <Avatar src={client.user.avatarUrl} name={client.user.name} size={64} />
          <div>
            <h1 className="font-display text-3xl font-black text-ink">{client.user.name}</h1>
            <p className="text-sm text-faint">
              {client.user.email}
              {client.phone ? ` · ${client.phone}` : ""}
              {client.payRef ? ` · paid on the site${client.paidThrough ? `, through ${fmtDate(client.paidThrough)}` : " (one payment)"}` : ""}
            </p>
          </div>
        </div>
        {created && (
          <p role="status" className="mt-4 rounded-xl border border-ok/40 bg-ok/10 px-4 py-3 text-sm font-medium text-ink">
            ✓ {first} is added. Next: make their login link below and send it. Then open their plan.
          </p>
        )}
        {client.notes && (
          <div className="mt-4 rounded-xl border border-line bg-card p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-faint">Private notes</p>
            <p className="mt-1 whitespace-pre-line text-sm text-sub">{client.notes}</p>
          </div>
        )}
      </div>

      <section className="card p-5">
        <h2 className="text-lg font-bold text-ink">🔑 Get {first} logged in</h2>
        <p className="mt-1 text-sm text-sub">
          Make a link and send it yourself. One tap and they&apos;re in: no password. It works once and lasts {INVITE_TOKEN_DAYS} days. After that
          they can always log in at the login page with their email, or you can make a fresh link here.
        </p>
        <div className="mt-4">
          <LoginLink userId={client.user.id} firstName={first} phone={client.phone} days={INVITE_TOKEN_DAYS} />
        </div>
        <p className="mt-4 text-sm">
          <Link href={`/portal/${client.id}`} className="font-semibold text-sub underline decoration-accent decoration-2 underline-offset-4 hover:text-ink">
            See {first}&apos;s portal the way they see it →
          </Link>
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">Businesses & projects</h2>
        <div className="space-y-4">
          {client.businesses.map((b) => (
            <div key={b.id} className="card p-5">
              <div className="flex items-center gap-3">
                {b.logoUrl && <img src={b.logoUrl} alt="" className="h-12 w-12 rounded-xl" />}
                <div>
                  <p className="font-bold text-ink">{b.name}</p>
                  <p className="text-xs text-faint">
                    {[b.niche ? `${b.niche.emoji} ${b.niche.name}` : findTrade(b.trade ?? "")?.label, b.location].filter(Boolean).join(" · ")}
                    {b.isPublished && <span className="ml-2 text-ok">● live on portfolio</span>}
                  </p>
                </div>
                <Link
                  href={`/admin/businesses/${b.id}`}
                  className="ml-auto rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-sub transition hover:border-accent/50 hover:text-ink"
                >
                  Edit portfolio entry
                </Link>
              </div>
              <div className="mt-4 space-y-2">
                {b.projects.map((p) => {
                  const status = PROJECT_STATUS[p.status] ?? PROJECT_STATUS.ACTIVE;
                  const open = p.tasks.filter((t) => t.status !== "APPROVED").length;
                  const plan = planState(p.plan, p.sections.map((s) => ({ ...s, items: [] })), p.tasks);
                  if (plan) {
                    const cur = plan.current;
                    return (
                      <Link
                        key={p.id}
                        href={`/admin/projects/${p.slug}`}
                        className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm hover:border-accent"
                      >
                        <span className="font-semibold text-ink">🚀 {p.title}</span>
                        <span className="text-xs text-sub">{plan.needsIntake ? "not started yet" : planSummary(plan)}</span>
                        <span className="ml-auto text-xs font-semibold text-ink">
                          {plan.needsIntake
                            ? "Open →"
                            : cur
                              ? cur.task.status === "SUBMITTED"
                                ? `Review: ${cur.piece.name} →`
                                : `Building: ${cur.piece.name} →`
                              : "Pick the next piece →"}
                        </span>
                      </Link>
                    );
                  }
                  return (
                    <Link
                      key={p.id}
                      href={`/admin/projects/${p.slug}`}
                      className="flex items-center gap-3 rounded-xl border border-line bg-card2/60 px-4 py-3 text-sm hover:border-accent/40"
                    >
                      <span className="font-semibold text-ink">{p.title}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-xs ${status.color}`}>{status.label}</span>
                      <span className="ml-auto text-xs text-faint">
                        {open} open tasks · due {fmtDate(p.dueDate)}
                      </span>
                    </Link>
                  );
                })}
                {b.projects.length === 0 && <p className="text-sm text-faint">No projects yet.</p>}
                {!b.projects.some((p) => p.plan !== null) && (
                  <form action={startPlan} className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-line px-4 py-3">
                    <input type="hidden" name="businessId" value={b.id} />
                    <p className="mr-auto text-sm font-semibold text-ink">Start {first} on the {OFFER.weeks}-week plan</p>
                    <select name="mode" defaultValue="COACHED" className="input !w-auto !py-2 text-sm" aria-label="How they'll do it">
                      <option value="COACHED">{OFFER.coach.name} (you review each move)</option>
                      <option value="SOLO">{OFFER.solo.name} (platform only)</option>
                    </select>
                    <button className="btn btn-primary !py-2 text-sm">Start the plan</button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">Course enrollments</h2>
        <div className="flex flex-wrap gap-3">
          {client.enrollments.map((e) => (
            <Link
              key={e.id}
              href={`/admin/courses/${e.course.slug}`}
              className="rounded-xl border border-info/30 bg-info/10 px-4 py-2.5 text-sm text-info hover:bg-info/20"
            >
              🎓 {e.course.title}
            </Link>
          ))}
          {client.enrollments.length === 0 && <p className="text-sm text-faint">Not enrolled in any courses.</p>}
        </div>
      </section>
    </div>
  );
}
