"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { notify, projectParties } from "./notify";
import { INVITE_TOKEN_DAYS, appBaseUrl, getSessionUser, hashToken, newRawToken } from "./auth";
import { sendLoginEmail } from "./mail";
import { findTrade } from "./site";
import { ALL_KEYS, LAUNCH, PART_NAME, findPiece, launchReady, tradeOrOther } from "./board";
import { createPlanProject, writeDayNote } from "./plan-store";
import { buildSample, isSample, removeSamples } from "./sample";
import { RULES, findDrive, findLesson, readAnswer } from "./course";
import { ASK_LEN, ASK_MAX, NOTE_LEN, readAware } from "./aware";
import { LOOK_MARK, AI_DAILY, aiUsed, intakeFrom, planState, readPlan, weekLabel, weekRows, type PlanMode } from "./plan";
import { aiConfigured, secondLook } from "./ai";
import { findHelper } from "./team";
import { fmtDate } from "./meta";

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
  // The sample client (lib/sample.ts) has nobody behind it: the owner plays it.
  // So on a sample, what the owner taps counts as the client's own tap.
  const them = parties.project.business.client.user;
  if (user.id === parties.adminId && isSample(them.email)) return { user: { ...user, id: them.id, name: them.name, role: "CLIENT" }, parties };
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

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

// A coach's review comes in three short parts (what worked, the one fix, the
// call). Anyone else's is a single note. Either way it is stored as plain lines.
function reviewNoteFrom(formData: FormData): string | null {
  const part = (name: string) => String(formData.get(name) ?? "").trim().slice(0, 600);
  const lines = [
    part("worked") && `What worked: ${part("worked")}`,
    part("fix") && `One fix: ${part("fix")}`,
    part("call") && `The call: ${part("call")}`,
    part("reviewNote"),
  ].filter(Boolean);
  return lines.length ? lines.join("\n") : null;
}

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
  const reviewNote = reviewNoteFrom(formData);
  const task = await db.task.update({
    // a review with nothing written keeps whatever was said last time
    data: { status: approved ? "APPROVED" : "CHANGES_REQUESTED", ...(reviewNote ? { reviewNote } : {}) },
    where: { id },
  });

  const piece = findPiece(task.pieceKey);
  const assignee = task.assignedTo === "CLIENT" ? parties.clientUserId : parties.adminId;
  await notify([assignee], (userId) => ({
    title: approved
      ? piece
        ? `✅ In place: ${piece.name}`
        : `✅ Approved: ${task.title}`
      : `🔁 One more pass: ${piece?.name ?? task.title}`,
    body: reviewNote
      ? clip(reviewNote.replace(/\n+/g, " · "), 110)
      : approved && piece
        ? "Pick your next move."
        : `On ${parties.project.title}`,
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

// --- Clients (Mission Control) ---

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "business"
  );
}

async function freeBusinessSlug(base: string) {
  let slug = base;
  for (let i = 2; await db.business.findUnique({ where: { slug }, select: { id: true } }); i++) slug = `${base}-${i}`;
  return slug;
}

// Add a client by hand: their login, their client record and their business,
// in one go. They get in with a login link made on their client page.
export async function createClient(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");

  const str = (name: string, max: number) => String(formData.get(name) ?? "").trim().slice(0, max);
  const name = str("name", 80);
  const email = str("email", 160).toLowerCase();
  const phone = str("phone", 30);
  const businessName = str("businessName", 80) || name;
  const trade = findTrade(str("trade", 16))?.key ?? null;
  const notes = str("notes", 2000);

  // send the form back filled in, with what went wrong
  const back = (error: string): never => {
    const q = new URLSearchParams({ error, name, email, phone, businessName, trade: trade ?? "", notes, start: str("start", 10), lead: str("lead", 40) });
    redirect(`/admin/clients/new?${q}`);
  };
  if (!name) back("name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) back("email");
  if (await db.user.findUnique({ where: { email }, select: { id: true } })) back("exists");

  const client = await db.client.create({
    data: {
      phone: phone || null,
      notes: notes || null,
      user: { create: { name, email, role: "CLIENT" } },
      businesses: { create: { name: businessName, slug: await freeBusinessSlug(slugify(businessName)), trade } },
    },
    include: { businesses: true },
  });
  // Made from a call request? Mark it, link it, and carry over what they
  // already told the site (the pieces they ticked, and which door they used).
  const lead = await db.lead.findUnique({ where: { id: str("lead", 40) || "-" } }).catch(() => null);
  const start = str("start", 10);
  if (start === "COACHED" || start === "SOLO") {
    await createPlanProject(client.businesses[0].id, start, {
      have: lead?.have?.split(",") ?? [],
      starting: lead?.stage === "STARTING",
      answers: lead?.answers,
    });
  }
  if (lead) {
    await db.lead.update({ where: { id: lead.id }, data: { status: "CONVERTED", clientId: client.id } }).catch(() => {});
    revalidatePath("/admin/leads");
  }

  revalidatePath("/admin/clients");
  redirect(`/admin/clients/${client.id}?created=1`);
}

export type LoginLinkState = { link?: string; emailed?: boolean; emailError?: boolean; error?: string };

// Make a one-time login link for a client, for the owner to text or email.
// Only an admin can make one, only for a client account, and only the hash is
// stored: the link is shown once, here.
export async function createLoginLink(_prev: LoginLinkState, formData: FormData): Promise<LoginLinkState> {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");

  const target = await db.user.findUnique({ where: { id: String(formData.get("userId") ?? "") } });
  if (!target || target.role !== "CLIENT") return { error: "That client wasn't found." };

  const raw = newRawToken();
  await db.loginToken.create({
    data: {
      tokenHash: hashToken(raw),
      userId: target.id,
      expiresAt: new Date(Date.now() + INVITE_TOKEN_DAYS * 24 * 60 * 60 * 1000),
    },
  });
  const link = `${appBaseUrl()}/api/auth/verify?token=${raw}`;

  if (formData.get("send") === "email") {
    if (!process.env.RESEND_API_KEY) return { link, emailError: true };
    try {
      await sendLoginEmail(target.email, link, { invite: true, days: INVITE_TOKEN_DAYS });
      return { link, emailed: true };
    } catch (e) {
      console.warn("[login link] email did not send", e);
      return { link, emailError: true };
    }
  }
  return { link };
}

// --- Plans: the board, run week by week (lib/board.ts, lib/plan.ts) ---

const planInclude = { sections: { include: { items: true } }, tasks: true } as const;

async function loadPlan(projectId: string) {
  const project = await db.project.findUnique({ where: { id: projectId }, include: planInclude });
  const state = project ? planState(project.plan, project.sections, project.tasks) : null;
  return project && state ? { project, state } : null;
}

// Mission Control: start a client on the board.
export async function startPlan(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");

  const mode: PlanMode = formData.get("mode") === "SOLO" ? "SOLO" : "COACHED";
  const project = await createPlanProject(String(formData.get("businessId") ?? ""), mode);
  if (!project) return;

  const parties = await projectParties(project.id);
  if (parties) {
    await notify([parties.clientUserId], (userId) => ({
      title: "🚀 Your plan is ready",
      body: "Start with three taps: what you want from this, and the day you'll work on it.",
      href: parties.hrefFor(userId),
    }));
  }
  revalidateAll();
  redirect(`/admin/projects/${project.slug}`);
}

// The client feeds their business in (or the coach does it with them on a call).
export async function saveIntake(formData: FormData) {
  const projectId = String(formData.get("projectId"));
  const { user, parties } = await requireParticipant(projectId);
  const project = await db.project.findUnique({ where: { id: projectId } });
  const current = readPlan(project?.plan);
  if (!project || !current) return;

  const plan = intakeFrom(formData, current);
  await db.$transaction([
    db.project.update({ where: { id: projectId }, data: { plan } }),
    db.business.update({ where: { id: project.businessId }, data: { trade: plan.trade } }),
  ]);

  if (user.id !== parties.adminId && plan.mode === "COACHED") {
    const state = planState(plan, [], []);
    await notify([parties.adminId], (userId) => ({
      title: `🧭 ${parties.clientName} told you where things stand`,
      body: `${state?.count ?? 0} of ${state?.total ?? ALL_KEYS.length} in place${plan.loudest ? ` · loudest: ${PART_NAME[plan.loudest]}` : ""}${plan.said ? ` · “${clip(plan.said, 60)}”` : ""}`,
      href: parties.hrefFor(userId),
    }));
  }
  revalidateAll();
}

// The start: why they're here, whether they're paid for it yet, and the ground
// rules (their day, how to nudge them). Three taps, then week one.
export async function beginPlan(formData: FormData) {
  const projectId = String(formData.get("projectId"));
  const { user, parties } = await requireParticipant(projectId);
  const project = await db.project.findUnique({ where: { id: projectId } });
  const current = readPlan(project?.plan);
  if (!project || !current) return;

  const one = (k: string) => String(formData.get(k) ?? "");
  const drive = findDrive(one("drive"));
  const day = RULES.day.choices.find((c) => c.key === one("day"));
  const nudge = RULES.nudge.choices.find((c) => c.key === one("nudge"));
  if (!drive || !day) return; // both are asked for; the form holds the button until they're tapped

  // someone who paid before telling the site their kind of work says it here
  const trade = findTrade(one("trade"));
  if (trade) await db.business.update({ where: { id: project.businessId }, data: { trade: trade.key } });

  const plan = {
    ...current,
    ...(trade ? { trade: trade.key } : {}),
    drive: drive.key,
    door: one("paid") === "no" ? ("starting" as const) : one("paid") === "yes" ? ("running" as const) : current.door,
    day: day.key,
    nudge: nudge?.key ?? current.nudge,
    intakeAt: current.intakeAt ?? new Date().toISOString(),
  };
  await db.project.update({ where: { id: projectId }, data: { plan } });

  if (user.id !== parties.adminId && plan.mode === "COACHED") {
    await notify([parties.adminId], (userId) => ({
      title: `🧭 ${parties.clientName} started their plan`,
      body: `Wants: ${drive.short}. Their day: ${day.label}.`,
      href: parties.hrefFor(userId),
    }));
  }
  revalidateAll();
}

// One line of their page: a lesson answered, or a line changed later. The
// answer is read the same careful way wherever it comes from.
export async function saveAnswer(formData: FormData) {
  const projectId = String(formData.get("projectId"));
  await requireParticipant(projectId);
  const project = await db.project.findUnique({ where: { id: projectId } });
  const current = readPlan(project?.plan);
  const lesson = findLesson(String(formData.get("key") ?? ""));
  if (!project || !current || !lesson) return;

  const c = formData.get("c");
  const t = formData.get("t");
  const answer = readAnswer(lesson, { c: typeof c === "string" && c ? c : undefined, t: typeof t === "string" ? t : undefined }, current.door, tradeOrOther(current.trade));
  if (!answer) return;

  const profile = { ...current.profile, [lesson.key]: answer };
  // a few answers also steer the order inside a part
  const fear = Number(profile.fear?.c);
  const plan = {
    ...current,
    profile,
    fear: fear >= 1 && fear <= 10 ? fear : current.fear,
    then: profile.then?.c ?? (profile.book?.c === "varies" ? "nostep" : current.then),
  };
  await db.project.update({ where: { id: projectId }, data: { plan } });
  revalidateAll();
}

// Their messy list: plays they want to get to, beyond this week's.
export async function togglePick(formData: FormData) {
  const projectId = String(formData.get("projectId"));
  await requireParticipant(projectId);
  const key = String(formData.get("pieceKey") ?? "");
  const project = await db.project.findUnique({ where: { id: projectId } });
  const plan = readPlan(project?.plan);
  if (!plan || !findPiece(key)) return;
  const picks = plan.picks.includes(key) ? plan.picks.filter((k) => k !== key) : [...plan.picks, key];
  await db.project.update({ where: { id: projectId }, data: { plan: { ...plan, picks } } });
  revalidateAll();
}

// --- The awareness builder (lib/aware.ts): what customers ask → ideas → out ---

async function awareOf(formData: FormData) {
  const projectId = String(formData.get("projectId"));
  await requireParticipant(projectId);
  const project = await db.project.findUnique({ where: { id: projectId } });
  const plan = readPlan(project?.plan);
  return plan ? { projectId, plan } : null;
}

async function saveAware(projectId: string, plan: NonNullable<ReturnType<typeof readPlan>>, aware: unknown) {
  // read it back through readAware: only our own shapes and lengths get stored
  await db.project.update({ where: { id: projectId }, data: { plan: { ...plan, aware: readAware(aware) } } });
  revalidateAll();
}

// One thing customers ask. Ten at most; the first ones are the ones heard most.
export async function awareAdd(formData: FormData) {
  const got = await awareOf(formData);
  if (!got) return;
  const q = String(formData.get("ask") ?? "").replace(/\s+/g, " ").trim().slice(0, ASK_LEN);
  const { aware } = got.plan;
  if (!q || aware.asks.length >= ASK_MAX || aware.asks.includes(q)) return;
  await saveAware(got.projectId, got.plan, { ...aware, asks: [...aware.asks, q] });
}

export async function awareRemove(formData: FormData) {
  const got = await awareOf(formData);
  if (!got) return;
  const q = String(formData.get("ask") ?? "");
  const { aware } = got.plan;
  await saveAware(got.projectId, got.plan, { ...aware, asks: aware.asks.filter((x) => x !== q) });
}

// "I'd do this one": on or off.
export async function awarePick(formData: FormData) {
  const got = await awareOf(formData);
  if (!got) return;
  const id = String(formData.get("idea") ?? "");
  const { aware } = got.plan;
  const picks = aware.picks.includes(id) ? aware.picks.filter((k) => k !== id) : [...aware.picks, id];
  await saveAware(got.projectId, got.plan, { ...aware, picks });
}

// "It went out": the day, and where (a link or a few words). Again takes it back.
export async function awareOut(formData: FormData) {
  const got = await awareOf(formData);
  if (!got) return;
  const id = String(formData.get("idea") ?? "");
  const { aware } = got.plan;
  const out = { ...aware.out };
  if (formData.get("undo")) delete out[id];
  else out[id] = { on: new Date().toISOString().slice(0, 10), note: String(formData.get("note") ?? "").slice(0, NOTE_LEN) };
  await saveAware(got.projectId, got.plan, { ...aware, out });
}

// "I already have this": it goes on the board as in place, and off the list.
// Only for pieces that aren't being built here.
export async function toggleHave(formData: FormData) {
  const projectId = String(formData.get("projectId"));
  await requireParticipant(projectId);
  const key = String(formData.get("pieceKey") ?? "");
  const loaded = await loadPlan(projectId);
  if (!loaded || !ALL_KEYS.includes(key)) return;
  const { state } = loaded;
  if (state.weeks.some((w) => w.piece.key === key)) return;
  const have = state.plan.have.includes(key) ? state.plan.have.filter((k) => k !== key) : [...state.plan.have, key];
  await db.project.update({ where: { id: projectId }, data: { plan: { ...state.plan, have, picks: state.plan.picks.filter((k) => k !== key) } } });
  revalidateAll();
}

// Pick the next piece to build. The client picks from this stretch's list;
// the coach can assign any piece. One move at a time.
export async function pickMove(formData: FormData) {
  const projectId = String(formData.get("projectId"));
  const { user, parties } = await requireParticipant(projectId);
  const loaded = await loadPlan(projectId);
  if (!loaded) return;
  const { state } = loaded;
  const isAdmin = user.id === parties.adminId;

  const key = String(formData.get("pieceKey") ?? "");
  const piece = findPiece(key);
  if (!piece) return;
  if (state.current) return; // finish this week's move first
  if (state.needsIntake && !isAdmin) return; // tell us where things stand first
  if (state.placed.has(key) || state.status[key] === "skip" || state.weeks.some((w) => w.piece.key === key)) return; // already there, or not for them
  // The client picks from what's on offer. The coach can assign any piece,
  // though the push still waits for what it points at.
  const built = state.weeks.filter((w) => w.task.status === "APPROVED").length;
  if (!isAdmin && state.lessonsLeft > 0) return; // this part's questions come first
  if (!isAdmin && !state.list.some((n) => n.piece.key === key && n.ready)) return;
  if (key === LAUNCH.key && !launchReady(state.placed, isAdmin ? 4 : built)) return;

  const rows = weekRows(piece, state.trade, state.week, state.plan.mode === "COACHED");
  await db.$transaction([
    db.projectSection.create({ data: { projectId, ...rows.section, items: { create: rows.items } } }),
    db.task.create({ data: { projectId, ...rows.task } }),
  ]);

  const other = isAdmin ? parties.clientUserId : parties.adminId;
  if (isAdmin || state.plan.mode === "COACHED") {
    await notify([other], (userId) => ({
      title: isAdmin ? `🎯 Your next move: ${piece.name}` : `🎯 ${parties.clientName} picked: ${piece.name}`,
      body: isAdmin ? rows.task.title : rows.task.dueDate ? `${weekLabel(piece, state.week)}. Due ${fmtDate(rows.task.dueDate)}.` : `${weekLabel(piece, state.week)}.`,
      href: parties.hrefFor(userId),
    }));
  }
  revalidateAll();
}

// Mission Control: swap this week's piece for another, as long as nothing has
// been turned in yet.
export async function swapMove(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const projectId = String(formData.get("projectId"));
  const loaded = await loadPlan(projectId);
  const cur = loaded?.state.current;
  if (!loaded || !cur || cur.task.status !== "OPEN" || cur.task.submissionNote) return;

  await db.$transaction([
    db.task.delete({ where: { id: cur.task.id } }),
    ...(cur.section ? [db.projectSection.delete({ where: { id: cur.section.id } })] : []),
  ]);
  revalidateAll();
}

// The kit (no coach): the client checks their own work against the piece's
// list. Every box ticked and something turned in puts the piece in place.
export async function selfCheck(formData: FormData) {
  const id = String(formData.get("taskId"));
  const existing = await db.task.findUnique({ where: { id }, include: { project: true } });
  if (!existing) return;
  const { user, parties } = await requireParticipant(existing.projectId);
  if (user.id !== parties.clientUserId) return;

  const plan = readPlan(existing.project.plan);
  const piece = findPiece(existing.pieceKey);
  if (!plan || plan.mode !== "SOLO" || !piece || existing.status === "APPROVED") return;

  const note = String(formData.get("submissionNote") ?? "").trim().slice(0, 2000);
  const ticks = new Set(formData.getAll("ok").map(String)).size;
  // in place only once it has left their phone, there's something to show for
  // it, and it holds up against the piece's own list
  const passed = !!note && formData.get("left") === "yes" && ticks >= piece.check.length;
  // With an AI key set, the helper for this part takes a second look at what
  // they turned in. It adds a few lines to the note; it never blocks the week.
  let look = "";
  if (passed) {
    const today = new Date().toISOString().slice(0, 10);
    const helper = findHelper(piece.part);
    if (aiConfigured() && aiUsed(plan, today) < AI_DAILY) {
      const said = await secondLook(
        [`Kind of work: ${tradeOrOther(plan.trade).label}.`, `This week's piece: ${piece.name}. It's in place when: ${piece.done}`, `What a coach would check: ${piece.check.join(" ")}`, `What they turned in: ${note}`].join("\n"),
        helper?.corner
      );
      if (said) {
        look = `\n\n${helper?.name ?? "The team"} (AI) had a second look: ${said}`;
        await db.project.update({ where: { id: existing.projectId }, data: { plan: { ...plan, ai: { on: today, n: aiUsed(plan, today) + 1 } } } }).catch(() => {});
      }
    }
  }
  await db.task.update({
    where: { id },
    data: passed
      ? { status: "APPROVED", submissionNote: note, reviewNote: `In place. ${piece.okay}${look}` }
      : { submissionNote: note || existing.submissionNote },
  });
  // Nobody grades an on-your-own plan, but the owner should see what was made.
  if (passed) {
    await notify([parties.adminId], (userId) => ({
      title: `📥 ${parties.clientName} put “${piece.name}” in place`,
      body: `On their own. Read what they made and leave a line: ${clip(note.replace(/\n+/g, " · "), 90)}`,
      href: parties.hrefFor(userId),
    }));
  }
  revalidateAll();
}

// Mission Control: the owner reads work a member checked themselves and writes
// back. It never changes whether the piece counts; it adds a person's words.
export async function lookNote(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const id = String(formData.get("taskId"));
  const said = String(formData.get("note") ?? "").trim().slice(0, 800);
  const task = await db.task.findUnique({ where: { id } });
  if (!task || !said || !task.submissionNote) return;
  const { parties } = await requireParticipant(task.projectId);
  const before = (task.reviewNote ?? "").split(`\n\n${LOOK_MARK}`)[0];
  await db.task.update({ where: { id }, data: { reviewNote: `${before}\n\n${LOOK_MARK} ${said}`.trim() } });
  const piece = findPiece(task.pieceKey);
  await notify([parties.clientUserId], (userId) => ({
    title: `👀 A note on your work: ${piece?.name ?? task.title}`,
    body: clip(said.replace(/\n+/g, " · "), 110),
    href: parties.hrefFor(userId),
  }));
  revalidateAll();
}

// Mission Control: switch a plan between coached and on-their-own.
export async function setPlanMode(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const projectId = String(formData.get("projectId"));
  const project = await db.project.findUnique({ where: { id: projectId } });
  const plan = readPlan(project?.plan);
  if (!plan) return;
  await db.project.update({ where: { id: projectId }, data: { plan: { ...plan, mode: formData.get("mode") === "SOLO" ? "SOLO" : "COACHED" } } });
  revalidateAll();
}

// Mission Control: mark a piece as not for this business (or put it back).
// It drops out of the count and out of what gets suggested.
export async function toggleSkip(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const projectId = String(formData.get("projectId"));
  const key = String(formData.get("pieceKey") ?? "");
  const loaded = await loadPlan(projectId);
  if (!loaded || !ALL_KEYS.includes(key)) return;
  const { state } = loaded;
  if (state.weeks.some((w) => w.piece.key === key)) return; // already being built here
  const skip = state.plan.skip.includes(key) ? state.plan.skip.filter((k) => k !== key) : [...state.plan.skip, key];
  await db.project.update({ where: { id: projectId }, data: { plan: { ...state.plan, skip } } });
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

function revalidatePortfolio() {
  revalidatePath("/admin/businesses");
  revalidatePath("/");
}

export async function togglePublishBusiness(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const id = String(formData.get("businessId"));
  const isPublished = formData.get("isPublished") === "true";
  await db.business.update({
    data: { isPublished: !isPublished },
    where: { id },
  });
  revalidatePortfolio();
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
  await db.business.update({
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
  });
  revalidatePortfolio();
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

// "Done for today": two lines, what they did and what's next. One note a day
// (a second one the same day replaces the first). A coached client's coach
// hears about it; someone on their own just gets it back tomorrow.
export async function logDay(formData: FormData) {
  const projectId = String(formData.get("projectId"));
  const { user, parties } = await requireParticipant(projectId);
  if (user.id !== parties.clientUserId) return;
  const plan = readPlan(parties.project.plan);
  if (!plan || !plan.intakeAt) return;

  const { saved, first, did, next } = await writeDayNote(projectId, plan, String(formData.get("did") ?? ""), String(formData.get("next") ?? ""));
  if (!saved) return;

  if (plan.mode === "COACHED" && first) {
    await notify([parties.adminId], (userId) => ({
      title: `📓 ${parties.clientName} checked in`,
      body: [did && `Did: ${did}`, next && `Next: ${next}`].filter(Boolean).join(" · ").slice(0, 180),
      href: parties.hrefFor(userId),
    }));
  }
  revalidateAll();
}

// --- The sample client: how the owner sees what a member sees ---

// Mission Control: make (or remake) the sample client and open their plan.
export async function makeSample(formData: FormData) {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  const made = await buildSample(String(formData.get("trade") ?? ""), formData.get("door") === "starting" ? "starting" : "running", String(formData.get("moment") ?? ""));
  revalidateAll();
  redirect(made ? `/portal/${made.clientId}/projects/${made.slug}` : "/admin");
}

// Mission Control: take the sample away again.
export async function removeSample() {
  const user = await currentUser();
  if (user.role !== "ADMIN") redirect("/portal");
  await removeSamples();
  revalidateAll();
  redirect("/admin");
}
