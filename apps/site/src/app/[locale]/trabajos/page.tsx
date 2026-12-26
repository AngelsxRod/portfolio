import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CaseRow } from "@/components/case-blocks";
import { Closing } from "@/components/closing";
import { EmptyNotice } from "@/components/contact-actions";
import { JsonLd } from "@/components/json-ld";
import { PageHead } from "@/components/page-head";
import { getCases } from "@/lib/content";
import { breadcrumbs, itemList, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "work" });
  return pageMetadata(locale, "/trabajos", {
    title: t("title"),
    description: t("description"),
  });
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [t, meta, cases] = await Promise.all([
    getTranslations("work"),
    getTranslations("meta"),
    getCases(),
  ]);
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            webPage(locale, "/trabajos", {
              type: "CollectionPage",
              name: t("title"),
              description: t("description"),
              mainEntity: itemList(
                locale,
                cases.map((project) => ({
                  name: project.title,
                  path: `/trabajos/${project.slug}`,
                })),
              ),
            }),
            breadcrumbs(locale, [
              { name: meta("home"), path: "/" },
              { name: t("title"), path: "/trabajos" },
            ]),
          ],
        }}
      />
      <PageHead title={t("title")} intro={t("intro")} />
      {cases.length === 0 && <EmptyNotice>{t("empty")}</EmptyNotice>}
      {cases.map((project, index) => (
        <CaseRow
          key={project.id}
          project={project}
          index={index}
          priority={index === 0}
        />
      ))}
      <Closing title={t("closing")} />
    </>
  );
}
