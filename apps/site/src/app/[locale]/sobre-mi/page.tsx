import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Closing } from "@/components/closing";
import { CtaLink, ExternalLink } from "@/components/cta";
import { Floor } from "@/components/floor";
import { JsonLd } from "@/components/json-ld";
import { Actions, Split, splitArt } from "@/components/split";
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
      <Split
        tone="deep"
        art={<Floor art="person" playful className={splitArt} />}
      >
        <h1 className="title-page">{t("about.title")}</h1>
        <p className="lead">{t("about.intro")}</p>
        <Actions>
          <CtaLink variant="light" href="/contacto">
            {t("common.quote")}
          </CtaLink>
          <CtaLink variant="outlineOnDark" href="/trabajos">
            {t("about.seeWork")}
          </CtaLink>
        </Actions>
      </Split>
      <section className="gut grid gap-x-20 gap-y-8 py-[clamp(2.5rem,5vw,4.75rem)] md:grid-cols-[1.15fr_1fr]">
        <h2 className="title-section">{t("about.expectTitle")}</h2>
        <div className="rich-text rich-lead">
          <p>{t("about.p1")}</p>
          <p>{t("about.p2")}</p>
          <p>
            {t("about.p3")}{" "}
            <ExternalLink href={portfolioUrl()}>
              {t("footer.portfolio")}
            </ExternalLink>
          </p>
        </div>
      </section>
      <Closing />
    </>
  );
}
