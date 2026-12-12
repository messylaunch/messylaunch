// "Watch once, counts everywhere."
//
// A client's video progress lives in LessonProgress (one row per client per
// lesson). Course pages, project items pulled from the course (ProjectItem.lessonId)
// and a task's "watch first" videos (TaskLesson) all read from that one table,
// so a video watched in any of those places shows checked off in all of them.

import type { Prisma } from "@prisma/client";
import { db } from "./db";

// Until the hosted database gets the new tables (`npm run db:push`), these
// helpers fall back to the old behavior instead of breaking the portal.
function warnSchema(e: unknown) {
  console.warn("[progress] database is missing the course-progress tables — run `npm run db:push`.", e);
}

export type DoneMap = Map<string, Date>; // lessonId -> when it was watched

export async function getLessonProgress(clientId: string): Promise<DoneMap> {
  try {
    const rows = await db.lessonProgress.findMany({ where: { clientId }, select: { lessonId: true, completedAt: true } });
    return new Map(rows.map((r) => [r.lessonId, r.completedAt]));
  } catch (e) {
    warnSchema(e);
    return new Map();
  }
}

const projectInclude = {
  business: { include: { client: { include: { user: true } }, niche: true } },
  sections: { orderBy: { order: "asc" }, include: { items: { orderBy: { order: "asc" }, include: { lesson: true } } } },
  tasks: {
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    include: { lessons: { orderBy: { order: "asc" }, include: { lesson: true } } },
  },
  messages: { orderBy: { createdAt: "asc" }, include: { author: true } },
} satisfies Prisma.ProjectInclude;

export type FullProject = Prisma.ProjectGetPayload<{ include: typeof projectInclude }>;

// A project with everything the project pages show, including which course
// videos are pulled in and which are "watch first" on each task.
export async function loadProject(slug: string): Promise<FullProject | null> {
  try {
    return await db.project.findUnique({ where: { slug }, include: projectInclude });
  } catch (e) {
    warnSchema(e);
    const p = await db.project.findUnique({
      where: { slug },
      include: {
        ...projectInclude,
        sections: {
          orderBy: { order: "asc" },
          include: {
            items: {
              orderBy: { order: "asc" },
              select: { id: true, sectionId: true, title: true, type: true, content: true, bunnyVideoId: true, order: true, completedAt: true },
            },
          },
        },
        tasks: { orderBy: [{ status: "asc" }, { dueDate: "asc" }] },
      },
    });
    if (!p) return null;
    return {
      ...p,
      sections: p.sections.map((s) => ({ ...s, items: s.items.map((it) => ({ ...it, lessonId: null, lesson: null })) })),
      tasks: p.tasks.map((t) => ({ ...t, lessons: [] })),
    };
  }
}

type LessonLike = { id: string; title: string; type: string; content: string | null; bunnyVideoId: string | null };
type ItemLike = {
  id: string;
  title: string;
  type: string;
  content: string | null;
  bunnyVideoId: string | null;
  completedAt: Date | null;
  lessonId?: string | null;
  lesson?: LessonLike | null;
};

// A project item as it should be shown: a course video reads its title, video,
// and checkmark from the course lesson; anything else keeps its own.
export function viewItem(item: ItemLike, done: DoneMap) {
  if (item.lessonId && item.lesson) {
    return {
      id: item.id,
      title: item.lesson.title,
      type: item.lesson.type,
      content: item.lesson.content,
      bunnyVideoId: item.lesson.bunnyVideoId,
      completedAt: done.get(item.lessonId) ?? null,
      lessonId: item.lessonId,
    };
  }
  return { ...item, lessonId: null, lesson: undefined };
}

// A course lesson as a curriculum row, with the client's checkmark.
export function viewLesson(lesson: LessonLike, done: DoneMap) {
  return { ...lesson, completedAt: done.get(lesson.id) ?? null, lessonId: lesson.id };
}

// Course % for a client.
export function percent(done: number, total: number) {
  return total ? Math.round((done / total) * 100) : 0;
}
