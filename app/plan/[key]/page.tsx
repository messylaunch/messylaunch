import type { Metadata } from "next";
import { timingSafeEqual } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionPlanView } from "@/components/site/ActionPlan";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { buildActionPlan, readDig } from "@/lib/action-plan";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
// a private link: keep it out of search
export const metadata: Metadata = { title: `Your small action plan · ${SITE.name}`, robots: { index: false, follow: false } };

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// The plan a visitor asked for. The address is the lead's id plus a random key
// made when they signed up; without the right key this is a 404. It shows a
// first name and what they tapped, nothing else about them.
export default async function PlanPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const [id, secret] = key.split(".");
  if (!id || !secret || secret.length < 16) notFound();
  const lead = await db.lead.findUnique({ where: { id } }).catch(() => null);
  const answers = (lead?.answers && typeof lead.answers === "object" && !Array.isArray(lead.answers) ? lead.answers : {}) as Record<string, unknown>;
  if (!lead || typeof answers.planKey !== "string" || !same(answers.planKey, secret)) notFound();
  const dig = readDig(answers.dig);
  const plan = dig && buildActionPlan(dig);
  if (!plan) notFound();
  const settings = await getSettings();

  return (
    <>
      <SiteNav />
      <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <ActionPlanView plan={plan} first={lead.name.split(" ")[0]} kit={settings.kit} coachPrice={settings.coachPrice} />
        <p className="mt-8 text-sm text-faint">
          Keep this link. It&apos;s yours, and it&apos;s the only way back to this page.{" "}
          <Link href="/words" className="underline underline-offset-4 hover:text-ink">
            Hit a word you don&apos;t know?
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
