import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Closing } from "@/components/closing";
import { CtaLink, ExternalLink } from "@/components/cta";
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
      <section className="wrap section-y grid gap-x-16 gap-y-10 nav:grid-cols-[1fr_1.9fr]">
        <h2 className="title-section">{t("about.expectTitle")}</h2>
        <p className="font-display text-[clamp(1.5rem,2.7vw,2.375rem)] leading-[1.3] tracking-[-0.015em] text-pretty">
          {t("about.p1")}
        </p>
      </section>
      <section className="bg-mist">
        <div className="wrap section-y grid gap-x-16 gap-y-10 text-[1.1875rem] nav:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <p className="max-w-[32em]">{t("about.p2")}</p>
            <CtaLink href="/trabajos">{t("about.seeWork")}</CtaLink>
          </div>
          <div className="flex flex-col items-start gap-6">
            <p className="max-w-[32em]">{t("about.p3")}</p>
            <ExternalLink href={portfolioUrl()} variant="outline">
              {t("footer.portfolio")}
            </ExternalLink>
          </div>
        </div>
      </section>
      <Closing />
    </>
  );
}
