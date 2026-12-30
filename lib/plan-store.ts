// Making a plan's project in the database. Kept out of lib/actions.ts so that
// plain server code (the sample client, later a payment) can make one too:
// everything exported from a "use server" file becomes callable from a browser.

import { db } from "./db";
import { ALL_KEYS, tradeOrOther } from "./board";
import { readSaved } from "./course";
import { LOG_KEEP, mapRows, newPlan, type PlanData, type PlanMode } from "./plan";
import { OFFER } from "./site";

// One plan per business. Returns the plan's project (the existing one if there is one).
export async function createPlanProject(businessId: string, mode: PlanMode, seed: { have?: string[]; starting?: boolean; answers?: unknown } = {}) {
  const business = await db.business.findUnique({ where: { id: businessId }, include: { projects: true } });
  if (!business) return null;
  const existing = business.projects.find((p) => p.plan !== null);
  if (existing) return existing;

  let slug = `${business.slug}-plan`;
  for (let i = 2; await db.project.findUnique({ where: { slug }, select: { id: true } }); i++) slug = `${business.slug}-plan-${i}`;

  const map = mapRows(mode);
  return db.project.create({
    data: {
      businessId,
      slug,
      title: "Your plan",
      description: "One piece at a time: pick it, do the small steps, turn it in, get it looked at. Then the next one.",
      status: "ACTIVE",
      dueDate: mode === "COACHED" ? new Date(Date.now() + OFFER.weeks * 7 * 24 * 60 * 60 * 1000) : null,
      plan: {
        ...newPlan(mode, business.trade),
        // only our own piece keys, whatever was passed in
        have: (seed.have ?? []).filter((k) => ALL_KEYS.includes(k)),
        ...(seed.starting ? { door: "starting" as const } : {}),
        // level one from the site: their why and the first lines of their page
        ...readSaved(seed.answers, seed.starting ? "starting" : "running", tradeOrOther(business.trade)),
      },
      sections: { create: { ...map.section, items: { create: map.items } } },
    },
  });
}

// "Done for today": what they did and the next small thing. One note a day
// (a second one the same day replaces the first). Says whether anything was
// saved and whether it was the day's first note.
export async function writeDayNote(projectId: string, plan: PlanData, didRaw: string, nextRaw: string) {
  const line = (v: string) => v.replace(/\s+/g, " ").trim().slice(0, 200);
  const did = line(didRaw);
  const next = line(nextRaw);
  if (!did && !next) return { saved: false, first: false, did, next };
  const on = new Date().toISOString().slice(0, 10);
  const first = !plan.log.some((n) => n.on === on);
  const log = [...plan.log.filter((n) => n.on !== on), { on, did, next }].slice(-LOG_KEEP);
  await db.project.update({ where: { id: projectId }, data: { plan: { ...plan, log } } });
  return { saved: true, first, did, next };
}
