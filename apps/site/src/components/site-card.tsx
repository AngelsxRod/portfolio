import type { ComponentProps } from "react";
import { Card } from "@repo/ui/components/card";
import { cn } from "cn";

/**
 * Recuadro de la marca sobre el `Card` de shadcn. Quita el borde, el relleno,
 * el tamaño de letra y los recortes de imagen que trae el componente: cada uso
 * pone su fondo y su espacio, como en `DESIGN.md`. El radio ya es el de la
 * marca (4 px, variable `--radius`).
 */
export function SiteCard({ className, ...props }: ComponentProps<typeof Card>) {
  return (
    <Card
      className={cn(
        "gap-0 overflow-visible bg-transparent py-0 text-[length:inherit] text-inherit ring-0 *:[img:first-child]:rounded-none *:[img:last-child]:rounded-none",
        className,
      )}
      {...props}
    />
  );
}
