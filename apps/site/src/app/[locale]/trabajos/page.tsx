import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";
import { CaseImage } from "@/components/case-image";
import { Closing } from "@/components/closing";
import { JsonLd } from "@/components/json-ld";
import { TextLink } from "@/components/cta";
import { PageHead } from "@/components/page-head";
import { Link } from "@/i18n/navigation";
import { getCases } from "@/lib/content";
import { orderedImages } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { breadcrumbs, itemList, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "work" });
  return pageMetadata(locale, "/trabajos", {
    title: t("title"),
    description: t("description"),
  });
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [t, meta, cases] = await Promise.all([
    getTranslations("work"),
    getTranslations("meta"),
    getCases(),
  ]);
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            webPage(locale, "/trabajos", {
              type: "CollectionPage",
              name: t("title"),
              description: t("description"),
              mainEntity: itemList(
                locale,
                cases.map((project) => ({
                  name: project.title,
                  path: `/trabajos/${project.slug}`,
                })),
              ),
            }),
            breadcrumbs(locale, [
              { name: meta("home"), path: "/" },
              { name: t("title"), path: "/trabajos" },
            ]),
          ],
        }}
      />
      <PageHead title={t("title")} intro={t("intro")} />
      <section
        aria-label={t("list")}
        className="wrap section-y flex flex-col gap-[clamp(3.5rem,7vw,6rem)]"
      >
        {cases.length === 0 && (
          <p className="max-w-[34em] text-[1.1875rem] text-soft">
            {t("empty")}
          </p>
        )}
        {cases.map((project, index) => {
          const [image] = orderedImages(project);
          const href = `/trabajos/${project.slug}`;
          return (
            <article
              key={project.id}
              className={cn(
                "flex flex-col gap-x-16 gap-y-7 md:items-center",
                index % 2 ? "md:flex-row-reverse" : "md:flex-row",
              )}
            >
              {image && (
                // El enlace con texto ya lleva al trabajo: este no se repite.
                <Link
                  href={href}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="group min-w-0 md:flex-[1.7]"
                >
                  <CaseImage
                    image={image}
                    sizes="(min-width: 768px) 60vw, 100vw"
                    decorative
                    priority={index === 0}
                    className="h-[clamp(13.75rem,34vw,28.75rem)]"
                  />
                </Link>
              )}
              <div className="flex flex-col items-start gap-3 md:flex-1">
                <h2 className="title-section">{project.title}</h2>
                <p className="text-soft">
                  {localized(project, "summary", locale)}
                </p>
                <TextLink
                  href={href}
                  aria-label={t("seeNamed", { name: project.title })}
                >
                  {t("see")}
                </TextLink>
              </div>
            </article>
          );
        })}
      </section>
      <Closing />
    </>
  );
}
