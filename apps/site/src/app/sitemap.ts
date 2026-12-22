import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { siteOrigin } from "@/lib/config";
import { getCases, getServices, optional } from "@/lib/content";
import { staticPaths } from "@/lib/routes";
import { languages, localePath } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, cases] = await Promise.all([
    optional(getServices()),
    optional(getCases()),
  ]);
  const origin = siteOrigin();
  return [
    ...staticPaths,
    ...services.map((service) => `/servicios/${service.slug}`),
    ...cases.map((project) => `/trabajos/${project.slug}`),
  ].flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${origin}${localePath(locale, path)}`,
      alternates: { languages: languages(path, origin) },
    })),
  );
}
