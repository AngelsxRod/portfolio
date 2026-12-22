import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TextLink } from "@/components/cta";
import { PageHead } from "@/components/page-head";
import { pageMetadata } from "@/lib/seo";

const blocks = ["what", "use", "where", "cookies", "rights"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return pageMetadata(locale, "/privacidad", {
    title: t("title"),
    description: t("description"),
  });
}

export default async function PrivacyPage() {
  const t = await getTranslations();
  return (
    <>
      <PageHead title={t("privacy.title")} intro={t("privacy.intro")} />
      <div className="wrap section-y flex flex-col gap-10">
        {blocks.map((block) => (
          <section key={block} className="max-w-[40em]">
            <h2 className="mb-2 text-2xl">{t(`privacy.${block}Title`)}</h2>
            <p className="text-soft">{t(`privacy.${block}Text`)}</p>
          </section>
        ))}
        <TextLink href="/contacto">{t("common.quote")}</TextLink>
      </div>
    </>
  );
}
