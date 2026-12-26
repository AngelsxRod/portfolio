import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CaseCover } from "@/components/case-blocks";
import { CaseImage } from "@/components/case-image";
import { Closing } from "@/components/closing";
import { ExternalLink } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { NextLink, nextArt } from "@/components/next-link";
import { PageHead } from "@/components/page-head";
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
  const images = orderedImages(project);
  const [main] = images;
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
        tone="ink"
        back={{ href: "/trabajos", label: t("all") }}
      >
        {url && (
          <ExternalLink href={url} variant="primary">
            {t("visit")}
          </ExternalLink>
        )}
      </PageHead>
      {images.length > 0 && (
        <section aria-label={t("screens")}>
          {/* La primera ocupa la fila; si la última queda sola, también. */}
          <ul className="grid sm:grid-cols-2">
            {images.map((image, index) => (
              <li
                key={image.id}
                className="min-w-0 first:col-span-full last:even:col-span-full"
              >
                <CaseImage
                  image={image}
                  sizes={index ? "(min-width: 640px) 50vw, 100vw" : "100vw"}
                  priority={index === 0}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
      {next && (
        <NextLink
          href={`/trabajos/${next.slug}`}
          label={t("next")}
          title={next.title}
          tone="pale"
          art={
            <CaseCover
              project={next}
              sizes="(min-width: 768px) 34vw, 100vw"
              className={nextArt}
            />
          }
        />
      )}
      <Closing title={t("closing")} />
    </>
  );
}
