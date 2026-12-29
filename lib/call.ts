// "Talk to a person now": the server side of the instant call.
//
// No phone company or video service is involved. A visitor leaves a number;
// the owner (if calls are switched on) gets an alert, taps "Call", and rings
// them from their own phone. This file keeps the state of that hand-off and
// what the two sides are allowed to see of it.

import { alertOwner } from "./alert";
import { hashToken } from "./auth";
import { db } from "./db";

export const RING_SECONDS = 45; // how long it "rings" before it becomes a message
export const PER_PHONE_PER_HOUR = 2;
export const ALL_PER_HOUR = 10;

export type CallStatus = "RINGING" | "JOINED" | "TALKED" | "MISSED" | "LEFT" | "DONE";
export type Follow = "TEXT" | "TIME" | "NONE";
export const WHEN = ["morning", "afternoon", "evening"] as const;

export const digitsOf = (phone: string) => phone.replace(/\D/g, "");
export const keyHash = (raw: string) => hashToken(raw);

type Row = {
  id: string;
  name: string;
  status: string;
  answer: string | null;
  seenAt: Date | null;
  createdAt: Date;
  follow: string | null;
  followWhen: string | null;
  leadId: string | null;
  clientId: string | null;
};

/** What the person who asked may see of their own request. */
export function askerView(r: Row) {
  return {
    id: r.id,
    // "DONE" is the owner's own bookkeeping; to the asker it was simply missed
    status: (r.status === "DONE" ? "MISSED" : r.status) as CallStatus,
    seen: !!r.seenAt,
    left: Math.max(0, RING_SECONDS - Math.round((Date.now() - r.createdAt.getTime()) / 1000)),
    follow: r.follow,
  };
}

/** Ringing past its time becomes a missed call, once, and the owner is told. */
export async function expireIfStale<T extends Row>(r: T): Promise<T> {
  if (r.status !== "RINGING" || Date.now() - r.createdAt.getTime() < RING_SECONDS * 1000) return r;
  const { count } = await db.callRequest.updateMany({ where: { id: r.id, status: "RINGING" }, data: { status: "MISSED", endedAt: new Date() } });
  const next = { ...r, status: "MISSED" };
  if (count === 1) {
    await syncLead(next);
    await alertOwner({
      title: `📵 Missed: ${r.name} wanted to talk`,
      body: r.answer ? `They left a message: “${r.answer.slice(0, 140)}”` : "No message yet. Their number is in Mission Control.",
      href: "/admin",
    });
  }
  return next;
}

/** Anything still ringing past its time (the asker closed the tab) is a missed call. */
export async function sweepStale() {
  const stale = await db.callRequest.findMany({
    where: { status: "RINGING", createdAt: { lt: new Date(Date.now() - RING_SECONDS * 1000) } },
    take: 20,
  });
  for (const r of stale) {
    const { count } = await db.callRequest.updateMany({ where: { id: r.id, status: "RINGING" }, data: { status: "MISSED", endedAt: new Date() } });
    if (count === 1) await syncLead({ ...r, status: "MISSED" });
  }
}

const OUTCOME: Record<string, string> = {
  RINGING: "Ringing now",
  JOINED: "You picked up",
  TALKED: "You talked",
  MISSED: "Missed",
  LEFT: "They hung up before you got there",
  DONE: "Handled",
};

export function followLabel(follow: string | null, when: string | null) {
  if (follow === "TEXT") return "Wants a text back";
  if (follow === "TIME") return `Wants a call back${when ? ` in the ${when}` : ""}`;
  if (follow === "NONE") return "Doesn't want a follow-up";
  return "";
}

/** Keep the request's Lead row telling the whole story (public requests only). */
export async function syncLead(r: Row) {
  if (!r.leadId) return;
  const description = [
    "Asked to talk right now",
    r.answer && `In their words: “${r.answer}”`,
    OUTCOME[r.status] ?? r.status,
    followLabel(r.follow, r.followWhen),
    "via talk-now",
  ]
    .filter(Boolean)
    .join(" · ");
  await db.lead
    .update({
      where: { id: r.leadId },
      data: { description, ...(r.status === "TALKED" ? { status: "CONTACTED" } : {}) },
    })
    .catch(() => {});
}
