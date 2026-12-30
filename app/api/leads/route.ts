import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { alertOwner } from "@/lib/alert";
import { buildActionPlan, readDig, DIG_COPY } from "@/lib/action-plan";
import { appBaseUrl } from "@/lib/auth";
import { sendPlanEmail } from "@/lib/mail";
import { ALL_KEYS, PART_NAME, findPiece, tradeOrOther } from "@/lib/board";
import { DEMO, findDrive, readSaved } from "@/lib/course";
import { db } from "@/lib/db";
import { upsertContact, leadCustomFields, ghlConfigured } from "@/lib/ghl";
import { PROBLEM_LABEL, SITE, answerLabel, cleanTag, findFirstNote, findNote, findTrade, getMove, validAnswer } from "@/lib/site";

// Every public form lands here: a call request from the home page or /start,
// "text me when the plan opens" from /kit or /first, and "I paid, send my
// login" from /kit/thanks. Creates a Lead, alerts the owner, and pushes to
// GoHighLevel when GHL_API_KEY is configured.
//
// The visitor sends keys (which note, which answer, which trade, which pieces),
// never the words: what they tapped is rebuilt here from lib/site.ts and
// lib/board.ts. The only free text stored is their name, how to reach them,
// (when they skipped the notes) one short line in their own words, and any
// line of their page they typed instead of tapping (cleaned and capped by
// lib/course.ts).
//
//   businessName → the kind of work      messy → AWARENESS | MEETINGS | MONEY | WORK
//   goal → the first move we showed      description → what they tapped + how to reach them
//   stage → ESTABLISHED | STARTING       kind → CALL | LIST | PAID   (NOW comes from /api/call)
//   trade, have, tag → the keys, kept as keys so a plan can be pre-filled from them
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
  const prefer = data.prefer === "call" ? "call" : "text";
  const time = SITE.call.times.find((t) => t.key === data.time);
  const source = str(data.source, 24).replace(/[^a-z-]/gi, "") || "home";
  const starting = data.door === "first";
  const paid = data.paid === true;
  // "kit": text me when the plan opens · "save": keep my page, I'm not buying yet
  const saving = data.want === "save";
  // "plan": send me my small action plan (lib/action-plan.ts). Needs an email.
  const dig = data.want === "plan" ? readDig(data.dig) : null;
  const actionPlan = dig && buildActionPlan(dig);
  const kind = paid ? "PAID" : actionPlan ? "PLAN" : data.want === "kit" || saving ? "LIST" : "CALL";
  const tag = cleanTag(data.tag);

  if (!name) return NextResponse.json({ error: SITE.call.errors.name }, { status: 400 });
  const digits = phone.replace(/\D/g, "").length;
  const emailOk = /^\S+@\S+\.\S+$/.test(email);
  if (digits < 7 && !emailOk) return NextResponse.json({ error: SITE.call.errors.phone }, { status: 400 });

  if (data.want === "plan" && !actionPlan) return NextResponse.json({ error: DIG_COPY.errors.down }, { status: 400 });
  if (actionPlan && !emailOk) return NextResponse.json({ error: DIG_COPY.errors.email }, { status: 400 });

  const trade = findTrade(str(data.trade, 16));
  // someone who paid needs a login: that takes an email and a kind of work
  if (paid && !emailOk) return NextResponse.json({ error: SITE.kit.thanks.errors.email }, { status: 400 });
  if (paid && !trade) return NextResponse.json({ error: SITE.kit.thanks.errors.trade }, { status: 400 });

  // what they tapped: a note from the main pile, or one from /first
  const note = starting ? undefined : findNote(str(data.note, 8));
  const first = starting ? findFirstNote(str(data.first, 8)) : undefined;
  const given = str(data.answer, 16);
  const answer = note && validAnswer(note, given) ? given : "";
  const answered = note && answer ? answerLabel(note, answer) : "";
  const firstPiece = first && first.piece !== "check" ? findPiece(first.piece) : undefined;
  const moveTitle =
    note && answer && trade
      ? getMove(note, answer, trade).title
      : first?.piece === "check"
        ? SITE.first.checkMove.title
        : firstPiece && trade
          ? firstPiece.move(trade).title
          : null;
  const said = note || first ? "" : str(data.said, 200);
  const have = Array.isArray(data.have) ? [...new Set(data.have.filter((k): k is string => typeof k === "string" && ALL_KEYS.includes(k)))] : [];
  // level one: why they're doing it, and the first lines of their page
  const saved = readSaved(data.page, starting ? "starting" : "running", tradeOrOther(trade?.key), DEMO);
  const lines = Object.keys(saved.profile).length;
  const drive = findDrive(saved.drive);

  const planKey = actionPlan ? randomBytes(12).toString("hex") : "";
  const reach = paid
    ? "Paid for the plan. Needs a login"
    : actionPlan
      ? "Asked for their small action plan. Send the question back"
    : saving
      ? "Saved their page. Text them their line and the next step"
      : kind === "LIST"
        ? "Text when the plan opens"
        : `Reach by ${prefer}${time ? `, ${time.label.toLowerCase()}` : ""}`;
  const description = [
    (note ?? first) && `Tapped “${(note ?? first)!.text}”`,
    answered,
    said && `In their words: “${said}”`,
    have.length > 0 && `Says ${have.length} of ${ALL_KEYS.length} pieces are in place`,
    drive && `Wants: ${drive.short}`,
    lines > 0 && `Filled ${lines} of ${DEMO.length} lines of their page`,
    kind === "LIST" && data.want === "talk" ? "Would rather talk first" : "",
    reach,
    `via ${source}`,
  ]
    .filter(Boolean)
    .join(" · ");

  const problem = note?.problem ?? firstPiece?.part ?? null;

  let lead;
  try {
    lead = await db.lead.create({
      data: {
        name,
        email: emailOk ? email : "",
        phone: digits >= 7 ? phone : null,
        businessName: trade?.label ?? "Not asked",
        description,
        stage: starting ? "STARTING" : "ESTABLISHED",
        messy: problem,
        goal: actionPlan ? actionPlan.steps[0].title : moveTitle,
        kind,
        trade: trade?.key ?? null,
        have: have.length ? have.join(",") : null,
        tag: tag || null,
        ...(actionPlan && dig ? { answers: { ...saved, dig, planKey } } : lines > 0 || saved.drive ? { answers: saved } : {}),
      },
    });
  } catch (e) {
    console.error("lead save failed", e);
    return NextResponse.json({ error: SITE.call.errors.down }, { status: 503 });
  }

  await alertOwner({
    title: actionPlan ? `🧭 ${lead.name} asked for their action plan` : paid ? `💸 ${lead.name} says they paid for the plan` : kind === "LIST" ? `📝 On the list: ${lead.name}` : `📞 Call request: ${lead.name}`,
    body: [
      paid ? "Check your payment account, then make them a client" : "",
      problem && `${PROBLEM_LABEL[problem] ?? PART_NAME[problem as keyof typeof PART_NAME] ?? problem} problem`,
      trade?.label,
      paid || saving ? "" : reach.toLowerCase(),
      saving ? "saved their page" : "",
      tag && `from ${tag}`,
    ]
      .filter(Boolean)
      .join(" · "),
    href: "/admin/leads",
  });

  // Push to GoHighLevel — best-effort, a GHL failure never blocks the lead save
  if (ghlConfigured()) {
    void upsertContact({
      name,
      email: emailOk ? email : undefined,
      phone: digits >= 7 ? phone : undefined,
      companyName: trade?.label,
      tags: [
        "messy-launch-lead",
        `kind-${kind.toLowerCase()}`,
        `prefers-${prefer}`,
        ...(starting ? ["not-paid-yet"] : []),
        ...(problem ? [`problem-${problem.toLowerCase()}`] : []),
        ...(trade ? [`work-${trade.key}`] : []),
        ...(tag ? [`from-${tag}`] : []),
      ],
      customFields: leadCustomFields({
        work: trade?.label,
        problem: problem ?? undefined,
        tapped: (note ?? first)?.text ?? (said || undefined),
        answer: answered,
        firstMove: moveTitle ?? undefined,
        reach,
      }),
    });
  }

  if (actionPlan) {
    const path = `/plan/${lead.id}.${planKey}`;
    // best-effort: the plan opens on screen either way
    void sendPlanEmail(email, {
      first: name.split(" ")[0],
      stuck: actionPlan.stuck.title,
      move: actionPlan.steps[0].title,
      say: actionPlan.steps[0].say,
      question: actionPlan.question,
      link: `${appBaseUrl()}${path}`,
    }).catch(() => false);
    return NextResponse.json({ ok: true, plan: path });
  }

  return NextResponse.json({ ok: true });
}
