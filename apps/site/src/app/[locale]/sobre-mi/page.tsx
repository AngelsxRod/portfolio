import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Closing } from "@/components/closing";
import { CtaLink, ctaClass, ExternalLink } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { PageHead } from "@/components/page-head";
import { portfolioUrl } from "@/lib/config";
import { breadcrumbs, schemaIds, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return pageMetadata(locale, "/sobre-mi", {
    title: t("nav.about"),
    description: `${t("about.intro")} ${t("about.p1")}`,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            webPage(locale, "/sobre-mi", {
              type: "ProfilePage",
              name: t("about.title"),
              description: t("about.intro"),
              mainEntity: {
                "@type": "Person",
                "@id": schemaIds().person,
                name: "Angel Kaled Rodriguez",
                url: portfolioUrl(),
              },
            }),
            breadcrumbs(locale, [
              { name: t("meta.home"), path: "/" },
              { name: t("nav.about"), path: "/sobre-mi" },
            ]),
          ],
        }}
      />
      <PageHead
        title={t("about.title")}
        intro={t("about.intro")}
        scene="escritorio"
      />
      <section className="wrap section-y grid gap-x-20 gap-y-8 md:grid-cols-[1fr_1.6fr]">
        <h2 className="title-section">{t("about.expectTitle")}</h2>
        <div className="flex max-w-[34em] flex-col gap-5 text-[1.1875rem]">
          <p>{t("about.p1")}</p>
          <p>{t("about.p2")}</p>
          <p>{t("about.p3")}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <CtaLink href="/trabajos">{t("about.seeWork")}</CtaLink>
            <ExternalLink href={portfolioUrl()} className={ctaClass("outline")}>
              {t("footer.portfolio")}
            </ExternalLink>
          </div>
        </div>
      </section>
      <Closing />
    </>
  );
}
