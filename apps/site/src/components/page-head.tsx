import type { ReactNode } from "react";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import { type Tone, tones } from "@/lib/tone";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center underline underline-offset-[5px]"
    >
      {label}
    </Link>
  );
}

/** Cabecera de texto de las páginas interiores. */
export function PageHead({
  title,
  intro,
  back,
  tone = "white",
  children,
}: {
  title: string;
  intro: string;
  back?: { href: string; label: string };
  tone?: Tone;
  /** Acciones, a la derecha de la presentación. */
  children?: ReactNode;
}) {
  return (
    <header
      className={cn("gut py-[clamp(1.75rem,4vw,3.75rem)]", tones[tone].box)}
    >
      {back && <BackLink {...back} />}
      <h1 className="title-page">{title}</h1>
      <div className="mt-[1.125rem] flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
        <p className="lead">{intro}</p>
        {children && (
          <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:*:grow">
            {children}
          </div>
        )}
      </div>
    </header>
  );
}

/** Título de sección con un enlace opcional al otro extremo. */
export function SectionHead({
  title,
  children,
  className,
}: {
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "gut flex flex-wrap items-end justify-between gap-x-8 gap-y-2 pt-[clamp(2.5rem,5vw,4.75rem)] pb-[clamp(1.25rem,2.4vw,2rem)]",
        className,
      )}
    >
      <h2 className="title-section">{title}</h2>
      {children}
    </div>
  );
}
