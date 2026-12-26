import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Closing } from "@/components/closing";
import { JsonLd } from "@/components/json-ld";
import { PageHead } from "@/components/page-head";
import { ServiceTiles } from "@/components/service-tiles";
import { getServices } from "@/lib/content";
import { localized } from "@/lib/localized";
import { breadcrumbs, itemList, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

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
  const [t, meta, services] = await Promise.all([
    getTranslations("services"),
    getTranslations("meta"),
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
      <PageHead title={t("title")} intro={t("intro")} scene="servicios" />
      <section aria-label={t("list")} className="wrap section-y">
        {services.length > 0 ? (
          <ServiceTiles services={services} />
        ) : (
          <p className="max-w-[34em] text-[1.1875rem] text-soft">
            {t("empty")}
          </p>
        )}
      </section>
      <Closing />
    </>
  );
}
