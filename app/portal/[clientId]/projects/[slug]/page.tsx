/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Curriculum } from "@/components/Curriculum";
import { TaskCard } from "@/components/TaskCard";
import { Thread } from "@/components/Thread";
import { ProjectPulse } from "@/components/ProjectPulse";
import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/meta";
import { getLessonProgress, viewItem, loadProject } from "@/lib/progress";

export const dynamic = "force-dynamic";

export default async function PortalProject({
  params,
}: {
  params: Promise<{ clientId: string; slug: string }>;
}) {
  const { clientId, slug } = await params;
  const project = await loadProject(slug);
  // only this client's own projects render here (layout enforces who can be clientId)
  if (!project || project.business.clientId !== clientId) notFound();
  const viewer = await requireUser(); // the session user: the client, or the admin viewing as them
  const done = await getLessonProgress(clientId);
  const sections = project.sections.map((s) => ({ ...s, items: s.items.map((it) => viewItem(it, done)) }));
  const watchFor = (t: (typeof project.tasks)[number]) =>
    t.lessons.map((tl) => ({ lessonId: tl.lessonId, title: tl.lesson.title, done: done.has(tl.lessonId) }));

  const yourTasks = project.tasks.filter((t) => t.assignedTo === "CLIENT");
  const michaelsTasks = project.tasks.filter((t) => t.assignedTo === "ADMIN");

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div>
        <Link href={`/portal/${clientId}`} className="text-sm text-faint hover:text-sub">
          ← Your portal
        </Link>
        <div className="mt-2 flex items-center gap-4">
          {project.business.logoUrl && <img src={project.business.logoUrl} alt="" className="h-14 w-14 rounded-2xl" />}
          <div>
            <h1 className="font-display text-3xl font-black text-ink">{project.title}</h1>
            <p className="text-sm text-faint">
              {project.business.name} · due {fmtDate(project.dueDate)}
            </p>
          </div>
        </div>
        {project.description && <p className="mt-3 max-w-3xl text-sub">{project.description}</p>}
      </div>

      <ProjectPulse tasks={project.tasks} items={sections.flatMap((s) => s.items)} />

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-lg font-bold text-ink">📋 Your to-dos ({yourTasks.length})</h2>
            <div className="space-y-3">
              {yourTasks.map((t) => (
                <TaskCard key={t.id} task={t} perspective="CLIENT" watch={watchFor(t)} clientId={clientId} />
              ))}
              {yourTasks.length === 0 && <p className="text-sm text-faint">Nothing on your plate right now.</p>}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-bold text-ink">🚀 What Michael owes you ({michaelsTasks.length})</h2>
            <div className="space-y-3">
              {michaelsTasks.map((t) => (
                <TaskCard key={t.id} task={t} perspective="CLIENT" watch={watchFor(t)} clientId={clientId} />
              ))}
              {michaelsTasks.length === 0 && <p className="text-sm text-faint">Nothing pending from Michael.</p>}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="mb-4 text-lg font-bold text-ink">💬 Thread with Michael</h2>
          <Thread projectId={project.id} messages={project.messages} viewerId={viewer.id} />
        </section>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">📚 Project content</h2>
        <p className="mb-4 text-sm text-faint">Work through these in order and mark each one complete. Course videos marked 🔗 synced count everywhere: watch one once and it&apos;s checked off in your course and every project.</p>
        <Curriculum sections={sections} completable clientId={clientId} />
      </section>
    </div>
  );
}
