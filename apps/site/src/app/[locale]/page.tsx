import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";
import { CaseCards } from "@/components/case-cards";
import { Closing } from "@/components/closing";
import { CtaLink, TextLink } from "@/components/cta";
import { HeroScene } from "@/components/hero-scene";
import { JsonLd } from "@/components/json-ld";
import { Scene } from "@/components/scene";
import { ServiceTiles } from "@/components/service-tiles";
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
  const hasCases = cases.length > 0;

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
      <section
        className={cn(
          "on-dark relative overflow-hidden bg-ink pt-[clamp(1.5rem,2.5vw,2.5rem)] text-white",
          hasCases
            ? "pb-[clamp(9.5rem,19.5vw,16.5rem)]"
            : "pb-[clamp(2.5rem,4vw,4rem)]",
        )}
      >
        <div className="wrap grid items-center gap-x-6 gap-y-8 nav:grid-cols-[1fr_1.22fr]">
          <div className="flex flex-col items-start gap-[1.875rem]">
            <h1 className="max-w-[9.5em] text-[clamp(2.625rem,5.5vw,5rem)] leading-[1.03] tracking-[-0.03em]">
              {t("home.title")}
            </h1>
            <p className="max-w-[30em] text-xl text-ash">{t("home.intro")}</p>
            <div className="flex flex-wrap gap-3">
              <CtaLink href="/contacto">{t("common.quote")}</CtaLink>
              <CtaLink variant="outlineOnDark" href="/servicios">
                {t("home.seeServices")}
              </CtaLink>
            </div>
          </div>
          <HeroScene className="-mx-[8%] nav:mr-[-10%] nav:ml-0" />
        </div>
      </section>

      {hasCases && (
        <section
          aria-labelledby="trabajos"
          className="wrap relative mt-[calc(-1*clamp(6.875rem,16vw,13.75rem))] flex flex-col items-start gap-6"
        >
          <h2 id="trabajos" className="sr-only">
            {t("home.workLabel")}
          </h2>
          <div className="w-full">
            <CaseCards cases={cases} heading="h3" featureFirst />
          </div>
          <TextLink href="/trabajos">{t("home.allWork")}</TextLink>
        </section>
      )}

      {services.length > 0 && (
        <section className="wrap section-y flex flex-col gap-9">
          <h2 className="title-section">{t("home.servicesTitle")}</h2>
          <ServiceTiles services={services} heading="h3" />
        </section>
      )}

      <section className="overflow-hidden bg-mist">
        <div className="wrap grid items-center gap-x-16 py-[clamp(1.5rem,3vw,2.5rem)] gap-y-6 nav:grid-cols-[1.45fr_1fr]">
          <Scene
            name="escritorio"
            className="-ml-[8%] w-[116%] max-w-none nav:-ml-[20%] nav:w-[118%]"
          />
          <div>
            <h2 className="title-section mb-5">{t("home.personTitle")}</h2>
            <p className="mb-3 max-w-[30em] text-[1.1875rem] text-soft">
              {t("home.personText")}
            </p>
            <div className="flex flex-wrap gap-x-7">
              <TextLink href="/sobre-mi">{t("home.meet")}</TextLink>
              <TextLink href="/como-trabajo">{t("home.seeProcess")}</TextLink>
            </div>
          </div>
        </div>
      </section>
      <Closing />
    </>
  );
}
