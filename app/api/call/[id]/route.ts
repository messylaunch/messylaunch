import { NextRequest, NextResponse } from "next/server";
import { WHEN, askerView, expireIfStale, keyHash, syncLead } from "@/lib/call";
import { db } from "@/lib/db";

// The asker's side of one call request. Everything here needs the key that
// was handed back when the request was made: knowing the id is not enough.
async function load(id: string, key: string | null) {
  if (!key || key.length < 20) return null;
  const r = await db.callRequest.findUnique({ where: { id } });
  return r && r.keyHash === keyHash(key) ? r : null;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = await load(id, req.headers.get("x-call-key"));
  if (!found) return NextResponse.json({ error: "not found" }, { status: 404 });
  const r = await expireIfStale(found);
  return NextResponse.json(askerView(r), { headers: { "Cache-Control": "no-store" } });
}

// What the asker can do: type their answer, hang up, or say how to get back to them.
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const found = await load(id, req.headers.get("x-call-key"));
  if (!found) return NextResponse.json({ error: "not found" }, { status: 404 });
  let r = await expireIfStale(found);

  const patch: { answer?: string; typedAt?: Date; status?: string; endedAt?: Date; follow?: string; followWhen?: string | null } = {};
  if (typeof data.answer === "string") {
    patch.answer = data.answer.trim().slice(0, 500);
    patch.typedAt = new Date();
  }
  // hanging up only means something while it's still ringing
  if (data.hang === true && r.status === "RINGING") {
    patch.status = "LEFT";
    patch.endedAt = new Date();
  }
  if (data.follow === "TEXT" || data.follow === "TIME" || data.follow === "NONE") {
    patch.follow = data.follow;
    patch.followWhen = data.follow === "TIME" && WHEN.includes(data.when as (typeof WHEN)[number]) ? (data.when as string) : null;
  }
  if (Object.keys(patch).length) {
    r = await db.callRequest.update({ where: { id: r.id }, data: patch });
    await syncLead(r);
  }
  return NextResponse.json(askerView(r));
}
