import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";
import { CaseImage } from "@/components/case-image";
import { Closing } from "@/components/closing";
import { JsonLd } from "@/components/json-ld";
import { TextLink } from "@/components/cta";
import { PageHead } from "@/components/page-head";
import { Shared } from "@/components/shared";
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
      <PageHead title={t("title")} intro={t("intro")} scene="trabajos" />
      <section aria-label={t("list")} className="wrap section-y">
        {cases.length === 0 && (
          <p className="max-w-[34em] text-[1.1875rem] text-soft">
            {t("empty")}
          </p>
        )}
        <div className="grid gap-x-5 gap-y-[clamp(3rem,6vw,5rem)] md:grid-cols-2">
          {cases.map((project, index) => {
            const [image] = orderedImages(project);
            const href = `/trabajos/${project.slug}`;
            // El primero abre la página a todo el ancho; el resto, en pares.
            const lead = index === 0;
            return (
              <article
                key={project.id}
                className={cn(
                  "flex min-w-0 flex-col gap-6",
                  lead && "md:col-span-2",
                )}
              >
                {image && (
                  // El enlace con texto ya lleva al trabajo: este no se repite.
                  <Link
                    href={href}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="group"
                  >
                    <Shared name={`trabajo-${project.slug}`}>
                      <CaseImage
                        image={image}
                        sizes={
                          lead ? "100vw" : "(min-width: 768px) 50vw, 100vw"
                        }
                        decorative
                        priority={lead}
                        className={
                          lead
                            ? "h-[clamp(13.75rem,48vw,41rem)]"
                            : "h-[clamp(13.75rem,28vw,24rem)]"
                        }
                      />
                    </Shared>
                  </Link>
                )}
                <div
                  className={cn(
                    "grid gap-x-5 gap-y-3",
                    lead && "md:grid-cols-2",
                  )}
                >
                  <h2
                    className={
                      lead
                        ? "text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.05] tracking-[-0.025em]"
                        : "title-section"
                    }
                  >
                    {project.title}
                  </h2>
                  <div>
                    <p className="max-w-[30em] text-[1.1875rem] text-soft">
                      {localized(project, "summary", locale)}
                    </p>
                    <TextLink
                      href={href}
                      aria-label={t("seeNamed", { name: project.title })}
                      className="mt-1"
                    >
                      {t("see")}
                    </TextLink>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <Closing />
    </>
  );
}
