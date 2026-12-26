import type { ReactNode } from "react";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";

/** Franja que lleva al siguiente servicio o trabajo, con su imagen. */
export function NextLink({
  href,
  label,
  title,
  art,
  artClassName,
}: {
  href: string;
  label: string;
  title: string;
  art?: ReactNode;
  /** Color y forma de la pieza que contiene la imagen. */
  artClassName?: string;
}) {
  return (
    <nav aria-label={label} className="border-t border-line">
      <Link
        href={href}
        className="group wrap grid items-center gap-x-12 gap-y-7 py-[clamp(2.5rem,5vw,4.5rem)] nav:grid-cols-[1fr_1.1fr]"
      >
        <span className="flex flex-col gap-2">
          <span className="text-lg text-soft">{label}</span>
          <span className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-[1.08] font-medium tracking-[-0.02em] text-balance underline-offset-8 group-hover:underline group-hover:decoration-2">
            {title}
          </span>
        </span>
        {art && (
          <span
            className={cn(
              "flex h-[clamp(13rem,25vw,21rem)] items-center justify-center overflow-hidden [--quarter:clamp(9rem,25vw,21rem)]",
              artClassName,
            )}
          >
            {art}
          </span>
        )}
      </Link>
    </nav>
  );
}
