// The weekly nudge: on someone's Messy Launch day, one note saying what's
// waiting for them. Runs once a day (vercel.json). It goes out in the app and,
// where the phone allows it, as a notification; nothing here sends email or
// texts. A plan is nudged at most once a day (PlanData.nudgedOn), so calling
// this twice, or by hand, can't spam anyone.

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { notify, projectParties } from "@/lib/notify";
import { PART_NAME } from "@/lib/board";
import { findDrive } from "@/lib/course";
import { planState } from "@/lib/plan";

export const dynamic = "force-dynamic";

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export async function GET(req: Request) {
  // when a cron secret is set, only the scheduler may call this
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const day = DAYS[now.getUTCDay()];

  const projects = await db.project.findMany({
    where: { status: "ACTIVE" }, // planState() passes over the ones that aren't plans
    include: { sections: { include: { items: true } }, tasks: true },
  });

  let sent = 0;
  for (const p of projects) {
    const state = planState(p.plan, p.sections, p.tasks);
    if (!state || state.needsIntake) continue;
    const plan = state.plan;
    if (plan.nudge !== "push" || plan.day !== day || plan.nudgedOn === today) continue;

    const cur = state.current;
    // turned in and waiting on the coach: nothing for them to do today
    if (cur?.task.status === "SUBMITTED") continue;

    const step = cur?.section?.items.find((i) => i.type === "ASSIGNMENT" && !i.completedAt)?.title;
    const part = state.stage && state.stage !== "LAUNCH" ? PART_NAME[state.stage] : null;
    const why = findDrive(plan.drive);
    const said = plan.log[plan.log.length - 1]?.next; // what they told us was next, last time they checked in
    const note = cur
      ? { title: `📌 Your day: ${cur.piece.name}`, body: step ? `Next small step: ${step}` : "Turn in what you have. Rough beats perfect." }
      : state.lessonsLeft && part
        ? { title: `📌 Your day: ${part}`, body: "Four quick questions, then you pick this week's play." }
        : state.list.length
          ? { title: "📌 Your day: pick this week's play", body: `Start here: ${state.list.find((r) => r.start)?.piece.name ?? state.list[0].piece.name}.` }
          : null;
    if (!note) continue;

    const parties = await projectParties(p.id);
    if (!parties) continue;
    await db.project.update({ where: { id: p.id }, data: { plan: { ...plan, nudgedOn: today } } });
    await notify([parties.clientUserId], (userId) => ({
      title: note.title,
      body: [note.body, said && `Last time you said next: ${said}.`, why && `You're here for ${why.short}.`].filter(Boolean).join(" ").slice(0, 240),
      href: parties.hrefFor(userId),
    }));
    sent++;
  }

  return NextResponse.json({ ok: true, day, sent });
}
