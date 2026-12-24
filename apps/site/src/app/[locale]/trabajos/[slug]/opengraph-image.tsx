import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCase } from "@/lib/content";
import { orderedImages } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { brandImage, screenshot } from "@/lib/og-image";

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
    getCase(slug),
  ]);
  if (!found) notFound();
  const [main] = orderedImages(found.item);
  return brandImage({
    kicker: t("ogCase"),
    title: found.item.title,
    text: localized(found.item, "summary", locale),
    image: await screenshot(main?.id),
  });
}
