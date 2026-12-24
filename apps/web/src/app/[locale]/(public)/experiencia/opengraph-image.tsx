import BrandImage from "../opengraph-image";

// La misma imagen de marca que la portada: sin este archivo, los metadatos
// Open Graph propios de la página la dejarían sin imagen para compartir.
export const alt = "angel.os · portafolio.kaled.dev";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage(props: {
  params: Promise<{ locale: string }>;
}) {
  return BrandImage(props);
}
