import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { TERMS } from "@/lib/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: `Terms · ${SITE.name}`, description: TERMS.lead };

export default function TermsPage() {
  return <LegalPage doc={TERMS} other={{ href: "/privacy", label: "Privacy" }} />;
}
