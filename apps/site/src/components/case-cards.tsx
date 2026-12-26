import { useLocale } from "next-intl";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import { type Case, orderedImages } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { CaseImage } from "./case-image";
import { Shared } from "./shared";
import { SiteCard } from "./site-card";

/** Hasta tres trabajos en fila. */
export function CaseCards({
  cases,
  heading: Heading,
  featureFirst = false,
}: {
  cases: Case[];
  heading: "h2" | "h3";
  /** El primero ocupa más ancho y carga con prioridad. */
  featureFirst?: boolean;
}) {
  const locale = useLocale();
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-8">
      {cases.slice(0, 3).map((project, index) => {
        const [image] = orderedImages(project);
        return (
          <li
            key={project.id}
            className={cn(
              "min-w-0 basis-[17.5rem] nav:basis-0",
              featureFirst && index === 0 ? "grow-[1.6]" : "grow",
            )}
          >
            <SiteCard
              render={<Link href={`/trabajos/${project.slug}`} />}
              className="group gap-3.5 rounded-none"
            >
              {image && (
                <Shared name={`trabajo-${project.slug}`}>
                  <CaseImage
                    image={image}
                    sizes="(min-width: 768px) 45vw, 100vw"
                    decorative
                    priority={featureFirst}
                    className={
                      featureFirst
                        ? "h-[clamp(12.5rem,25vw,22.5rem)]"
                        : "h-[clamp(12rem,19vw,16.25rem)]"
                    }
                  />
                </Shared>
              )}
              <span className="flex flex-col">
                <Heading className="font-body text-lg font-semibold tracking-normal underline-offset-[5px] group-hover:underline">
                  {project.title}
                </Heading>
                <span className="line-clamp-2 text-base text-soft">
                  {localized(project, "summary", locale)}
                </span>
              </span>
            </SiteCard>
          </li>
        );
      })}
    </ul>
  );
}
