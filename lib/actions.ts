"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { notify, projectParties } from "./notify";
import { getSessionUser } from "./auth";

function revalidateAll() {
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath("/portal");
}

// Session user, or bounce to login. Authorization always comes from the
// session — client-supplied ids are never trusted for identity.
async function currentUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

// Is this user a participant of the project (the admin, or the project's client)?
async function requireParticipant(projectId: string) {
  const user = await currentUser();
  const parties = await projectParties(projectId);
  if (!parties) throw new Error("Project not found");
  if (user.id !== parties.adminId && user.id !== parties.clientUserId) redirect("/portal");
  return { user, parties };
}

// --- Project thread ---

export async function postMessage(formData: FormData) {
  const projectId = String(formData.get("projectId"));
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;
  const { user, parties } = await requireParticipant(projectId);

  const msg = await db.message.create({ data: { projectId, authorId: user.id, body }, include: { author: true } });
  const recipients = [parties.adminId, parties.clientUserId].filter((id) => id !== user.id);
  await notify(recipients, (userId) => ({
    title: `💬 ${msg.author.name} on ${parties.project.title}`,
    body: body.length > 90 ? `${body.slice(0, 90)}…` : body,
    href: parties.hrefFor(userId),
  }));
  revalidateAll();
}

// --- Tasks / requests ---

export async function createTask(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal"); // tasks are created from Mission Control

  const projectId = String(formData.get("projectId"));
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const assignedTo = String(formData.get("assignedTo") ?? "CLIENT");
  const dueDateRaw = String(formData.get("dueDate") ?? "");
  // "Watch first": course videos picked for this task (checkbox list)
  const lessonIds = [...new Set(formData.getAll("lessonIds").map(String).filter(Boolean))];
  await db.task.create({
    data: {
      projectId,
      title,
      details: String(formData.get("details") ?? "") || null,
      assignedTo,
      dueDate: dueDateRaw ? new Date(dueDateRaw) : null,
      lessons: lessonIds.length ? { create: lessonIds.map((lessonId, order) => ({ lessonId, order })) } : undefined,
    },
  });

  if (assignedTo === "CLIENT") {
    const parties = await projectParties(projectId);
    if (parties) {
      await notify([parties.clientUserId], (userId) => ({
        title: `📋 New to-do on ${parties.project.title}`,
        body: title,
        href: parties.hrefFor(userId),
      }));
    }
  }
  revalidateAll();
}

export async function submitTask(formData: FormData) {
  const id = String(formData.get("taskId"));
  const existing = await db.task.findUnique({ where: { id } });
  if (!existing) return;
  const { user, parties } = await requireParticipant(existing.projectId);

  // only the assignee's side can submit
  const assigneeId = existing.assignedTo === "CLIENT" ? parties.clientUserId : parties.adminId;
  if (user.id !== assigneeId) return;

  const task = await db.task.update({
    data: { status: "SUBMITTED", submissionNote: String(formData.get("submissionNote") ?? "") || null },
    where: { id },
  });

  const reviewer = task.assignedTo === "CLIENT" ? parties.adminId : parties.clientUserId;
  await notify([reviewer], (userId) => ({
    title: `📥 Ready for review: ${task.title}`,
    body: `On ${parties.project.title} — approve it or request changes.`,
    href: parties.hrefFor(userId),
  }));
  revalidateAll();
}

export async function reviewTask(formData: FormData) {
  const id = String(formData.get("taskId"));
  const existing = await db.task.findUnique({ where: { id } });
  if (!existing) return;
  const { user, parties } = await requireParticipant(existing.projectId);

  // only the side that ISN'T the assignee reviews
  const reviewerId = existing.assignedTo === "CLIENT" ? parties.adminId : parties.clientUserId;
  if (user.id !== reviewerId) return;

  const decision = String(formData.get("decision"));
  const approved = decision === "APPROVED";
  const task = await db.task.update({
    data: { status: approved ? "APPROVED" : "CHANGES_REQUESTED" },
    where: { id },
  });

  const assignee = task.assignedTo === "CLIENT" ? parties.clientUserId : parties.adminId;
  await notify([assignee], (userId) => ({
    title: approved ? `✅ Approved: ${task.title}` : `🔁 Changes requested: ${task.title}`,
    body: `On ${parties.project.title}`,
    href: parties.hrefFor(userId),
  }));
  revalidateAll();
}

export async function reopenTask(formData: FormData) {
  const id = String(formData.get("taskId"));
  const existing = await db.task.findUnique({ where: { id } });
  if (!existing) return;
  await requireParticipant(existing.projectId);
  await db.task.update({ data: { status: "OPEN" }, where: { id } });
  revalidateAll();
}

// --- Project content progress ---

export async function toggleItemComplete(formData: FormData) {
  const id = String(formData.get("itemId"));
  const item = await db.projectItem.findUnique({ where: { id }, include: { section: true } });
  if (!item) return;
  const { parties } = await requireParticipant(item.section.projectId);
  if (item.lessonId) {
    // a course video: the checkmark lives on the client's lesson progress
    await flipLesson(parties.project.business.clientId, item.lessonId);
  } else {
    await db.projectItem.update({
      data: { completedAt: item.completedAt ? null : new Date() },
      where: { id },
    });
  }
  revalidateAll();
}

// --- Course videos: watch once, counts everywhere ---

async function flipLesson(clientId: string, lessonId: string, want?: boolean) {
  const existing = await db.lessonProgress.findUnique({ where: { clientId_lessonId: { clientId, lessonId } } });
  const target = want ?? !existing;
  if (target && !existing) await db.lessonProgress.create({ data: { clientId, lessonId } });
  if (!target && existing) await db.lessonProgress.delete({ where: { id: existing.id } });
}

// Can this client see this lesson? Enrolled in its course, or it was pulled
// into one of their projects or tasks.
async function clientCanSeeLesson(clientId: string, lessonId: string) {
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      module: { include: { course: { include: { enrollments: { where: { clientId } } } } } },
      projectItems: { where: { section: { project: { business: { clientId } } } }, take: 1 },
      tasks: { where: { task: { project: { business: { clientId } } } }, take: 1 },
    },
  });
  if (!lesson) return false;
  return lesson.module.course.enrollments.length > 0 || lesson.projectItems.length > 0 || lesson.tasks.length > 0;
}

// Marks a course video watched (or not) for a client. Clients can only mark
// their own; the admin can mark for any client.
export async function toggleLessonComplete(formData: FormData) {
  const user = await currentUser();
  const lessonId = String(formData.get("lessonId"));
  const clientId = String(formData.get("clientId"));
  const wantRaw = formData.get("done");
  const want = wantRaw === null ? undefined : String(wantRaw) === "1";
  if (user.role !== "ADMIN" && user.client?.id !== clientId) redirect("/portal");
  if (!(await clientCanSeeLesson(clientId, lessonId))) return;
  await flipLesson(clientId, lessonId, want);
  revalidateAll();
}

// Admin: pull course videos into a project section. They stay linked to the
// course, so progress is shared.
export async function addLessonsToProject(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const sectionId = String(formData.get("sectionId"));
  const lessonIds = [...new Set(formData.getAll("lessonIds").map(String).filter(Boolean))];
  if (!lessonIds.length) return;
  const section = await db.projectSection.findUnique({ where: { id: sectionId }, include: { items: true } });
  if (!section) return;
  const already = new Set(section.items.map((i) => i.lessonId).filter(Boolean));
  const lessons = await db.lesson.findMany({ where: { id: { in: lessonIds.filter((id) => !already.has(id)) } } });
  const byId = new Map(lessons.map((l) => [l.id, l]));
  let order = section.items.reduce((m, i) => Math.max(m, i.order), 0);
  for (const id of lessonIds) {
    const l = byId.get(id);
    if (!l) continue;
    await db.projectItem.create({
      data: { sectionId, lessonId: l.id, title: l.title, type: l.type, order: ++order },
    });
  }
  revalidateAll();
}

// --- Leads ---

export async function setLeadStatus(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const status = String(formData.get("status"));
  if (!["NEW", "CONTACTED", "CONVERTED", "PASSED"].includes(status)) return;
  await db.lead.update({ data: { status }, where: { id: String(formData.get("leadId")) } });
  revalidatePath("/admin/leads");
}

// --- Portfolio (public businesses) ---

function revalidatePortfolio(slug?: string) {
  revalidatePath("/admin/businesses");
  revalidatePath("/work");
  revalidatePath("/niches");
  revalidatePath("/");
  if (slug) revalidatePath(`/niches/${slug}`);
}

export async function togglePublishBusiness(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const id = String(formData.get("businessId"));
  const isPublished = formData.get("isPublished") === "true";
  const business = await db.business.update({
    data: { isPublished: !isPublished },
    where: { id },
    include: { niche: true },
  });
  revalidatePortfolio(business.niche?.slug);
}

export async function updateBusiness(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const id = String(formData.get("businessId"));
  const str = (name: string) => {
    const v = formData.get(name);
    return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
  };
  const nicheId = str("nicheId");
  const business = await db.business.update({
    where: { id },
    data: {
      name: String(formData.get("name") ?? "").trim(),
      tagline: str("tagline"),
      logoUrl: str("logoUrl"),
      location: str("location"),
      story: str("story"),
      firstWin: str("firstWin"),
      currentState: str("currentState"),
      services: str("services"),
      founderName: str("founderName"),
      founderPhotoUrl: str("founderPhotoUrl"),
      founderBio: str("founderBio"),
      nicheId,
    },
    include: { niche: true },
  });
  revalidatePortfolio(business.niche?.slug);
  redirect("/admin/businesses");
}

// --- Notifications ---

export async function markNotificationsRead() {
  const user = await currentUser();
  await db.notification.updateMany({
    data: { readAt: new Date() },
    where: { userId: user.id, readAt: null },
  });
  revalidateAll();
}
