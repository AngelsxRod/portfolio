import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CaseImage } from "@/components/case-image";
import { Closing } from "@/components/closing";
import { ExternalLink } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { NextLink } from "@/components/next-link";
import { PageHead } from "@/components/page-head";
import { Shared } from "@/components/shared";
import { getCase } from "@/lib/content";
import { orderedImages } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { safeExternalUrl } from "@/lib/safe-url";
import { siteOrigin } from "@/lib/config";
import { mediaUrl } from "@/lib/media-width";
import { absolute, breadcrumbs, schemaIds, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const found = await getCase(slug);
  if (!found) notFound();
  return pageMetadata(locale, `/trabajos/${slug}`, {
    title: found.item.title,
    description: localized(found.item, "summary", locale),
  });
}

export default async function CasePage({ params }: Props) {
  const { locale, slug } = await params;
  const [t, meta, found] = await Promise.all([
    getTranslations("work"),
    getTranslations("meta"),
    getCase(slug),
  ]);
  if (!found) notFound();
  const { item: project, next } = found;
  const [main, ...screens] = orderedImages(project);
  const [nextImage] = next ? orderedImages(next) : [];
  const url = safeExternalUrl(project.demoUrl);
  const path = `/trabajos/${slug}`;
  const summary = localized(project, "summary", locale);
  const work = `${absolute(locale, path)}#trabajo`;

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "CreativeWork",
              "@id": work,
              name: project.title,
              description: summary,
              ...(url && { url }),
              ...(main && {
                image: `${siteOrigin()}${mediaUrl(main.id, 1440)}`,
              }),
              creator: { "@id": schemaIds().person },
              provider: { "@id": schemaIds().business },
            },
            webPage(locale, path, {
              name: project.title,
              description: summary,
              mainEntity: { "@id": work },
            }),
            breadcrumbs(locale, [
              { name: meta("home"), path: "/" },
              { name: t("title"), path: "/trabajos" },
              { name: project.title, path },
            ]),
          ],
        }}
      />
      <PageHead
        title={project.title}
        intro={summary}
        back={{ href: "/trabajos", label: t("all") }}
        className={main && "pb-[clamp(8.125rem,17vw,15rem)]"}
      >
        {url && (
          <ExternalLink href={url} variant="primary">
            {t("visit")}
          </ExternalLink>
        )}
      </PageHead>
      {main && (
        <section
          aria-label={t("screens")}
          className="wrap relative mt-[calc(-1*clamp(5rem,12vw,10.625rem))] pb-[clamp(3.5rem,7vw,6.25rem)]"
        >
          <Shared name={`trabajo-${slug}`}>
            <CaseImage
              image={main}
              sizes="(min-width: 1296px) 1296px, 100vw"
              priority
            />
          </Shared>
          {screens.length > 0 && (
            <ul className="mt-5 grid gap-5 md:grid-cols-2">
              {screens.map((image) => (
                <li key={image.id} className="min-w-0">
                  <CaseImage
                    image={image}
                    sizes="(min-width: 768px) 50vw, 100vw"
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {next && (
        <NextLink
          href={`/trabajos/${next.slug}`}
          label={t("next")}
          title={next.title}
          art={
            nextImage && (
              <Shared name={`trabajo-${next.slug}`}>
                <CaseImage
                  image={nextImage}
                  sizes="(min-width: 820px) 50vw, 100vw"
                  decorative
                  className="h-full"
                />
              </Shared>
            )
          }
          artClassName="p-px"
        />
      )}
      <Closing title={t("closing")} />
    </>
  );
}
