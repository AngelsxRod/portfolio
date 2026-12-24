import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { mediaUrl } from "@/lib/os/projects";
import { getPublicProjects } from "@/lib/public-projects";
import { PORTFOLIO_ORIGIN } from "@/lib/site";

export const dynamic = "force-dynamic";

const staticPaths = [
  "/",
  "/projects",
  "/sobre-mi",
  "/experiencia",
  "/educacion",
  "/contacto",
];

const localePath = (locale: string, path: string) =>
  `${PORTFOLIO_ORIGIN}/${locale}${path === "/" ? "" : path}`;

const languages = (path: string) => ({
  ...Object.fromEntries(
    routing.locales.map((locale) => [locale, localePath(locale, path)]),
  ),
  "x-default": localePath(routing.defaultLocale, path),
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Si la API no responde, el mapa conserva al menos las páginas fijas.
  const projects = await getPublicProjects().catch(() => []);
  const pages: {
    path: string;
    lastModified?: string;
    images?: string[];
  }[] = [
    ...staticPaths.map((path) => ({ path })),
    ...projects.map((project) => ({
      path: `/projects/${project.slug}`,
      lastModified: project.updatedAt,
      images: project.media.map(
        (image) => `${PORTFOLIO_ORIGIN}${mediaUrl(image.id)}`,
      ),
    })),
  ];
  return pages.flatMap(({ path, lastModified, images }) =>
    routing.locales.map((locale) => ({
      url: localePath(locale, path),
      alternates: { languages: languages(path) },
      ...(lastModified ? { lastModified } : {}),
      ...(images && images.length > 0 ? { images } : {}),
    })),
  );
}
