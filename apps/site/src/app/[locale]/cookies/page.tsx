import type { Metadata } from "next";
import { LegalPage, legalMetadata } from "@/components/legal-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return legalMetadata((await params).locale, "cookies");
}

export default function CookiesPage() {
  return <LegalPage page="cookies" />;
}
