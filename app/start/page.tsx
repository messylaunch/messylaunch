import type { Metadata } from "next";
import { TalkNow } from "@/components/call/TalkNow";
import { Experience } from "@/components/mess/Experience";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { callerOf, getSettings } from "@/lib/settings";
import { CALL, SITE, cleanTag } from "@/lib/site";

export const metadata: Metadata = {
  title: `${CALL.free ? "Free " : ""}${CALL.minutes}-minute call · ${SITE.name}`,
  description: SITE.close.line,
};

// The straight-to-the-call door: same stage, opened on the form.
export default async function StartPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const settings = await getSettings();
  return (
    <>
      <main>
        <Experience
          nav={<SiteNav overlay cta={false} />}
          start="call"
          caller={callerOf(settings)}
          offer={settings.kit}
          tag={cleanTag(q.from)}
        />
      </main>
      <TalkNow eager />
      <SiteFooter />
    </>
  );
}
