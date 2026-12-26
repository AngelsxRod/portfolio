import type { Metadata } from "next";
import { LegalPage, legalMetadata } from "@/components/legal-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return legalMetadata((await params).locale, "privacy");
}

export default function PrivacyPage() {
  return <LegalPage page="privacy" />;
}
