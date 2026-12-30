"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { WHEN_DAYS, cleanReply, dayLong, readFollow } from "./action-plan";
import { alertOwner } from "./alert";
import { db } from "./db";
import { findPlanLead } from "./plan-link";

// What a visitor can do on their own plan page. Nobody is signed in here: the
// plan's key is the only thing that opens it, so every action checks it first
// and can only ever touch that one lead's two small fields.

// The day they'll do move one. A key from a fixed list, never words.
export async function planWhen(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  const day = String(formData.get("day") ?? "");
  if (!WHEN_DAYS.some((d) => d.key === day)) return;
  const found = await findPlanLead(key);
  if (!found) return;
  const before = readFollow(found.answers).when;
  await db.lead.update({ where: { id: found.lead.id }, data: { answers: { ...found.answers, when: { day, at: new Date().toISOString() } } as Prisma.InputJsonObject } });
  if (!before) {
    await alertOwner({ title: `📅 ${found.lead.name} picked ${dayLong(day)} for move one`, body: "Text them that day and ask how it went.", href: "/admin/leads", email: false });
  }
  revalidatePath(`/plan/${key}`);
}

// Their answer to the one question on the plan: one short line or two.
export async function planReply(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  const t = cleanReply(formData.get("reply"));
  if (!t) return;
  const found = await findPlanLead(key);
  if (!found) return;
  const before = readFollow(found.answers).reply;
  await db.lead.update({ where: { id: found.lead.id }, data: { answers: { ...found.answers, reply: { t, at: new Date().toISOString() } } as Prisma.InputJsonObject } });
  if (!before) {
    await alertOwner({ title: `💬 ${found.lead.name} answered the question on their plan`, body: t.slice(0, 140), href: "/admin/leads" });
  }
  revalidatePath(`/plan/${key}`);
}
