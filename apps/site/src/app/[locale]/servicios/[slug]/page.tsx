import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import ReactMarkdown from "react-markdown";
import { cn } from "cn";
import { CaseCards } from "@/components/case-cards";
import { CheckList } from "@/components/check-list";
import { Closing } from "@/components/closing";
import { CtaLink } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { NextLink } from "@/components/next-link";
import { PageHead } from "@/components/page-head";
import { Scene, serviceScene } from "@/components/scene";
import { Shared } from "@/components/shared";
import { getCases, getService, optional } from "@/lib/content";
import { localized } from "@/lib/localized";
import { absolute, breadcrumbs, schemaIds, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { serviceTone } from "@/lib/service-tone";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const found = await getService(slug);
  if (!found) notFound();
  return pageMetadata(locale, `/servicios/${slug}`, {
    title: localized(found.item, "title", locale),
    description: localized(found.item, "summary", locale),
  });
}

export default async function ServicePage({ params }: Props) {
  const { locale, slug } = await params;
  const [t, found] = await Promise.all([getTranslations(), getService(slug)]);
  if (!found) notFound();
  const { item: service, next } = found;
  const title = localized(service, "title", locale);
  const summary = localized(service, "summary", locale);
  // Los trabajos publicados son sitios: solo respaldan ese servicio.
  const cases = service.icon === "web" ? await optional(getCases()) : [];
  const path = `/servicios/${slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Service",
              "@id": `${absolute(locale, path)}#servicio`,
              name: title,
              serviceType: title,
              description: summary,
              url: absolute(locale, path),
              areaServed: { "@type": "Country", name: "Guatemala" },
              provider: { "@id": schemaIds().business },
            },
            webPage(locale, path, {
              name: title,
              description: summary,
              mainEntity: { "@id": `${absolute(locale, path)}#servicio` },
            }),
            breadcrumbs(locale, [
              { name: t("meta.home"), path: "/" },
              { name: t("nav.services"), path: "/servicios" },
              { name: title, path },
            ]),
          ],
        }}
      />
      <PageHead
        title={title}
        intro={summary}
        back={{ href: "/servicios", label: t("services.all") }}
        scene={serviceScene(service.icon)}
        panel={serviceTone(service.icon).panel}
        shared={`servicio-${slug}`}
      />
      <section className="wrap section-y grid gap-x-20 gap-y-12 md:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col items-start gap-6">
          <div className="rich-text rich-lead">
            <ReactMarkdown>
              {localized(service, "description", locale)}
            </ReactMarkdown>
          </div>
          <CtaLink href={{ pathname: "/contacto", query: { servicio: slug } }}>
            {t("common.quote")}
          </CtaLink>
        </div>
        <div>
          <h2 className="mb-[1.125rem] text-[1.75rem] leading-tight">
            {t("services.includes")}
          </h2>
          <CheckList items={localized(service, "includes", locale)} />
        </div>
      </section>
      {cases.length > 0 && (
        <section className="wrap flex flex-col gap-8 pb-[clamp(3.5rem,7vw,6.25rem)]">
          <h2 className="title-section">{t("services.builtSites")}</h2>
          <CaseCards cases={cases} heading="h3" />
        </section>
      )}
      {next && (
        <NextLink
          href={`/servicios/${next.slug}`}
          label={t("services.next")}
          title={localized(next, "title", locale)}
          art={
            <Shared name={`servicio-${next.slug}`}>
              <Scene
                name={serviceScene(next.icon)}
                className="w-[70%] max-w-[24rem]"
              />
            </Shared>
          }
          // `panel` está pensado para la cabecera; aquí el fondo es blanco.
          artClassName={cn(
            serviceTone(next.icon).panel,
            serviceTone(next.icon).box,
          )}
        />
      )}
      <Closing service={{ slug, title }} />
    </>
  );
}
