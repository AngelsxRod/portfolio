import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { siteOrigin } from "@/lib/config";
import { getCases, getServices, optional } from "@/lib/content";
import { orderedImages } from "@/lib/content-types";
import { mediaUrl } from "@/lib/media-width";
import { staticPaths } from "@/lib/routes";
import { languages, localePath } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, cases] = await Promise.all([
    optional(getServices()),
    optional(getCases()),
  ]);
  const origin = siteOrigin();
  const pages: { path: string; images?: string[] }[] = [
    ...staticPaths.map((path) => ({ path })),
    ...services.map((service) => ({ path: `/servicios/${service.slug}` })),
    // Las capturas acompañan a su trabajo para que aparezcan en imágenes.
    ...cases.map((project) => ({
      path: `/trabajos/${project.slug}`,
      images: orderedImages(project).map(
        (image) => `${origin}${mediaUrl(image.id, 1440)}`,
      ),
    })),
  ];
  return pages.flatMap(({ path, images }) =>
    routing.locales.map((locale) => ({
      url: `${origin}${localePath(locale, path)}`,
      alternates: { languages: languages(path, origin) },
      ...(images && images.length > 0 ? { images } : {}),
    })),
  );
}
