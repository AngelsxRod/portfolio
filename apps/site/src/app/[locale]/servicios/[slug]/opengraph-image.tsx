import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getService } from "@/lib/content";
import { localized } from "@/lib/localized";
import { brandImage } from "@/lib/og-image";

export const alt = "Kaled · kaled.dev";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const [t, found] = await Promise.all([
    getTranslations({ locale, namespace: "meta" }),
    getService(slug),
  ]);
  if (!found) notFound();
  return brandImage({
    kicker: t("ogService"),
    title: localized(found.item, "title", locale),
    text: localized(found.item, "summary", locale),
  });
}
