import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CaseRow, CaseTiles } from "@/components/case-blocks";
import { Closing } from "@/components/closing";
import { EmptyNotice } from "@/components/contact-actions";
import { CtaLink, TextLink } from "@/components/cta";
import { Floor } from "@/components/floor";
import { Headline } from "@/components/headline";
import { JsonLd } from "@/components/json-ld";
import { SectionHead } from "@/components/page-head";
import { ServiceFloor } from "@/components/service-floor";
import { Actions, Split, splitArt } from "@/components/split";
import { Steps } from "@/components/steps";
import { getCases, getServices, optional } from "@/lib/content";
import { localized } from "@/lib/localized";
import { businessGraph, schemaIds, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, "/", {
    title: t("homeTitle"),
    description: t("siteDescription"),
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const [t, services, cases] = await Promise.all([
    getTranslations(),
    optional(getServices()),
    optional(getCases()),
  ]);
  const [lead, ...others] = cases;

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            ...businessGraph(locale, {
              description: t("meta.siteDescription"),
              services: services.map((service) => ({
                name: localized(service, "title", locale),
                path: `/servicios/${service.slug}`,
              })),
            }),
            webPage(locale, "/", {
              name: t("meta.homeTitle"),
              description: t("meta.siteDescription"),
              about: { "@id": schemaIds().business },
            }),
          ],
        }}
      />
      <section>
        <Floor
          art="home"
          playful
          className="h-[clamp(9rem,21svh,18.75rem)] sm:h-[clamp(11.25rem,30svh,18.75rem)] nav:h-[clamp(13rem,calc(100svh-38rem),26rem)]"
        />
        <div className="gut pt-[clamp(1rem,1.8vw,1.75rem)] pb-[clamp(1.75rem,3vw,2.75rem)]">
          <Headline locale={locale} title={t("home.title")} />
          <div className="mt-[clamp(0.75rem,1.4vw,1.375rem)] flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
            <p className="lead">{t("home.intro")}</p>
            <Actions>
              <CtaLink href="/contacto">{t("common.quote")}</CtaLink>
              <CtaLink variant="outline" href="/servicios">
                {t("home.seeServices")}
              </CtaLink>
            </Actions>
          </div>
        </div>
      </section>

      <section>
        <SectionHead
          title={t("home.servicesTitle")}
          className="pt-[clamp(1rem,2vw,1.75rem)]"
        />
        {services.length > 0 ? (
          <ServiceFloor services={services} />
        ) : (
          <EmptyNotice>{t("services.empty")}</EmptyNotice>
        )}
      </section>

      {lead && (
        <section>
          <SectionHead title={t("home.workLabel")}>
            <TextLink href="/trabajos">{t("home.allWork")}</TextLink>
          </SectionHead>
          <CaseRow project={lead} heading="h3" />
          {others.length > 0 && <CaseTiles cases={others.slice(0, 2)} />}
        </section>
      )}

      <section>
        <SectionHead title={t("process.title")}>
          <TextLink href="/como-trabajo">{t("home.seeProcess")}</TextLink>
        </SectionHead>
        <Steps short heading="h3" />
      </section>

      <Split tone="pale" art={<Floor art="person" className={splitArt} />}>
        <h2 className="title-section">{t("home.personTitle")}</h2>
        <p className="lead">{t("home.personText")}</p>
        <TextLink href="/sobre-mi">{t("home.meet")}</TextLink>
      </Split>
      <Closing />
    </>
  );
}
