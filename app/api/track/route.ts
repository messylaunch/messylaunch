import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { dayStamp } from "@/lib/meta";
import { cleanTag } from "@/lib/site";

const STEPS = ["land", "tap", "move", "dig", "plan", "page", "offer", "board", "form", "sent", "call"];
const DOORS = ["main", "first", "kit"];

// Counts how many people reach each step on the public pages, per day and per
// link tag. A number goes up by one. Nothing about the visitor is stored.
export async function POST(req: NextRequest) {
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return new Response(null, { status: 204 });
  }
  const step = STEPS.find((s) => s === data.step);
  const door = DOORS.find((d) => d === data.door);
  if (!step || !door) return new Response(null, { status: 204 });
  const tag = cleanTag(data.tag) || "direct";
  const day = dayStamp();
  try {
    await db.funnelCount.upsert({
      where: { day_tag_door_step: { day, tag, door, step } },
      create: { day, tag, door, step, count: 1 },
      update: { count: { increment: 1 } },
    });
  } catch {
    // counting is never worth an error on a public page
  }
  return new Response(null, { status: 204 });
}
