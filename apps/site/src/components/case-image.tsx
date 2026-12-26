import { cn } from "cn";
import { mediaUrl, mediaWidths } from "@/lib/media-width";
import type { CaseImage as CaseImageData } from "@/lib/content-types";

/**
 * Captura de un trabajo, en varios anchos. No usa el optimizador de Next: su
 * caché seguiría mostrando una imagen retirada en el panel.
 */
export function CaseImage({
  image,
  sizes,
  className,
  priority = false,
  decorative = false,
}: {
  image: CaseImageData;
  /** Ancho que ocupa en pantalla, con la sintaxis de `sizes`. */
  sizes: string;
  /**
   * Altura fija. La captura se recorta desde arriba a la izquierda y pierde la
   * franja de abajo, donde suelen quedar los avisos de cookies.
   */
  className?: string;
  priority?: boolean;
  /** Cuando el texto contiguo ya nombra el trabajo. */
  decorative?: boolean;
}) {
  return (
    <span
      className={cn(
        "block w-full overflow-hidden rounded-[4px] ring-1 ring-line",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ver el comentario de arriba */}
      <img
        src={mediaUrl(image.id, 1080)}
        srcSet={mediaWidths
          .map((width) => `${mediaUrl(image.id, width)} ${width}w`)
          .join(", ")}
        sizes={sizes}
        alt={decorative ? "" : image.altText}
        width={1440}
        height={900}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={cn(
          "block w-full object-cover object-left-top motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.02]",
          className ? "h-[115%]" : "h-auto",
        )}
      />
    </span>
  );
}
