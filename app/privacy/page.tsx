import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { PRIVACY } from "@/lib/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: `Privacy · ${SITE.name}`, description: PRIVACY.lead };

export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY} other={{ href: "/terms", label: "Terms" }} />;
}
