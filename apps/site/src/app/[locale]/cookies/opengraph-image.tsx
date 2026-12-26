import { getTranslations } from "next-intl/server";
import { brandImage } from "@/lib/og-image";

export const alt = "Kaled · kaled.dev";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal.cookies" });
  return brandImage({ title: t("title"), text: t("description") });
}
