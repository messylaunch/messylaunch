// The sample client: how the owner sees what a member sees.
//
// One made-up client with a real plan, built by the same code that runs a real
// one, at a moment the owner picks (day one, picking a play, week three, the
// last push). The owner opens it and taps through it exactly as a member would;
// lib/actions.ts treats the owner's taps on a sample as the client's own.
//
// It is labelled a sample everywhere it shows, nobody can sign in as it (the
// address can't receive mail), and making a new one replaces the old.

import { randomBytes } from "node:crypto";
import { db } from "./db";
import { findPiece, tradeOrOther, type Door } from "./board";
import { DRIVES, draftLine, lessonsOf, readAnswer, type Answer, type Lesson, type Profile } from "./course";
import { planState, readPlan, weekRows, type PlanData } from "./plan";
import { createPlanProject } from "./plan-store";

const DOMAIN = "@sample.invalid"; // a reserved ending: mail to it goes nowhere
export const SAMPLE_NAME = "Sample client";

export const isSample = (email: string | null | undefined) => !!email && email.endsWith(DOMAIN);

// How far along the sample is: weeks already in place, and whether a move is under way.
export const MOMENTS = [
  { key: "start", label: "Day one", line: "the start card", built: 0, begun: false, picking: false, move: false },
  { key: "pick", label: "Step one", line: "picking a play", built: 0, begun: true, picking: true, move: false },
  { key: "week3", label: "Step three", line: "the next questions", built: 2, begun: true, picking: false, move: false },
  { key: "push", label: "The launch", line: "a move under way", built: 4, begun: true, picking: true, move: true },
] as const;

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export async function findSample() {
  const user = await db.user.findFirst({
    where: { role: "CLIENT", email: { endsWith: DOMAIN } },
    include: { client: { include: { businesses: { include: { projects: { where: { NOT: { plan: { equals: null as never } } }, select: { slug: true } } } } } } },
  });
  const slug = user?.client?.businesses[0]?.projects[0]?.slug;
  return user?.client && slug ? { clientId: user.client.id, slug, work: user.client.businesses[0].name } : null;
}

// Only ever the sample: client accounts on the reserved ending.
export async function removeSamples() {
  await db.user.deleteMany({ where: { role: "CLIENT", email: { endsWith: DOMAIN } } });
}

// A believable answer to one question, in the app's own words.
function answerFor(l: Lesson, profile: Profile, door: Door, trade: ReturnType<typeof tradeOrOther>): Answer | null {
  const raw =
    l.kind === "money"
      ? { t: l.key === "cost" ? "40" : "90" }
      : l.kind === "scale"
        ? { c: "7" }
        : l.kind === "choice"
          ? { c: l.choices?.(door, trade)[0]?.key }
          : { t: l.key === "line" ? draftLine(profile, door, trade) : l.key === "question" ? "How much is it?" : "The thing I'm best at" };
  return readAnswer(l, raw, door, trade);
}

export async function buildSample(tradeKey: string, door: Door, momentKey: string) {
  const trade = tradeOrOther(tradeKey);
  const moment = MOMENTS.find((m) => m.key === momentKey) ?? MOMENTS[0];
  await removeSamples();

  const client = await db.client.create({
    data: {
      notes: "A sample, made from Mission Control. Not a real client.",
      user: { create: { name: SAMPLE_NAME, email: `sample-${randomBytes(6).toString("hex")}${DOMAIN}`, role: "CLIENT" } },
      businesses: { create: { name: `Sample: ${trade.label}`, slug: `sample-${randomBytes(4).toString("hex")}`, trade: trade.key } },
    },
    include: { businesses: true },
  });
  const project = await createPlanProject(client.businesses[0].id, "SOLO", { starting: door === "starting" });
  if (!project) return null;

  const save = (plan: PlanData) => db.project.update({ where: { id: project.id }, data: { plan } });
  const load = async () => {
    const p = await db.project.findUnique({ where: { id: project.id }, include: { sections: { include: { items: true } }, tasks: true } });
    return p ? planState(p.plan, p.sections, p.tasks) : null;
  };

  let plan = readPlan(project.plan);
  if (!plan) return null;
  if (moment.begun) {
    plan = { ...plan, door, drive: DRIVES[1].key, day: DAYS[new Date().getUTCDay()], nudge: "none", intakeAt: new Date().toISOString() };
    await save(plan);
  }

  // Walk the plan forward with the engine's own choices: answer the part's
  // questions, take the play marked "Start here", put it in place, repeat.
  const answerPart = async () => {
    const state = await load();
    if (!state || !state.lessonsLeft || !state.stage || state.stage === "LAUNCH") return;
    const profile = { ...state.plan.profile };
    for (const l of lessonsOf(state.stage)) {
      const a = answerFor(l, profile, door, trade);
      if (a) profile[l.key] = a;
    }
    plan = { ...state.plan, profile };
    await save(plan);
  };
  const takePlay = async (inPlace: boolean) => {
    const state = await load();
    const pick = state?.list.find((r) => r.start) ?? state?.list.find((r) => r.ready);
    const piece = findPiece(pick?.piece.key);
    if (!state || !piece) return;
    const rows = weekRows(piece, trade, state.week, false);
    const when = new Date();
    await db.projectSection.create({
      data: { projectId: project.id, ...rows.section, items: { create: rows.items.map((it, i) => ({ ...it, completedAt: inPlace || i < 2 ? when : null })) } },
    });
    await db.task.create({
      data: {
        projectId: project.id,
        ...rows.task,
        ...(inPlace ? { status: "APPROVED", submissionNote: `(Sample) ${piece.proof}`, reviewNote: `In place. ${piece.okay}` } : {}),
      },
    });
  };

  for (let i = 0; i < moment.built; i++) {
    await answerPart();
    await takePlay(true);
  }
  if (moment.picking) await answerPart();
  if (moment.move) await takePlay(false);

  return { clientId: client.id, slug: project.slug };
}
