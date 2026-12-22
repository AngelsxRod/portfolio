import Image from "next/image";
import { cn } from "cn";
import type { CaseImage as CaseImageData } from "@/lib/content-types";

/**
 * Captura de un trabajo. Va sin optimizar para que una imagen retirada en el
 * panel no quede en la caché del optimizador.
 */
export function CaseImage({
  image,
  className,
  priority = false,
  decorative = false,
}: {
  image: CaseImageData;
  /** Con altura fija, la captura se recorta desde arriba a la izquierda. */
  className?: string;
  priority?: boolean;
  /** Cuando el texto contiguo ya nombra el trabajo. */
  decorative?: boolean;
}) {
  return (
    <span className="block overflow-hidden rounded-[4px] ring-1 ring-line">
      <Image
        src={`/api/media/${image.id}`}
        alt={decorative ? "" : image.altText}
        width={1440}
        height={900}
        unoptimized
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={cn(
          "block h-auto w-full object-cover object-left-top motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.02]",
          className,
        )}
      />
    </span>
  );
}
