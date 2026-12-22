export type ServiceIcon = "web" | "crm" | "automation" | "system";

export type Service = {
  id: string;
  slug: string;
  icon: ServiceIcon;
  titleEs: string;
  titleEn: string | null;
  summaryEs: string | null;
  summaryEn: string | null;
  descriptionEs: string | null;
  descriptionEn: string | null;
  includesEs: string[];
  includesEn: string[];
};

export type CaseImage = { id: string; altText: string };

export type Case = {
  id: string;
  title: string;
  slug: string;
  demoUrl: string | null;
  summaryEs: string | null;
  summaryEn: string | null;
  featuredMediaId: string | null;
  media: CaseImage[];
};

/** Elemento con ese slug y el siguiente de la lista, que vuelve al inicio. */
export function findBySlug<T extends { slug: string }>(
  items: T[],
  slug: string,
) {
  const index = items.findIndex((item) => item.slug === slug);
  const item = items[index];
  if (!item) return null;
  const next = items.length > 1 ? items[(index + 1) % items.length]! : null;
  return { item, next };
}

/** Imágenes de un caso con la destacada primero. */
export function orderedImages(
  project: Pick<Case, "media" | "featuredMediaId">,
) {
  const isFeatured = (image: CaseImage) => image.id === project.featuredMediaId;
  return [
    ...project.media.filter(isFeatured),
    ...project.media.filter((image) => !isFeatured(image)),
  ];
}
