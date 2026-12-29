import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { alertOwner } from "@/lib/alert";
import { getSessionUser } from "@/lib/auth";
import { ALL_PER_HOUR, PER_PHONE_PER_HOUR, RING_SECONDS, askerView, digitsOf, keyHash } from "@/lib/call";
import { db } from "@/lib/db";
import { callsOpen, getSettings } from "@/lib/settings";
import { SITE, cleanTag, findTrade } from "@/lib/site";

// Is anyone taking calls right now? Public, and says nothing more than that.
export async function GET() {
  const s = await getSettings();
  return NextResponse.json(
    { open: callsOpen(s), name: s.callerName, booking: s.bookingUrl },
    { headers: { "Cache-Control": "no-store" } },
  );
}

// "Ring me." Leaves a name and a number. If calls are on and the line is free
// it rings (the owner is alerted and has RING_SECONDS to pick up); otherwise
// it is taken as a message straight away. Either way the asker gets back an
// id and a key that only they hold, to follow what happens.
export async function POST(req: NextRequest) {
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (data.website) return NextResponse.json({ ok: true }); // honeypot

  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  // a signed-in client is who their session says they are, whatever the form says
  const user = await getSessionUser();
  const client = user?.role === "CLIENT" ? user.client : null;
  const name = client ? user!.name : str(data.name, 60);
  const phone = str(data.phone, 30) || (client?.phone ?? "");
  const digits = digitsOf(phone);
  if (!name) return NextResponse.json({ error: SITE.talk.errors.name }, { status: 400 });
  if (digits.length < 7 || digits.length > 15) return NextResponse.json({ error: SITE.talk.errors.phone }, { status: 400 });

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const [recent, settings] = await Promise.all([
    db.callRequest.findMany({ where: { createdAt: { gt: hourAgo } }, select: { phone: true, status: true, createdAt: true, joinedAt: true } }),
    getSettings(),
  ]);
  // the same number over and over is a prank or a stuck button (the owner testing is exempt)
  if (user?.role !== "ADMIN" && recent.filter((r) => digitsOf(r.phone) === digits).length >= PER_PHONE_PER_HOUR) {
    return NextResponse.json({ error: SITE.talk.errors.slow }, { status: 429 });
  }
  const flooded = recent.length >= ALL_PER_HOUR;
  const now = Date.now();
  const busy = recent.some(
    (r) =>
      (r.status === "RINGING" && now - r.createdAt.getTime() < RING_SECONDS * 1000) ||
      (r.status === "JOINED" && r.joinedAt && now - r.joinedAt.getTime() < 15 * 60 * 1000),
  );
  const open = callsOpen(settings) && !flooded;
  const rings = open && !busy;

  const trade = findTrade(str(data.trade, 16));
  const tag = cleanTag(data.tag);
  const raw = randomBytes(24).toString("base64url");

  try {
    // people who aren't clients yet also show up under Call requests
    const lead = client
      ? null
      : await db.lead.create({
          data: {
            name,
            email: "",
            phone,
            businessName: trade?.label ?? "Not asked",
            description: "Asked to talk right now · via talk-now",
            stage: data.door === "first" ? "STARTING" : "ESTABLISHED",
            kind: "NOW",
            trade: trade?.key ?? null,
            tag: tag || null,
          },
        });
    const request = await db.callRequest.create({
      data: {
        keyHash: keyHash(raw),
        name,
        phone,
        source: client ? "portal" : "site",
        clientId: client?.id ?? null,
        context: trade?.label ?? null,
        status: rings ? "RINGING" : "MISSED",
        endedAt: rings ? null : new Date(),
        leadId: lead?.id ?? null,
      },
    });

    if (!flooded) {
      await alertOwner({
        title: rings ? `📲 ${name} wants to talk right now` : `📝 ${name} left a number to be called back`,
        body: rings
          ? `Open Mission Control and tap Call. They're waiting about ${RING_SECONDS} seconds.`
          : busy
            ? "It came in while you were on another call."
            : "It came in while instant calls were off.",
        href: "/admin",
      });
    }

    return NextResponse.json({
      ...askerView(request),
      key: raw,
      reason: rings ? null : busy && open ? "busy" : "closed",
      name: settings.callerName,
      video: settings.videoUrl,
      booking: settings.bookingUrl,
    });
  } catch (e) {
    console.error("call request failed", e);
    return NextResponse.json({ error: SITE.talk.errors.failed }, { status: 503 });
  }
}
