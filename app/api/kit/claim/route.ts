// After paying: check the payment, make the member, sign them in.
//
// The browser sends the checkout id the payment link handed back, plus the page
// they started on the site if it still has one. Everything about who paid comes
// from the payment account, never from the browser. Any doubt at all and this
// answers { ok: false }, and the page falls back to "leave your details".

import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { tradeOrOther } from "@/lib/board";
import { db } from "@/lib/db";
import { notify } from "@/lib/notify";
import { readPayment } from "@/lib/pay";
import { createPlanProject } from "@/lib/plan-store";
import { getSettings } from "@/lib/settings";
import { cleanTag, findTrade } from "@/lib/site";

export const dynamic = "force-dynamic";

const no = (reason?: string) => NextResponse.json({ ok: false, ...(reason ? { reason } : {}) });

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.session !== "string") return no();

  const settings = await getSettings();
  const paid = await readPayment(body.session, settings.kit.payUrl);
  if (!paid) return no();

  const hrefFor = async (clientId: string) => {
    const project = await db.project.findFirst({ where: { business: { clientId }, NOT: { plan: { equals: null as never } } }, select: { slug: true } });
    return project ? `/portal/${clientId}/projects/${project.slug}` : `/portal/${clientId}`;
  };

  const existing = await db.user.findUnique({ where: { email: paid.email }, include: { client: true } });
  if (existing) {
    // Never the owner's account, and never an account this payment didn't make:
    // the email on a checkout is typed by whoever paid, so it proves nothing
    // about who owns an account that was already here. They sign in the usual way.
    if (existing.role !== "CLIENT" || !existing.client) return no("owner");
    if (existing.client.payRef !== paid.id) {
      if (paid.yearly) {
        const through = new Date(paid.paidAt.getTime() + 365 * 24 * 60 * 60 * 1000);
        if (!existing.client.paidThrough || existing.client.paidThrough < through) {
          await db.client.update({ where: { id: existing.client.id }, data: { paidThrough: through } }).catch(() => {});
        }
      }
      return no("have");
    }
    // the same checkout again (a refresh, the back button): let them back in
    await createSession(existing.id);
    return NextResponse.json({ ok: true, href: await hrefFor(existing.client.id) });
  }

  const trade = findTrade(typeof body.trade === "string" ? body.trade : "");
  const starting = body.door === "first";
  const name = paid.name || paid.email.split("@")[0];
  try {
    const client = await db.client.create({
      data: {
        phone: paid.phone || null,
        notes: "Paid for the plan on the site and was let in automatically.",
        payRef: paid.id,
        paidThrough: paid.yearly ? new Date(paid.paidAt.getTime() + 365 * 24 * 60 * 60 * 1000) : null,
        user: { create: { name, email: paid.email, role: "CLIENT" } },
        businesses: { create: { name: trade?.label ?? `${name.split(/\s+/)[0]}'s business`, slug: `m-${randomBytes(5).toString("hex")}`, trade: trade?.key ?? null } },
      },
      include: { businesses: true, user: true },
    });
    const project = await createPlanProject(client.businesses[0].id, "SOLO", { starting, answers: body.page });

    // the owner's list: who paid, where they came from, that they're already in
    const tag = cleanTag(typeof body.tag === "string" ? body.tag : "");
    await db.lead
      .create({
        data: {
          name,
          email: paid.email,
          phone: paid.phone || null,
          businessName: trade?.label ?? "Not asked",
          description: "Paid on the site · let in automatically",
          stage: starting ? "STARTING" : "ESTABLISHED",
          kind: "PAID",
          status: "CONVERTED",
          trade: trade?.key ?? null,
          tag: tag || null,
          clientId: client.id,
        },
      })
      .catch(() => {});
    const admin = await db.user.findFirst({ where: { role: "ADMIN" }, select: { id: true } });
    if (admin) {
      await notify([admin.id], {
        title: `💳 ${name} paid and is in`,
        body: [tradeOrOther(trade?.key).label, paid.yearly ? "yearly" : "one payment", "nothing for you to do"].join(" · "),
        href: `/admin/clients/${client.id}`,
      }).catch(() => {});
    }

    await createSession(client.user.id);
    return NextResponse.json({ ok: true, href: project ? `/portal/${client.id}/projects/${project.slug}` : `/portal/${client.id}` });
  } catch (e) {
    console.error("claim failed", e);
    return no();
  }
}
