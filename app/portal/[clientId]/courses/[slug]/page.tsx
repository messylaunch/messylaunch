import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Curriculum } from "@/components/Curriculum";
import { getLessonProgress, viewLesson, percent } from "@/lib/progress";

export const dynamic = "force-dynamic";

export default async function PortalCourse({
  params,
}: {
  params: Promise<{ clientId: string; slug: string }>;
}) {
  const { clientId, slug } = await params;
  const course = await db.course.findUnique({
    where: { slug },
    include: {
      modules: { orderBy: { order: "asc" }, include: { lessons: { orderBy: { order: "asc" } } } },
      enrollments: true,
    },
  });
  // only enrolled clients can view
  if (!course || !course.enrollments.some((e) => e.clientId === clientId)) notFound();
  const done = await getLessonProgress(clientId);
  const sections = course.modules.map((m) => ({ id: m.id, title: m.title, items: m.lessons.map((l) => viewLesson(l, done)) }));
  const all = sections.flatMap((s) => s.items);
  const watched = all.filter((l) => l.completedAt).length;
  const pct = percent(watched, all.length);

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 space-y-8">
      <div>
        <Link href={`/portal/${clientId}`} className="text-sm text-faint hover:text-sub">
          ← Your portal
        </Link>
        <h1 className="mt-2 font-display text-3xl font-black text-ink">{course.title}</h1>
        <p className="mt-2 max-w-2xl text-sub">{course.description}</p>
        <p className="mt-2 text-sm text-faint">{course.durationWeeks}-week pace — start whenever, keep the rhythm.</p>
        <div className="mt-5 max-w-md">
          <div className="flex justify-between text-sm">
            <span className="font-semibold text-ink">
              {watched}/{all.length} done
            </span>
            <span className="text-faint">{pct}%</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-card2">
            <div className="h-full rounded-full bg-ok transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs text-faint">Videos you already watched inside a project are checked off here too.</p>
        </div>
      </div>
      <Curriculum sections={sections} completable clientId={clientId} />
    </div>
  );
}
