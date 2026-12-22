import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Closing } from "@/components/closing";
import { PageHead } from "@/components/page-head";
import { ServiceTiles } from "@/components/service-tiles";
import { getServices } from "@/lib/content";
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

export default async function ServicesPage() {
  const [t, services] = await Promise.all([
    getTranslations("services"),
    getServices(),
  ]);
  return (
    <>
      <PageHead title={t("title")} intro={t("intro")} />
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
