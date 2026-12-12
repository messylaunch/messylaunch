import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { embedUrl } from "@/lib/bunny";
import { toggleLessonComplete } from "@/lib/actions";

export const dynamic = "force-dynamic";

// One course video, wherever it was assigned from. Marking it watched here
// checks it off in the course, every project it's pulled into, and every task.
export default async function PortalLesson({
  params,
}: {
  params: Promise<{ clientId: string; lessonId: string }>;
}) {
  const { clientId, lessonId } = await params; // layout enforces who can be clientId
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      module: { include: { course: { include: { enrollments: { where: { clientId } } } } } },
      projectItems: {
        where: { section: { project: { business: { clientId } } } },
        include: { section: { include: { project: true } } },
      },
      tasks: { where: { task: { project: { business: { clientId } } } }, include: { task: { include: { project: true } } } },
      progress: { where: { clientId } },
    },
  });
  if (!lesson) notFound();
  const enrolled = lesson.module.course.enrollments.length > 0;
  if (!enrolled && !lesson.projectItems.length && !lesson.tasks.length) notFound();
  const done = lesson.progress[0]?.completedAt ?? null;

  const places = [
    ...(enrolled
      ? [{ key: "course", label: `📚 ${lesson.module.course.title} · ${lesson.module.title}`, href: `/portal/${clientId}/courses/${lesson.module.course.slug}` }]
      : []),
    ...lesson.projectItems.map((pi) => ({
      key: pi.id,
      label: `🗂️ ${pi.section.project.title} · ${pi.section.title}`,
      href: `/portal/${clientId}/projects/${pi.section.project.slug}`,
    })),
    ...lesson.tasks.map((tl) => ({
      key: tl.taskId,
      label: `📋 To-do: ${tl.task.title}`,
      href: `/portal/${clientId}/projects/${tl.task.project.slug}`,
    })),
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <div>
        <Link href={`/portal/${clientId}`} className="text-sm text-faint hover:text-sub">
          ← Your portal
        </Link>
        <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-faint">{lesson.module.course.title}</p>
        <h1 className="mt-1 font-display text-3xl font-black text-ink">{lesson.title}</h1>
      </div>

      {lesson.bunnyVideoId && (
        <div className="aspect-video overflow-hidden rounded-2xl border border-line bg-black shadow-lg">
          <iframe
            src={embedUrl(lesson.bunnyVideoId)}
            className="h-full w-full"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            title={lesson.title}
          />
        </div>
      )}
      {lesson.content && (
        <p className="max-w-2xl whitespace-pre-line border-l-2 border-accent/40 pl-4 leading-relaxed text-sub">{lesson.content}</p>
      )}

      <form action={toggleLessonComplete} className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="lessonId" value={lesson.id} />
        <input type="hidden" name="clientId" value={clientId} />
        <input type="hidden" name="done" value={done ? "0" : "1"} />
        <button
          className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
            done ? "border border-line text-faint hover:text-sub" : "bg-ok text-paper hover:brightness-110"
          }`}
        >
          {done ? "Mark as not watched" : "✓ I watched it!"}
        </button>
        {done && <span className="text-sm text-ok">Watched ✓ and checked off everywhere below</span>}
      </form>

      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="font-bold text-ink">🔗 This video shows up in</h2>
        <ul className="mt-3 space-y-2">
          {places.map((p) => (
            <li key={p.key}>
              <Link href={p.href} className="text-sm text-sub hover:text-ink hover:underline">
                {p.label} {done && <span className="text-ok">✓</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
