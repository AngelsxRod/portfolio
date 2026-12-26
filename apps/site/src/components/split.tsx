import type { ComponentProps, ReactNode } from "react";
import { cn } from "cn";
import { type Tone, tones } from "@/lib/tone";

/** Bloque a todo el ancho: imagen en una mitad y texto en la otra. */
export function Split({
  tone,
  art,
  flip = false,
  as: Root = "section",
  className,
  children,
}: {
  tone: Tone;
  art: ReactNode;
  /** Imagen a la derecha; en móvil siempre va arriba. */
  flip?: boolean;
  as?: "section" | "article";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Root className={cn("grid md:grid-cols-2", tones[tone].box, className)}>
      <div className={cn("grid min-w-0 grid-cols-1", flip && "md:order-2")}>
        {art}
      </div>
      <div className="pad flex min-w-0 flex-col items-start justify-center gap-5">
        {children}
      </div>
    </Root>
  );
}

export const splitArt =
  "h-[clamp(11rem,50vw,27rem)] md:h-full md:min-h-[clamp(19rem,40vw,35rem)]";

export function Actions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-wrap gap-3 max-sm:w-full max-sm:*:grow",
        className,
      )}
      {...props}
    />
  );
}
