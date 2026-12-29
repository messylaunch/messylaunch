import Link from "next/link";
import { db } from "@/lib/db";
import { Avatar } from "@/components/Avatar";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await db.client.findMany({
    include: {
      user: true,
      businesses: { include: { niche: true, projects: true } },
      enrollments: { include: { course: true } },
    },
    orderBy: { user: { name: "asc" } },
  });

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-black text-ink">Clients 👥</h1>
          <p className="mt-1 text-sub">Every client, their businesses, and what you&apos;re working on together.</p>
        </div>
        <Link href="/admin/clients/new" className="btn btn-primary">
          + Add a client
        </Link>
      </div>

      {clients.length === 0 && (
        <div className="card mt-8 p-8 text-center">
          <p className="font-display text-xl font-black text-ink">No clients yet.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-sub">
            Add your first one. You&apos;ll get a login link to send them, and you can start their plan right away.
          </p>
          <Link href="/admin/clients/new" className="btn btn-primary mt-5">
            Add a client
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {clients.map((c) => (
          <Link
            key={c.id}
            href={`/admin/clients/${c.id}`}
            className="card card-hover p-5"
          >
            <div className="flex items-center gap-3">
              <Avatar src={c.user.avatarUrl} name={c.user.name} size={48} />
              <div>
                <p className="font-bold text-ink">{c.user.name}</p>
                <p className="text-xs text-faint">{c.user.email}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {c.businesses.map((b) => (
                <span key={b.id} className="rounded-full border border-line bg-card2 px-2.5 py-1 text-sub">
                  {b.niche?.emoji} {b.name}
                </span>
              ))}
              {c.enrollments.map((e) => (
                <span key={e.id} className="rounded-full border border-info/30 bg-info/10 px-2.5 py-1 text-info">
                  🎓 {e.course.title}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
