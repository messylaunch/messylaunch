import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { notify } from "@/lib/notify";
import { upsertContact, leadCustomFields, ghlConfigured } from "@/lib/ghl";
import { PROBLEM_LABEL, SITE, answerLabel, findNote, findTrade, getMove } from "@/lib/site";

// Public call request from the home page or /start. Creates a Lead, notifies
// admins, and pushes to GoHighLevel when GHL_API_KEY is configured.
//
// The visitor sends keys (which note, which answer, which trade), never the
// words: everything stored is rebuilt here from lib/site.ts, so nothing a
// stranger types ends up in the admin beyond their name and how to reach them.
//
// No schema change: the new flow reuses the existing Lead columns.
//   businessName → the kind of work      messy → AWARENESS | MEETINGS | MONEY
//   goal → the first move we showed      description → what they tapped + how to reach them
//   stage → "ESTABLISHED"                email → "" unless they gave one
export async function POST(req: NextRequest) {
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  // honeypot — bots fill every field; humans never see this one
  if (data.website) return NextResponse.json({ ok: true });

  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = str(data.name, 80);
  const phone = str(data.phone, 30);
  const email = str(data.email, 160).toLowerCase();
  const prefer = data.prefer === "text" ? "text" : "call";
  const time = SITE.call.times.find((t) => t.key === data.time);
  const source = str(data.source, 40) || "home";

  if (!name) return NextResponse.json({ error: SITE.call.errors.name }, { status: 400 });
  const digits = phone.replace(/\D/g, "").length;
  if (digits < 7 && !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: SITE.call.errors.phone }, { status: 400 });
  }

  const note = findNote(str(data.note, 8));
  const trade = findTrade(str(data.trade, 16));
  const answer = note ? str(data.answer, 16) : "";
  const answered = note && answer ? answerLabel(note.problem, answer) : "";
  const move = note && answered && trade ? getMove(note.problem, answer, trade) : null;

  const reach = `Reach by ${prefer}${time ? `, ${time.label.toLowerCase()}` : ""}`;
  const description = [note && `Tapped “${note.text}”`, answered, reach, `via ${source}`].filter(Boolean).join(" · ");

  let lead;
  try {
    lead = await db.lead.create({
      data: {
        name,
        email,
        phone: digits >= 7 ? phone : null,
        businessName: trade?.label ?? "Not asked",
        description,
        stage: "ESTABLISHED",
        messy: note?.problem ?? null,
        goal: move?.title ?? null,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Our form is briefly down — email michael.quinn0831@gmail.com and we'll set up your call directly." },
      { status: 503 }
    );
  }

  const admins = await db.user.findMany({ where: { role: "ADMIN" } }).catch(() => []);
  if (admins.length) {
    await notify(
      admins.map((a) => a.id),
      {
        title: `📞 Call request: ${lead.name}`,
        body: [note && `${PROBLEM_LABEL[note.problem]} problem`, trade?.label, reach.toLowerCase()].filter(Boolean).join(" · "),
        href: "/admin/leads",
      }
    );
  }

  // Push to GoHighLevel — best-effort, a GHL failure never blocks the lead save
  if (ghlConfigured()) {
    void upsertContact({
      name,
      email: email || undefined,
      phone: digits >= 7 ? phone : undefined,
      companyName: trade?.label,
      tags: [
        "messy-launch-lead",
        `prefers-${prefer}`,
        ...(note ? [`problem-${note.problem.toLowerCase()}`] : []),
        ...(trade ? [`work-${trade.key}`] : []),
      ],
      customFields: leadCustomFields({
        work: trade?.label,
        problem: note?.problem,
        tapped: note?.text,
        answer: answered,
        firstMove: move?.title,
        reach,
      }),
    });
  }

  return NextResponse.json({ ok: true });
}
