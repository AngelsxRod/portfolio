import type { ReactNode } from "react";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import { type Tone, tones } from "@/lib/tone";

/** Franja que lleva al siguiente servicio o trabajo, con su imagen. */
export function NextLink({
  href,
  label,
  title,
  tone,
  art,
}: {
  href: string;
  label: string;
  title: string;
  tone: Tone;
  art: ReactNode;
}) {
  return (
    <nav aria-label={label} className={tones[tone].box}>
      <Link href={href} className="group grid md:grid-cols-[1fr_2fr]">
        <span className="grid min-w-0">{art}</span>
        <span className="pad flex min-w-0 flex-col justify-center gap-3">
          <span>{label}</span>
          <span
            className={cn(
              "font-display text-[clamp(1.875rem,4vw,3.5rem)] leading-none font-extrabold tracking-[-0.025em] text-balance underline-offset-[0.12em]",
              "group-hover:underline",
            )}
          >
            {title}
          </span>
        </span>
      </Link>
    </nav>
  );
}

export const nextArt = "h-[clamp(10rem,44vw,18rem)] md:h-full md:min-h-[14rem]";
