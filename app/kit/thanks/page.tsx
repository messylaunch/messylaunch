import type { Metadata } from "next";
import { KitThanks } from "@/components/site/KitThanks";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { getSettings } from "@/lib/settings";
import { SITE } from "@/lib/site";

// Where the payment link sends people after they pay. Not for search engines.
export const metadata: Metadata = { title: SITE.kit.thanks.meta.title, robots: { index: false, follow: false } };

export default async function KitThanksPage() {
  const settings = await getSettings();
  return (
    <>
      <SiteNav cta={false} />
      <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <KitThanks replyName={settings.callerName} />
      </main>
      <SiteFooter />
    </>
  );
}
