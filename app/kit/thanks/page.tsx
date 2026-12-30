import type { Metadata } from "next";
import { KitThanks } from "@/components/site/KitThanks";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { payConfigured } from "@/lib/pay";
import { getSettings } from "@/lib/settings";
import { SITE } from "@/lib/site";

// Where the payment link sends people after they pay. Not for search engines.
export const metadata: Metadata = { title: SITE.kit.thanks.meta.title, robots: { index: false, follow: false } };

export default async function KitThanksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const settings = await getSettings();
  const q = await searchParams;
  // the checkout id the payment link hands back; only used when payments can be checked
  const session = payConfigured() && typeof q.session_id === "string" && /^cs_(test|live)_[A-Za-z0-9]{8,200}$/.test(q.session_id) ? q.session_id : "";
  return (
    <>
      <SiteNav cta={false} />
      <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <KitThanks replyName={settings.callerName} session={session} />
      </main>
      <SiteFooter />
    </>
  );
}
