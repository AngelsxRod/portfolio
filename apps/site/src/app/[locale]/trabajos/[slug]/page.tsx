import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CaseImage } from "@/components/case-image";
import { Closing } from "@/components/closing";
import { ctaClass, ExternalLink } from "@/components/cta";
import { NextLink } from "@/components/next-link";
import { PageHead } from "@/components/page-head";
import { getCase } from "@/lib/content";
import { orderedImages } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { safeExternalUrl } from "@/lib/safe-url";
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
  const [t, found] = await Promise.all([
    getTranslations("work"),
    getCase(slug),
  ]);
  if (!found) notFound();
  const { item: project, next } = found;
  const [main, ...screens] = orderedImages(project);
  const url = safeExternalUrl(project.demoUrl);

  return (
    <>
      <PageHead
        title={project.title}
        intro={localized(project, "summary", locale)}
        back={{ href: "/trabajos", label: t("all") }}
        plain
        className={main && "pb-[clamp(8.125rem,17vw,15rem)]"}
      >
        {url && (
          <ExternalLink href={url} className={ctaClass()}>
            {t("visit")}
          </ExternalLink>
        )}
      </PageHead>
      {main && (
        <section
          aria-label={t("screens")}
          className="wrap relative mt-[calc(-1*clamp(5rem,12vw,10.625rem))] pb-[clamp(3.5rem,7vw,6.25rem)]"
        >
          <CaseImage
            image={main}
            sizes="(min-width: 1296px) 1296px, 100vw"
            priority
          />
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
        />
      )}
      <Closing title={t("closing")} />
    </>
  );
}
