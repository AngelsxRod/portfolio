import { getTranslations } from "next-intl/server";
import { NotFoundMessage } from "@/components/not-found-message";

export async function generateMetadata() {
  const t = await getTranslations("errors");
  return { title: t("notFoundTitle"), robots: { index: false } };
}

export default function NotFound() {
  return <NotFoundMessage />;
}
