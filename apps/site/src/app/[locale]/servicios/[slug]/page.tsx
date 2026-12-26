import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import ReactMarkdown from "react-markdown";
import { CaseTiles } from "@/components/case-blocks";
import { Closing } from "@/components/closing";
import { ContactActions } from "@/components/contact-actions";
import { TextLink } from "@/components/cta";
import { Floor } from "@/components/floor";
import { Includes } from "@/components/includes";
import { JsonLd } from "@/components/json-ld";
import { NextLink, nextArt } from "@/components/next-link";
import { BackLink, SectionHead } from "@/components/page-head";
import { Split, splitArt } from "@/components/split";
import { getCases, getService, optional } from "@/lib/content";
import { localized } from "@/lib/localized";
import { absolute, breadcrumbs, schemaIds, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { serviceLook } from "@/lib/tone";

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
  const includes = localized(service, "includes", locale);
  const { tone, art } = serviceLook(service.icon);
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
      <Split
        tone={tone}
        flip
        art={<Floor art={art} playful className={splitArt} />}
      >
        <BackLink href="/servicios" label={t("services.all")} />
        <h1 className="title-page">{title}</h1>
        <p className="lead">{summary}</p>
        <ContactActions tone={tone} service={{ slug, title }} />
      </Split>
      <section className="gut grid gap-x-20 gap-y-10 py-[clamp(2.5rem,5vw,4.75rem)] md:grid-cols-[1.15fr_1fr]">
        <div className="rich-text rich-lead">
          <ReactMarkdown>
            {localized(service, "description", locale)}
          </ReactMarkdown>
        </div>
        {includes.length > 0 && (
          <div>
            <h2 className="title-block mb-5">{t("services.includes")}</h2>
            <Includes items={includes} />
          </div>
        )}
      </section>
      {cases.length > 0 && (
        <section>
          <SectionHead title={t("services.builtSites")} className="pt-0">
            <TextLink href="/trabajos">{t("home.allWork")}</TextLink>
          </SectionHead>
          <CaseTiles cases={cases.slice(0, 3)} />
        </section>
      )}
      {next && (
        <NextLink
          href={`/servicios/${next.slug}`}
          label={t("services.next")}
          title={localized(next, "title", locale)}
          tone={serviceLook(next.icon).tone}
          art={<Floor art={serviceLook(next.icon).art} className={nextArt} />}
        />
      )}
      <Closing service={{ slug, title }} />
    </>
  );
}
