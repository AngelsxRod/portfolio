import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

/** Franja que lleva al siguiente servicio o trabajo. */
export function NextLink({
  href,
  label,
  title,
  art,
}: {
  href: string;
  label: string;
  title: string;
  art?: ReactNode;
}) {
  return (
    <nav aria-label={label} className="bg-mist">
      <Link
        href={href}
        className="group wrap flex flex-wrap items-center gap-x-7 gap-y-5 py-9"
      >
        {art}
        <span className="flex flex-col">
          <span className="text-soft">{label}</span>
          <span className="font-display text-[1.625rem] leading-tight font-medium underline-offset-[5px] group-hover:underline">
            {title}
          </span>
        </span>
      </Link>
    </nav>
  );
}
