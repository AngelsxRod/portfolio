import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Closing } from "@/components/closing";
import { EmptyNotice } from "@/components/contact-actions";
import { CtaLink } from "@/components/cta";
import { Floor } from "@/components/floor";
import { JsonLd } from "@/components/json-ld";
import { PageHead } from "@/components/page-head";
import { Marks } from "@/components/includes";
import { Actions, Split, splitArt } from "@/components/split";
import { getServices } from "@/lib/content";
import { localized } from "@/lib/localized";
import { breadcrumbs, itemList, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { serviceLook, tones } from "@/lib/tone";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "services" });
  return pageMetadata(locale, "/servicios", {
    title: t("title"),
    description: t("description"),
  });
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [t, meta, common, services] = await Promise.all([
    getTranslations("services"),
    getTranslations("meta"),
    getTranslations("common"),
    getServices(),
  ]);
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            webPage(locale, "/servicios", {
              type: "CollectionPage",
              name: t("title"),
              description: t("description"),
              mainEntity: itemList(
                locale,
                services.map((service) => ({
                  name: localized(service, "title", locale),
                  path: `/servicios/${service.slug}`,
                })),
              ),
            }),
            breadcrumbs(locale, [
              { name: meta("home"), path: "/" },
              { name: t("title"), path: "/servicios" },
            ]),
          ],
        }}
      />
      <PageHead title={t("title")} intro={t("intro")} />
      {services.length === 0 && <EmptyNotice>{t("empty")}</EmptyNotice>}
      {services.map((service, index) => {
        const { tone, art } = serviceLook(service.icon);
        const title = localized(service, "title", locale);
        const includes = localized(service, "includes", locale);
        return (
          <Split
            key={service.id}
            tone={tone}
            flip={index % 2 === 1}
            art={<Floor art={art} className={splitArt} />}
          >
            <h2 className="title-section">{title}</h2>
            <p className="lead">{localized(service, "summary", locale)}</p>
            {includes.length > 0 && <Marks items={includes} />}
            <Actions>
              <CtaLink
                variant={tones[tone].main}
                href={{
                  pathname: "/contacto",
                  query: { servicio: service.slug },
                }}
              >
                {common("quote")}
              </CtaLink>
              <CtaLink
                variant={tones[tone].second}
                href={`/servicios/${service.slug}`}
                aria-label={t("seeNamed", { name: title })}
              >
                {t("see")}
              </CtaLink>
            </Actions>
          </Split>
        );
      })}
      <Closing />
    </>
  );
}
