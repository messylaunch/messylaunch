import { timingSafeEqual } from "node:crypto";
import { db } from "./db";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// The lead behind a plan link (`<leadId>.<planKey>`), or null. The key is made
// at sign-up and kept inside Lead.answers; a wrong or missing one finds nothing.
export async function findPlanLead(key: string) {
  const [id, secret] = String(key ?? "").split(".");
  if (!id || !secret || secret.length < 16 || secret.length > 64) return null;
  const lead = await db.lead.findUnique({ where: { id } }).catch(() => null);
  const answers = (lead?.answers && typeof lead.answers === "object" && !Array.isArray(lead.answers) ? lead.answers : {}) as Record<string, unknown>;
  if (!lead || typeof answers.planKey !== "string" || !same(answers.planKey, secret)) return null;
  return { lead, answers };
}
