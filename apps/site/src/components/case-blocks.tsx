import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import { type Case, orderedImages } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { safeExternalUrl } from "@/lib/safe-url";
import { type Tone, tones } from "@/lib/tone";
import { CaseImage } from "./case-image";
import { CtaLink, ExternalLink } from "./cta";
import { Floor } from "./floor";
import { Actions, Split } from "./split";

/** Captura destacada; un trabajo sin capturas muestra el dibujo de un sitio. */
export function CaseCover({
  project,
  sizes,
  className,
  priority,
}: {
  project: Case;
  sizes: string;
  className: string;
  priority?: boolean;
}) {
  const [image] = orderedImages(project);
  return image ? (
    <CaseImage
      image={image}
      sizes={sizes}
      className={className}
      priority={priority}
      decorative
    />
  ) : (
    <Floor art="web" className={className} />
  );
}

const rowTones: Tone[] = ["blue", "ink", "deep"];

/** Trabajo a todo el ancho: captura grande y sus enlaces. */
export function CaseRow({
  project,
  index = 0,
  priority,
  heading: Heading = "h2",
}: {
  project: Case;
  index?: number;
  priority?: boolean;
  heading?: "h2" | "h3";
}) {
  const t = useTranslations("work");
  const locale = useLocale();
  const tone = rowTones[index % rowTones.length]!;
  const flip = index % 2 === 1;
  const href = `/trabajos/${project.slug}`;
  const url = safeExternalUrl(project.demoUrl);
  return (
    <Split
      as="article"
      tone={tone}
      flip={flip}
      className={flip ? "md:grid-cols-[1fr_1.9fr]" : "md:grid-cols-[1.9fr_1fr]"}
      art={
        // El botón ya lleva al trabajo: este enlace no se repite.
        <Link href={href} tabIndex={-1} aria-hidden="true" className="group">
          <CaseCover
            project={project}
            sizes="(min-width: 768px) 66vw, 100vw"
            priority={priority}
            className="aspect-[16/9.4] md:h-full"
          />
        </Link>
      }
    >
      <Heading className="title-section">{project.title}</Heading>
      <p className="lead">{localized(project, "summary", locale)}</p>
      <Actions>
        <CtaLink
          href={href}
          variant={tones[tone].main}
          aria-label={t("seeNamed", { name: project.title })}
        >
          {t("see")}
        </CtaLink>
        {url && (
          <ExternalLink href={url} variant={tones[tone].second}>
            {t("visit")}
          </ExternalLink>
        )}
      </Actions>
    </Split>
  );
}

const tileTones: Tone[] = ["pale", "sky", "mist"];

/** Trabajos en fila, cada uno con su captura. */
export function CaseTiles({ cases }: { cases: Case[] }) {
  const t = useTranslations("work");
  const locale = useLocale();
  return (
    <ul className="flex flex-wrap">
      {cases.map((project, index) => (
        <li key={project.id} className="flex min-w-0 grow basis-[18.75rem]">
          <Link
            href={`/trabajos/${project.slug}`}
            className={cn(
              "group flex w-full flex-col",
              tones[tileTones[index % tileTones.length]!].box,
            )}
          >
            <CaseCover
              project={project}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="aspect-[16/9.4]"
            />
            <span className="gut flex flex-1 flex-col items-start gap-2.5 pt-6 pb-8">
              <h3 className="title-block">{project.title}</h3>
              <span className="max-w-[36em]">
                {localized(project, "summary", locale)}
              </span>
              <span className="mt-auto font-semibold underline decoration-2 underline-offset-[5px] group-hover:decoration-4">
                {t("see")}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
