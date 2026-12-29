import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { RING_SECONDS, followLabel, sweepStale, syncLead } from "@/lib/call";
import { db } from "@/lib/db";
import { callsOpen, getSettings, setSettings } from "@/lib/settings";

// The owner's side of the instant call: who is ringing right now, who was
// missed, and the switch that turns calls on. Admins only.
async function admin() {
  const user = await getSessionUser();
  return user?.role === "ADMIN" ? user : null;
}

async function state() {
  await sweepStale();
  const settings = await getSettings();
  const twoDays = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const rows = await db.callRequest.findMany({
    where: {
      OR: [
        { status: "RINGING" },
        { status: "JOINED", joinedAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } },
        // missed in the last two days, unless they said not to follow up
        { status: { in: ["MISSED", "LEFT"] }, createdAt: { gt: twoDays }, OR: [{ follow: null }, { follow: { not: "NONE" } }] },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 12,
  });
  // the asker's page shows "seen" the moment this list has shown them to the owner
  const unseen = rows.filter((r) => r.status === "RINGING" && !r.seenAt).map((r) => r.id);
  if (unseen.length) await db.callRequest.updateMany({ where: { id: { in: unseen } }, data: { seenAt: new Date() } });

  return {
    open: callsOpen(settings),
    until: settings.callsOpenUntil?.toISOString() ?? null,
    video: settings.videoUrl,
    ring: RING_SECONDS,
    requests: rows.map((r) => ({
      id: r.id,
      name: r.name,
      phone: r.phone,
      status: r.status,
      source: r.source,
      clientId: r.clientId,
      context: r.context,
      answer: r.answer ?? "",
      typing: !!r.typedAt && Date.now() - r.typedAt.getTime() < 4000,
      follow: followLabel(r.follow, r.followWhen),
      age: Math.round((Date.now() - r.createdAt.getTime()) / 1000),
      at: r.createdAt.toISOString(),
    })),
  };
}

export async function GET() {
  if (!(await admin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await state(), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  if (!(await admin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  // the switch: on for a while, or off
  if (data.action === "open") {
    const minutes = [0, 30, 60, 120, 240].includes(Number(data.minutes)) ? Number(data.minutes) : 0;
    await setSettings({ callsOpenUntil: minutes ? new Date(Date.now() + minutes * 60_000).toISOString() : "" });
    return NextResponse.json(await freshState());
  }

  const id = typeof data.id === "string" ? data.id : "";
  const r = await db.callRequest.findUnique({ where: { id } });
  if (!r) return NextResponse.json({ error: "not found" }, { status: 404 });

  // each button only works from the states it makes sense in
  const now = new Date();
  const moves: Record<string, { from: string[]; data: { status: string; joinedAt?: Date; endedAt?: Date } }> = {
    join: { from: ["RINGING", "MISSED", "LEFT"], data: { status: "JOINED", joinedAt: now } },
    cant: { from: ["RINGING"], data: { status: "MISSED", endedAt: now } },
    talked: { from: ["JOINED"], data: { status: "TALKED", endedAt: now } },
    noanswer: { from: ["JOINED"], data: { status: "MISSED", endedAt: now } },
    done: { from: ["MISSED", "LEFT"], data: { status: "DONE" } },
  };
  const move = moves[String(data.action)];
  if (!move) return NextResponse.json({ error: "unknown action" }, { status: 400 });
  if (move.from.includes(r.status)) {
    const next = await db.callRequest.update({ where: { id: r.id }, data: move.data });
    await syncLead(next);
  }
  return NextResponse.json(await freshState());
}

// getSettings is cached per request; after flipping the switch, read it again by hand
async function freshState() {
  const s = await state();
  const until = await db.siteSetting.findUnique({ where: { key: "callsOpenUntil" } }).catch(() => null);
  const date = until ? new Date(until.value) : null;
  const open = !!date && !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
  return { ...s, open, until: open ? date!.toISOString() : null };
}
