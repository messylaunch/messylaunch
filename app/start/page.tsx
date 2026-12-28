import type { Metadata } from "next";
import { Experience } from "@/components/mess/Experience";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { CALL, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `${CALL.free ? "Free " : ""}${CALL.minutes}-minute call · ${SITE.name}`,
  description: SITE.close.line,
};

// The straight-to-the-call door: same stage, opened on the form.
export default function StartPage() {
  return (
    <>
      <main>
        <Experience nav={<SiteNav overlay cta={false} />} start="call" />
      </main>
      <SiteFooter />
    </>
  );
}
